"""Execute generated SQL against Spider SQLite databases (read-only)."""

from __future__ import annotations

import re
import sqlite3
from dataclasses import dataclass
from pathlib import Path

from src.util.logger import get_logger

logger = get_logger(__name__)

_FORBIDDEN = re.compile(
    r"\b(attach|detach|pragma|vacuum|reindex|drop|delete|insert|update|alter|create|replace)\b",
    re.IGNORECASE | re.DOTALL,
)


@dataclass
class SqlExecutionResult:
    ok: bool
    rows: list[tuple] | None
    columns: list[str] | None
    error: str | None
    rowcount: int | None = None


class SqlExecutor:
    """Resolve db_id to SQLite file and run SQL with safety limits."""

    def __init__(
        self,
        data_root: Path | str,
        max_rows: int = 500,
    ) -> None:
        self.data_root = Path(data_root)
        self.database_dir = self.data_root / "database"
        self.test_database_dir = self.data_root / "test_database"
        self.max_rows = max_rows

    def resolve_sqlite_path(self, db_id: str) -> Path | None:
        """Typical Spider layout: database/{db_id}/{db_id}.sqlite"""
        for base in (self.database_dir, self.test_database_dir):
            for name in (f"{db_id}.sqlite", f"{db_id}.db"):
                p = base / db_id / name
                if p.is_file():
                    return p
        return None

    def validate_readonly_sql(self, sql: str) -> tuple[bool, str | None]:
        s = sql.strip()
        if not s:
            return False, "empty SQL"
        if _FORBIDDEN.search(s):
            return False, "statement contains forbidden keyword for sandbox execution"
        first = s.split(None, 1)[0].upper()
        if first not in ("SELECT", "WITH"):
            return False, "only SELECT / WITH queries are allowed in sandbox mode"
        return True, None

    def execute(self, db_id: str, sql: str) -> SqlExecutionResult:
        db_path = self.resolve_sqlite_path(db_id)
        if not db_path:
            logger.warning("No SQLite file for db_id=%s under %s", db_id, self.data_root)
            return SqlExecutionResult(
                ok=False,
                rows=None,
                columns=None,
                error=f"SQLite database not found for db_id={db_id}",
            )

        ok, err = self.validate_readonly_sql(sql)
        if not ok:
            return SqlExecutionResult(ok=False, rows=None, columns=None, error=err)

        uri = f"file:{db_path.resolve().as_posix()}?mode=ro"
        try:
            conn = sqlite3.connect(uri, uri=True)
            conn.row_factory = sqlite3.Row
            cur = conn.cursor()
            cur.execute(sql)
            rows = cur.fetchmany(self.max_rows + 1)
            if len(rows) > self.max_rows:
                rows = rows[: self.max_rows]
                logger.info("Truncated result to %d rows", self.max_rows)
            colnames = [d[0] for d in cur.description] if cur.description else []
            data = [tuple(r) for r in rows]
            conn.close()
            return SqlExecutionResult(
                ok=True,
                rows=data,
                columns=colnames,
                error=None,
                rowcount=len(data),
            )
        except sqlite3.Error as e:
            logger.exception("SQLite error")
            return SqlExecutionResult(ok=False, rows=None, columns=None, error=str(e))
