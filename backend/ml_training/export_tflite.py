"""Export trained MobileNetV2 Keras model to TensorFlow Lite for offline mobile inference."""
import os

ARTIFACTS_DIR = os.path.join(os.path.dirname(__file__), "artifacts")
KERAS_PATH = os.path.join(ARTIFACTS_DIR, "crop_disease_mobilenetv2.keras")
TFLITE_PATH = os.path.join(ARTIFACTS_DIR, "crop_disease_mobilenetv2.tflite")


def export():
    if not os.path.exists(KERAS_PATH):
        raise FileNotFoundError("Train crop_disease_mobilenetv2.keras first.")
    import tensorflow as tf

    model = tf.keras.models.load_model(KERAS_PATH)
    converter = tf.lite.TFLiteConverter.from_keras_model(model)
    converter.optimizations = [tf.lite.Optimize.DEFAULT]
    tflite_model = converter.convert()
    with open(TFLITE_PATH, "wb") as f:
        f.write(tflite_model)
    print("Exported TFLite model to", TFLITE_PATH)


if __name__ == "__main__":
    export()
