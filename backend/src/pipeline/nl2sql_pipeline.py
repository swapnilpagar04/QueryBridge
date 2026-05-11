"""End-to-end NL → SQL pipeline for Spider benchmark data."""

from __future__ import annotations

from pathlib import Path
from typing import Any

from src.components.schema_formatter import SchemaFormatter
from src.data_ingestion.spider_loader import SpiderBenchmarkLoader
from src.execution.sql_executor import SqlExecutor, SqlExecutionResult
from src.util.logger import get_logger

logger = get_logger(__name__)


class NL2SQLPipeline:
    """Load Spider examples, optional schema context, generate SQL, optional execution."""

    def __init__(
        self,
        data_root: Path | str | None = None,
        split_file: str = "dev.json",
        model_name: str | None = None,
        load_model: bool = True,
    ) -> None:
        backend = Path(__file__).resolve().parent.parent.parent
        self.data_root = Path(data_root) if data_root else backend / "data"

        self.loader = SpiderBenchmarkLoader(self.data_root, split_file=split_file)
        self.schema_fmt = SchemaFormatter()
        self._tables_cache: dict[str, Any] | None = None

        self.model: Any = None
        if load_model:
            from src.components.text2sql_model import Text2SQLModel

            kwargs: dict[str, Any] = {}
            if model_name:
                kwargs["model_name"] = model_name
            try:
                self.model = Text2SQLModel(**kwargs)
            except Exception:
                logger.exception("Text2SQL model failed to load; API will run without generation")

        self.executor = SqlExecutor(self.data_root)

    def _tables(self) -> dict[str, Any]:
        if self._tables_cache is None:
            self._tables_cache = self.loader.load_tables()
        return self._tables_cache

    def schema_for_db(self, db_id: str) -> str:
        entry = self._tables().get(db_id)
        return self.schema_fmt.format_db(entry)

    def random_spider_example(self) -> dict[str, Any]:
        return self.loader.random_example()

    def generate(self, question: str, db_id: str | None = None) -> str:
        if not self.model:
            raise RuntimeError("Model not loaded")
        schema_text = self.schema_for_db(db_id) if db_id else ""
        return self.model.generate_sql(question, schema_text=schema_text)

    def generate_and_execute(
        self,
        question: str,
        db_id: str,
    ) -> tuple[str, SqlExecutionResult]:
        sql = self.generate(question, db_id=db_id)
        result = self.executor.execute(db_id, sql)
        return sql, result
