import io
import base64
from PIL import Image
import torch
import torch.nn as nn
import torchvision.transforms as transforms
from typing import Dict, Any

class RoadDamageCNN(nn.Module):
    def __init__(self, num_classes=5):
        super(RoadDamageCNN, self).__init__()
        self.features = nn.Sequential(
            nn.Conv2d(3, 32, kernel_size=3, padding=1),
            nn.BatchNorm2d(32),
            nn.ReLU(),
            nn.MaxPool2d(2, 2),
            
            nn.Conv2d(32, 64, kernel_size=3, padding=1),
            nn.BatchNorm2d(64),
            nn.ReLU(),
            nn.MaxPool2d(2, 2),
            
            nn.Conv2d(64, 128, kernel_size=3, padding=1),
            nn.BatchNorm2d(128),
            nn.ReLU(),
            nn.MaxPool2d(2, 2)
        )
        self.classifier = nn.Sequential(
            nn.AdaptiveAvgPool2d((4, 4)),
            nn.Flatten(),
            nn.Linear(128 * 4 * 4, 128),
            nn.ReLU(),
            nn.Dropout(0.3),
            nn.Linear(128, num_classes)
        )

    def forward(self, x):
        x = self.features(x)
        x = self.classifier(x)
        return x

class VisionDamageDetector:
    _instance = None

    CLASSES = ["pothole", "speed_breaker", "rough_road", "road_crack", "waterlogging"]

    def __init__(self):
        self.model = RoadDamageCNN(num_classes=len(self.CLASSES))
        self.model.eval()
        self.transform = transforms.Compose([
            transforms.Resize((224, 224)),
            transforms.ToTensor(),
            transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
        ])

    @classmethod
    def get_detector(cls):
        if cls._instance is None:
            cls._instance = VisionDamageDetector()
        return cls._instance

    def predict_image_bytes(self, image_bytes: bytes) -> Dict[str, Any]:
        """
        Runs CNN inference on dashcam image bytes.
        """
        try:
            image = Image.open(io.BytesIO(image_bytes)).convert("RGB")
            tensor = self.transform(image).unsqueeze(0)
            
            with torch.no_grad():
                outputs = self.model(tensor)
                probabilities = torch.softmax(outputs, dim=1)[0].numpy()

            predicted_class_idx = int(probabilities.argmax())
            predicted_class = self.CLASSES[predicted_class_idx]
            confidence = float(probabilities[predicted_class_idx]) * 100.0

            class_scores = {
                self.CLASSES[i]: round(float(probabilities[i]) * 100.0, 1)
                for i in range(len(self.CLASSES))
            }

            return {
                "detected_class": predicted_class,
                "confidence": round(confidence, 1),
                "class_probabilities": class_scores,
                "image_processed": True
            }
        except Exception as e:
            return {
                "detected_class": "none",
                "confidence": 0.0,
                "class_probabilities": {},
                "image_processed": False,
                "error": str(e)
            }

    def predict_base64_image(self, base64_str: str) -> Dict[str, Any]:
        if "," in base64_str:
            base64_str = base64_str.split(",")[1]
        image_bytes = base64.b64decode(base64_str)
        return self.predict_image_bytes(image_bytes)
