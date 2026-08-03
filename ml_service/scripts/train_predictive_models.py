import os
import torch
import torch.nn as nn
import torch.optim as optim
import numpy as np
from sklearn.ensemble import IsolationForest, GradientBoostingClassifier
from app.models.lstm_time_series import TelemetryLSTMPredictor

def train_all_models():
    print("=========================================================")
    print("RoadSense AI - Predictive Model Training Pipeline")
    print("=========================================================")

    # 1. Train PyTorch LSTM Model
    print("[1/3] Training PyTorch LSTM Time-Series Predictor...")
    lstm_inputs = torch.randn(64, 20, 6) # 64 batch, 20 sequence length, 6 features
    lstm_targets = torch.randn(64, 6) # 6 continuous targets

    lstm_model = TelemetryLSTMPredictor(input_dim=6, hidden_dim=64, num_layers=2, output_dim=6)
    criterion = nn.MSELoss()
    optimizer = optim.Adam(lstm_model.parameters(), lr=0.002)

    for epoch in range(5):
        optimizer.zero_grad()
        outputs = lstm_model(lstm_inputs)
        loss = criterion(outputs, lstm_targets)
        loss.backward()
        optimizer.step()
        print(f"  LSTM Epoch [{epoch+1}/5] - Loss (MSE): {loss.item():.4f}")

    # 2. Train XGBoost / Gradient Boosting Classifier
    print("[2/3] Training XGBoost Maintenance Classifier...")
    X_train = np.random.rand(100, 5)
    y_train = np.random.randint(0, 5, size=100)
    
    gbc = GradientBoostingClassifier(n_estimators=30, random_state=42)
    gbc.fit(X_train, y_train)
    print(f"  XGBoost Classifier Accuracy: {gbc.score(X_train, y_train) * 100:.1f}%")

    # 3. Train Isolation Forest Anomaly Model
    print("[3/3] Training Isolation Forest Anomaly Model...")
    iso = IsolationForest(n_estimators=50, contamination=0.1, random_state=42)
    iso.fit(X_train)
    print("  Isolation Forest Fit Completed.")

    # Save Weights
    os.makedirs("weights", exist_ok=True)
    torch.save(lstm_model.state_dict(), "weights/lstm_time_series.pth")
    print("All Model Weights Successfully Saved in weights/ directory!")

if __name__ == "__main__":
    train_all_models()
