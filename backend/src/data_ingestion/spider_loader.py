"""Load Spider benchmark JSON and optional tables.json schema index."""

from __future__ import annotations

import json
import random
from pathlib import Path
from typing import Any

from src.util.logger import get_logger

logger = get_logger(__name__)


def load_tables_index(tables_path: Path | str) -> dict[str, dict[str, Any]]:
    """Map db_id -> tables.json entry for schema formatting."""
    path = Path(tables_path)
    with open(path, encoding="utf-8") as f:
        rows: list[dict[str, Any]] = json.load(f)
    return {entry["db_id"]: entry for entry in rows}


class SpiderBenchmarkLoader:
    """Read Spider split files (train / dev / test) from disk."""

    def __init__(
        self,
        data_root: Path | str,
        split_file: str = "dev.json",
    ) -> None:
        self.data_root = Path(data_root)
        self.split_path = self.data_root / split_file
        self.tables_path = self.data_root / "tables.json"
        self._examples: list[dict[str, Any]] | None = None
        self._tables: dict[str, dict[str, Any]] | None = None

    def load_examples(self) -> list[dict[str, Any]]:
        if self._examples is None:
            logger.info("Loading Spider split from %s", self.split_path)
            with open(self.split_path, encoding="utf-8") as f:
                self._examples = json.load(f)
            logger.info("Loaded %d examples", len(self._examples))
        return self._examples

    def load_tables(self) -> dict[str, dict[str, Any]]:
        if self._tables is None:
            if not self.tables_path.is_file():
                logger.warning("tables.json not found at %s", self.tables_path)
                self._tables = {}
            else:
                self._tables = load_tables_index(self.tables_path)
                logger.info("Indexed %d databases from tables.json", len(self._tables))
        return self._tables

    def random_example(self) -> dict[str, Any]:
        examples = self.load_examples()
        item = random.choice(examples)
        return {
            "question": item.get("question", ""),
            "sql": item.get("query", ""),
            "db_id": item.get("db_id", ""),
            "raw": item,
        }

    def get_by_index(self, idx: int) -> dict[str, Any]:
        examples = self.load_examples()
        item = examples[idx]
        return {
            "question": item.get("question", ""),
            "sql": item.get("query", ""),
            "db_id": item.get("db_id", ""),
            "raw": item,
        }
