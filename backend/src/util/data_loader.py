"""PyTorch Dataset / DataLoader helpers for Spider-style JSON training data."""

import json
from pathlib import Path

import nltk
import torch
from torch.utils.data import DataLoader, Dataset


class SpiderDataset(Dataset):
    def __init__(self, file_path: str | Path):
        path = Path(file_path)
        with path.open(encoding="utf-8") as f:
            self.data = json.load(f)

        self.word_to_idx, self.idx_to_word = self._build_vocab()
        self.vocab_size = len(self.word_to_idx)

    def _build_vocab(self):
        vocab = set()
        for item in self.data:
            tokens = nltk.word_tokenize(item["question"].lower())
            vocab.update(tokens)
        word_list = list(vocab)
        word_to_idx = {word: i for i, word in enumerate(word_list)}
        idx_to_word = {i: word for word, i in word_to_idx.items()}
        return word_to_idx, idx_to_word

    def __len__(self):
        return len(self.data)

    def __getitem__(self, idx):
        item = self.data[idx]
        question = item["question"].lower()
        tokens = nltk.word_tokenize(question)

        input_vec = torch.zeros(self.vocab_size, dtype=torch.float32)
        for token in tokens:
            if token in self.word_to_idx:
                input_vec[self.word_to_idx[token]] = 1.0

        sql = item["query"]
        return input_vec, sql


def get_dataloader(file_path, batch_size=32, shuffle=True):
    dataset = SpiderDataset(file_path)
    loader = DataLoader(dataset, batch_size=batch_size, shuffle=shuffle)
    return loader, dataset.vocab_size, dataset.word_to_idx, dataset.idx_to_word
