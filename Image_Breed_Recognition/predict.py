"""
predict.py
==========
Inference module for the Indian Cattle & Buffalo Breed Recognition project.

Responsibilities
----------------
1. Load the trained Keras model (breed_model.h5).
2. Accept an image path (from the Flask app or CLI).
3. Preprocess the image using the same logic as training.
4. Run the model to get breed probabilities.
5. Determine the predicted breed, animal type, and confidence score.
6. Measure prediction time.
7. Return a structured result dictionary.

Usage from CLI
--------------
    python predict.py path/to/image.jpg

Usage from Python
-----------------
    from predict import predict_image
    result = predict_image("path/to/image.jpg")
"""

import json
import os
import time
from typing import Dict, Optional

import numpy as np
import tensorflow as tf

from dataset_loader import BREEDS, BREED_TO_TYPE, get_animal_type
from preprocessing import preprocess_single_image

MODEL_DIR = "model"
MODEL_PATH = os.path.join(MODEL_DIR, "breed_model.h5")
CLASS_INDICES_PATH = os.path.join(MODEL_DIR, "class_indices.json")

# Cache the loaded model so we don't reload on every request
_model: Optional[tf.keras.Model] = None
_class_names: Optional[list] = None


def load_model(model_path: str = MODEL_PATH) -> tf.keras.Model:
    """Load and cache the trained Keras model."""
    global _model
    if _model is not None:
        return _model

    if not os.path.isfile(model_path):
        raise FileNotFoundError(
            f"Trained model not found at '{model_path}'.\n"
            "Please run `python train.py` first to generate breed_model.h5."
        )

    print(f"[predict] Loading model from {model_path} ...")
    _model = tf.keras.models.load_model(model_path)
    print("[predict] Model loaded successfully.")
    return _model


def load_class_names() -> list:
    """Load the ordered list of class (breed) names."""
    global _class_names
    if _class_names is not None:
        return _class_names

    if os.path.isfile(CLASS_INDICES_PATH):
        with open(CLASS_INDICES_PATH) as f:
            class_indices = json.load(f)
        # Sort by index value to ensure correct ordering
        _class_names = [k for k, v in sorted(class_indices.items(), key=lambda x: x[1])]
    else:
        # Fall back to the canonical order from dataset_loader
        _class_names = BREEDS.copy()
    return _class_names


def predict_image(image_path: str) -> Dict:
    """Run a full prediction on a single image.

    Parameters
    ----------
    image_path : str
        Path to the image file to classify.

    Returns
    -------
    dict with keys:
        - animal_type  : "Cattle" or "Buffalo"
        - breed        : predicted breed name
        - confidence   : float in [0, 1]
        - confidence_pct : string like "98.73%"
        - prediction_time : float (seconds)
        - prediction_time_str : human-readable string
        - all_probabilities : dict mapping breed -> probability
        - image_path   : the input image path
    """
    model = load_model()
    class_names = load_class_names()

    # Preprocess
    processed = preprocess_single_image(image_path)

    # Predict
    start = time.perf_counter()
    probs = model.predict(processed, verbose=0)[0]
    elapsed = time.perf_counter() - start

    predicted_idx = int(np.argmax(probs))
    breed = class_names[predicted_idx]
    confidence = float(probs[predicted_idx])
    animal_type = get_animal_type(breed)

    # Build a sorted list of (breed, probability) for optional display
    all_probs = {
        class_names[i]: float(probs[i])
        for i in range(len(class_names))
    }

    return {
        "animal_type": animal_type,
        "breed": breed,
        "confidence": confidence,
        "confidence_pct": f"{confidence * 100:.2f}%",
        "prediction_time": elapsed,
        "prediction_time_str": f"{elapsed:.4f} seconds",
        "all_probabilities": all_probs,
        "image_path": image_path,
    }


# ---------------------------------------------------------------------------
# CLI entry point
# ---------------------------------------------------------------------------
if __name__ == "__main__":
    import sys

    if len(sys.argv) < 2:
        print("Usage: python predict.py <image_path>")
        sys.exit(1)

    result = predict_image(sys.argv[1])
    print("\n" + "=" * 40)
    print("PREDICTION RESULT")
    print("=" * 40)
    print(f"  Animal Type    : {result['animal_type']}")
    print(f"  Breed          : {result['breed']}")
    print(f"  Confidence     : {result['confidence_pct']}")
    print(f"  Prediction Time: {result['prediction_time_str']}")
    print("=" * 40)
