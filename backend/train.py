# train.py
import sys
from pathlib import Path

import torch
import torch.nn as nn

sys.path.insert(0, str(Path(__file__).resolve().parent))

from models.mlp_model import get_model
from src.util.data_loader import get_dataloader

# Hyperparams
device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
epochs = 5
lr = 0.001
batch_size = 64

train_loader, vocab_size, word_to_idx, idx_to_word = get_dataloader('data/train_spider.json', batch_size)

# For demo: pretend output is 200 possible SQL "tokens" (later expand)
output_size = 200
model = get_model(vocab_size, output_size=output_size).to(device)
criterion = nn.BCEWithLogitsLoss()   # for multi-label
optimizer = torch.optim.Adam(model.parameters(), lr=lr)

print(f"Vocab size: {vocab_size} | Output classes: {output_size}")

for epoch in range(epochs):
    model.train()
    total_loss = 0
    for inputs, _ in train_loader:   # ignore sql string for now
        inputs = inputs.to(device)
        
        # Dummy target: random for demo (replace with real SQL token presence vector)
        targets = torch.rand(inputs.size(0), output_size).to(device) > 0.7
        targets = targets.float()
        
        optimizer.zero_grad()
        outputs = model(inputs)
        loss = criterion(outputs, targets)
        loss.backward()
        optimizer.step()
        
        total_loss += loss.item()
    
    print(f"Epoch {epoch+1}/{epochs} | Loss: {total_loss/len(train_loader):.4f}")

torch.save(model.state_dict(), 'saved_model/mlp_model.pth')
print("Training finished.")