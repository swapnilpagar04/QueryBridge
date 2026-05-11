from __future__ import annotations

import sys
from pathlib import Path

# Allow `import src` when running from backend/
sys.path.insert(0, str(Path(__file__).resolve().parent))

from flask import Flask, request, jsonify
from flask_cors import CORS

from src.util.logger import get_logger, setup_logging

setup_logging()
logger = get_logger(__name__)

# Import after logging so ingestion/pipeline modules log to file as well.
from src.pipeline.nl2sql_pipeline import NL2SQLPipeline

app = Flask(__name__)
CORS(app)

DATA_FILE = "dev.json"
pipeline = NL2SQLPipeline(split_file=DATA_FILE, load_model=True)


def load_random_example():
    try:
        ex = pipeline.random_spider_example()
        return {
            "question": ex["question"],
            "sql": ex["sql"],
            "db_id": ex["db_id"],
        }
    except Exception as e:
        logger.exception("load_random_example")
        return {"error": str(e)}


def generate_sql(question: str, db_id: str | None = None):
    if not pipeline.model:
        return "Error: Model not loaded."
    schema_text = pipeline.schema_for_db(db_id) if db_id else ""
    return pipeline.model.generate_sql(question, schema_text=schema_text)


@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok", "model_loaded": pipeline.model is not None})


@app.route("/get_example", methods=["GET"])
def get_example_route():
    example = load_random_example()
    return jsonify(example)


@app.route("/predict", methods=["POST"])
def predict():
    data = request.get_json()
    question = data.get("question", "").strip()
    db_id = data.get("db_id") or None

    if not question:
        return jsonify({"error": "No question provided"}), 400

    generated_sql = generate_sql(question, db_id=db_id)
    return jsonify({"sql": generated_sql})


if __name__ == "__main__":
    app.run(port=5000, debug=False)
