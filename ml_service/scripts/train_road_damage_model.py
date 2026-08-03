import os
import torch
import torch.nn as nn
import torch.optim as optim
from torch.utils.data import DataLoader, TensorDataset
from app.models.vision_detector import RoadDamageCNN

def generate_synthetic_training_data(num_samples=200):
    """
    Generates synthetic 224x224 RGB image tensors and target labels for 5 classes:
    0: pothole, 1: speed_breaker, 2: rough_road, 3: road_crack, 4: waterlogging
    """
    inputs = torch.randn(num_samples, 3, 224, 224)
    labels = torch.randint(0, 5, (num_samples,))
    return TensorDataset(inputs, labels)

def train_pipeline():
    print("Initializing RoadSense AI Model Training Pipeline...")
    
    dataset = generate_synthetic_training_data(num_samples=100)
    dataloader = DataLoader(dataset, batch_size=16, shuffle=True)

    model = RoadDamageCNN(num_classes=5)
    criterion = nn.CrossEntropyLoss()
    optimizer = optim.Adam(model.parameters(), lr=0.001)

    epochs = 3
    model.train()
    for epoch in range(epochs):
        running_loss = 0.0
        for batch_x, batch_y in dataloader:
            optimizer.zero_grad()
            outputs = model(batch_x)
            loss = criterion(outputs, batch_y)
            loss.backward()
            optimizer.step()
            running_loss += loss.item()
        
        print(f"Epoch [{epoch+1}/{epochs}] - Loss: {running_loss / len(dataloader):.4f}")

    os.makedirs("weights", exist_ok=True)
    weights_path = "weights/road_damage_cnn.pth"
    torch.save(model.state_state_dict() if hasattr(model, 'state_state_dict') else model.state_dict(), weights_path)
    print(f"Model training completed successfully! Weights saved to {weights_path}.")

if __name__ == "__main__":
    train_pipeline()
