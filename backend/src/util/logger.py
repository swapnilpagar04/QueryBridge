import logging
import sys
from pathlib import Path

# backend/src/util/logger.py -> backend/log
_LOG_DIR = Path(__file__).resolve().parent.parent.parent / "log"


def setup_logging(
    name: str = "nltosql",
    level: int = logging.INFO,
    log_file: Path | None = None,
) -> logging.Logger:
    """Configure root logging: console + optional file under backend/log/."""
    if log_file is None:
        log_file = _LOG_DIR / "nltosql.log"

    _LOG_DIR.mkdir(parents=True, exist_ok=True)

    logger = logging.getLogger(name)
    if logger.handlers:
        return logger

    logger.setLevel(level)
    fmt = logging.Formatter(
        "%(asctime)s | %(levelname)s | %(name)s | %(message)s",
        datefmt="%Y-%m-%d %H:%M:%S",
    )

    ch = logging.StreamHandler(sys.stdout)
    ch.setLevel(level)
    ch.setFormatter(fmt)
    logger.addHandler(ch)

    fh = logging.FileHandler(log_file, encoding="utf-8")
    fh.setLevel(level)
    fh.setFormatter(fmt)
    logger.addHandler(fh)

    return logger


def get_logger(name: str = "nltosql") -> logging.Logger:
    log = logging.getLogger(name)
    if not log.handlers:
        return setup_logging(name=name)
    return log
