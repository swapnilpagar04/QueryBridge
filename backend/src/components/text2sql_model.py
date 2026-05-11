"""Seq2seq model wrapper for natural language to SQL (Spider-style)."""

from __future__ import annotations

import torch
from transformers import AutoModelForSeq2SeqLM, AutoTokenizer

from src.util.logger import get_logger

logger = get_logger(__name__)

DEFAULT_MODEL_NAME = "juierror/flan-t5-text2sql-with-schema"


class Text2SQLModel:
    """Loads Hugging Face seq2seq model and generates SQL from question + optional schema."""

    def __init__(
        self,
        model_name: str = DEFAULT_MODEL_NAME,
        device: str | torch.device | None = None,
    ) -> None:
        self.model_name = model_name
        if device is None:
            self.device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
        else:
            self.device = torch.device(device) if isinstance(device, str) else device

        logger.info("Loading tokenizer/model %s", model_name)
        self.tokenizer = AutoTokenizer.from_pretrained(model_name)
        self.model = AutoModelForSeq2SeqLM.from_pretrained(model_name)
        self.model.to(self.device)
        self.model.eval()
        logger.info("Model ready on %s", self.device)

    @torch.inference_mode()
    def generate_sql(
        self,
        question: str,
        schema_text: str = "",
        max_length: int = 512,
        num_beams: int = 4,
    ) -> str:
        if schema_text:
            input_text = f"translate to SQL. Schema:\n{schema_text}\nQuestion: {question}"
        else:
            input_text = f"translate to SQL: {question}"

        inputs = self.tokenizer(
            input_text,
            return_tensors="pt",
            max_length=512,
            truncation=True,
        ).to(self.device)

        outputs = self.model.generate(
            **inputs,
            max_length=max_length,
            num_beams=num_beams,
            early_stopping=True,
        )
        return self.tokenizer.decode(outputs[0], skip_special_tokens=True)
