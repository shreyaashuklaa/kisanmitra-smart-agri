"""
MobileNetV2 Transfer Learning for PlantVillage Crop Disease Detection.

Usage:
    python train_crop_disease.py --data_dir /path/to/PlantVillage

Expected directory structure:
    PlantVillage/
        Tomato_Early_blight/
        Tomato_Late_blight/
        Tomato_healthy/
        Potato___Early_blight/
        ...
"""

import argparse
import json
import os
import cv2
import numpy as np
from sklearn.metrics import (
    accuracy_score,
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score,
)

ARTIFACTS_DIR = os.path.join(os.path.dirname(__file__), "artifacts")
os.makedirs(ARTIFACTS_DIR, exist_ok=True)


def preprocess_leaf_image(image_path):
    """OpenCV preprocessing: BGR->RGB, Gaussian blur (3x3), resize 224x224, normalize [0,1]."""
    img = cv2.imread(image_path)
    if img is None:
        raise ValueError(f"Could not read image: {image_path}")
    img = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
    img = cv2.GaussianBlur(img, (3, 3), 0)
    img = cv2.resize(img, (224, 224), interpolation=cv2.INTER_AREA)
    return img.astype(np.float32) / 255.0


def main(data_dir, epochs=8, batch_size=32):
    import tensorflow as tf
    from tensorflow.keras import layers, models
    from tensorflow.keras.applications import MobileNetV2

    if not os.path.isdir(data_dir):
        raise FileNotFoundError(
            f"PlantVillage dataset not found at '{data_dir}'. "
            "Download PlantVillage from Kaggle or use Crop_Disease_Colab.ipynb."
        )

    class_names = sorted(
        d for d in os.listdir(data_dir) if os.path.isdir(os.path.join(data_dir, d))
    )
    if len(class_names) < 2:
        raise ValueError("Need at least 2 class folders in data_dir.")

    train_ds = tf.keras.utils.image_dataset_from_directory(
        data_dir,
        validation_split=0.2,
        subset="training",
        seed=42,
        image_size=(224, 224),
        batch_size=batch_size,
    )
    val_ds = tf.keras.utils.image_dataset_from_directory(
        data_dir,
        validation_split=0.2,
        subset="validation",
        seed=42,
        image_size=(224, 224),
        batch_size=batch_size,
    )

    norm = layers.Rescaling(1.0 / 255)
    train_ds = train_ds.map(lambda x, y: (norm(x), y)).prefetch(tf.data.AUTOTUNE)
    val_ds = val_ds.map(lambda x, y: (norm(x), y)).prefetch(tf.data.AUTOTUNE)

    base = MobileNetV2(input_shape=(224, 224, 3), include_top=False, weights="imagenet")
    base.trainable = False

    model = models.Sequential(
        [
            base,
            layers.GlobalAveragePooling2D(),
            layers.Dropout(0.25),
            layers.Dense(len(class_names), activation="softmax"),
        ]
    )
    model.compile(
        optimizer="adam",
        loss="sparse_categorical_crossentropy",
        metrics=["accuracy"],
    )
    model.fit(train_ds, validation_data=val_ds, epochs=epochs)

    y_true, y_pred = [], []
    for images, labels in val_ds:
        probs = model.predict(images, verbose=0)
        y_true.extend(labels.numpy().tolist())
        y_pred.extend(np.argmax(probs, axis=1).tolist())

    metrics = {
        "architecture": "MobileNetV2 (ImageNet transfer learning)",
        "classes": class_names,
        "accuracy": round(float(accuracy_score(y_true, y_pred)), 4),
        "precision_macro": round(float(precision_score(y_true, y_pred, average="macro", zero_division=0)), 4),
        "recall_macro": round(float(recall_score(y_true, y_pred, average="macro", zero_division=0)), 4),
        "f1_macro": round(float(f1_score(y_true, y_pred, average="macro", zero_division=0)), 4),
        "confusion_matrix": confusion_matrix(y_true, y_pred).tolist(),
    }

    model.save(os.path.join(ARTIFACTS_DIR, "crop_disease_mobilenetv2.keras"))
    with open(os.path.join(ARTIFACTS_DIR, "disease_metrics.json"), "w", encoding="utf-8") as f:
        json.dump(metrics, f, indent=2)

    print("Saved model and metrics to", ARTIFACTS_DIR)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--data_dir", required=True, help="Path to PlantVillage dataset directory")
    parser.add_argument("--epochs", type=int, default=8)
    args = parser.parse_args()
    main(args.data_dir, epochs=args.epochs)
