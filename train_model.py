import torch
import torch.nn as nn
import torch.optim as optim
from torch.utils.data import Dataset, DataLoader
import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler, LabelEncoder
import pickle

# 1. Load Data
df = pd.read_csv('hearing_data.csv')

# Features: Thresholds at different frequencies + Age
feature_cols = ['Age', 'Threshold_250Hz', 'Threshold_500Hz', 'Threshold_1000Hz', 'Threshold_2000Hz', 'Threshold_4000Hz', 'Threshold_8000Hz']
X = df[feature_cols].values

# Targets
# We will do multi-task learning:
# Task 1: Classify Hearing Loss Level (Normal, Mild, Moderate, Severe, Profound)
# Task 2: Classify Pattern (Normal, Mild, Moderate, Severe, Profound, Noise-Induced, Age-Related)
# Task 3: Predict Hearing Health Score (Regression)
# Task 4: Predict Estimated Ear Age (Regression)

y_level = df['Hearing_Loss_Level'].values
y_pattern = df['Pattern'].values
y_score = df['Hearing_Health_Score'].values
y_ear_age = df['Estimated_Ear_Age'].values

# Encode categorical targets
le_level = LabelEncoder()
y_level_enc = le_level.fit_transform(y_level)

le_pattern = LabelEncoder()
y_pattern_enc = le_pattern.fit_transform(y_pattern)

# Save encoders
with open('le_level.pkl', 'wb') as f:
    pickle.dump(le_level, f)
with open('le_pattern.pkl', 'wb') as f:
    pickle.dump(le_pattern, f)

# Scale features
scaler = StandardScaler()
X_scaled = scaler.fit_transform(X)

with open('scaler.pkl', 'wb') as f:
    pickle.dump(scaler, f)

# Train/Test Split
X_train, X_test, y_level_train, y_level_test, y_pattern_train, y_pattern_test, y_score_train, y_score_test, y_ear_age_train, y_ear_age_test = train_test_split(
    X_scaled, y_level_enc, y_pattern_enc, y_score, y_ear_age, test_size=0.2, random_state=42
)

# PyTorch Dataset
class HearingDataset(Dataset):
    def __init__(self, X, y_level, y_pattern, y_score, y_ear_age):
        self.X = torch.tensor(X, dtype=torch.float32)
        self.y_level = torch.tensor(y_level, dtype=torch.long)
        self.y_pattern = torch.tensor(y_pattern, dtype=torch.long)
        self.y_score = torch.tensor(y_score, dtype=torch.float32)
        self.y_ear_age = torch.tensor(y_ear_age, dtype=torch.float32)

    def __len__(self):
        return len(self.X)

    def __getitem__(self, idx):
        return self.X[idx], self.y_level[idx], self.y_pattern[idx], self.y_score[idx], self.y_ear_age[idx]

train_dataset = HearingDataset(X_train, y_level_train, y_pattern_train, y_score_train, y_ear_age_train)
test_dataset = HearingDataset(X_test, y_level_test, y_pattern_test, y_score_test, y_ear_age_test)

train_loader = DataLoader(train_dataset, batch_size=64, shuffle=True)
test_loader = DataLoader(test_dataset, batch_size=64, shuffle=False)

# Define Model (Multi-Task Learning)
class HearingModel(nn.Module):
    def __init__(self, input_dim, num_levels, num_patterns):
        super(HearingModel, self).__init__()

        # Shared Layers
        self.shared1 = nn.Linear(input_dim, 64)
        self.relu1 = nn.ReLU()
        self.shared2 = nn.Linear(64, 128)
        self.relu2 = nn.ReLU()
        self.dropout = nn.Dropout(0.2)
        self.shared3 = nn.Linear(128, 64)
        self.relu3 = nn.ReLU()

        # Task Specific Heads
        self.level_head = nn.Linear(64, num_levels)
        self.pattern_head = nn.Linear(64, num_patterns)
        self.score_head = nn.Linear(64, 1)
        self.ear_age_head = nn.Linear(64, 1)

    def forward(self, x):
        x = self.relu1(self.shared1(x))
        x = self.relu2(self.shared2(x))
        x = self.dropout(x)
        x = self.relu3(self.shared3(x))

        out_level = self.level_head(x)
        out_pattern = self.pattern_head(x)
        out_score = self.score_head(x)
        out_ear_age = self.ear_age_head(x)

        return out_level, out_pattern, out_score, out_ear_age

input_dim = X.shape[1]
num_levels = len(le_level.classes_)
num_patterns = len(le_pattern.classes_)

model = HearingModel(input_dim, num_levels, num_patterns)

# Loss functions and Optimizer
criterion_cls = nn.CrossEntropyLoss()
criterion_reg = nn.MSELoss()
optimizer = optim.Adam(model.parameters(), lr=0.001)

# Training Loop
epochs = 30
for epoch in range(epochs):
    model.train()
    total_loss = 0
    for X_batch, y_level_batch, y_pattern_batch, y_score_batch, y_ear_age_batch in train_loader:
        optimizer.zero_grad()

        out_level, out_pattern, out_score, out_ear_age = model(X_batch)

        loss_level = criterion_cls(out_level, y_level_batch)
        loss_pattern = criterion_cls(out_pattern, y_pattern_batch)
        loss_score = criterion_reg(out_score.squeeze(), y_score_batch)
        loss_ear_age = criterion_reg(out_ear_age.squeeze(), y_ear_age_batch)

        # Combine losses (we weight regression losses down since they are larger numerically)
        loss = loss_level + loss_pattern + 0.01 * loss_score + 0.01 * loss_ear_age

        loss.backward()
        optimizer.step()

        total_loss += loss.item()

    print(f"Epoch {epoch+1}/{epochs}, Loss: {total_loss/len(train_loader):.4f}")

# Save the trained model
torch.save(model.state_dict(), 'hearing_model.pth')
print("Model trained and saved to 'hearing_model.pth'")
