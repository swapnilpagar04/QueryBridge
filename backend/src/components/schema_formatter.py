"""Build compact schema text from Spider tables.json entries."""

from __future__ import annotations

from typing import Any

from src.util.logger import get_logger

logger = get_logger(__name__)


class SchemaFormatter:
    """Format db schema for seq2seq prompts (table and column names)."""

    def __init__(self, use_original_names: bool = True) -> None:
        self.use_original_names = use_original_names

    def format_db(self, tables_entry: dict[str, Any] | None) -> str:
        if not tables_entry:
            return ""
        table_key = "table_names_original" if self.use_original_names else "table_names"
        col_key = "column_names_original" if self.use_original_names else "column_names"
        table_names = tables_entry.get(table_key) or tables_entry.get("table_names", [])
        cols = tables_entry.get(col_key) or tables_entry.get("column_names", [])

        by_table: dict[int, list[str]] = {}
        for row in cols:
            if not row or len(row) < 2:
                continue
            tidx, name = int(row[0]), str(row[1])
            if tidx < 0:
                continue
            by_table.setdefault(tidx, []).append(name)

        lines: list[str] = []
        for tidx in sorted(by_table.keys()):
            tname = table_names[tidx] if tidx < len(table_names) else f"t{tidx}"
            lines.append(f"Table {tname}: {', '.join(by_table[tidx])}")
        return "\n".join(lines)
