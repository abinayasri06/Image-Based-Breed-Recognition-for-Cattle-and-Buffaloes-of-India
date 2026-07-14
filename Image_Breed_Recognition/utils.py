"""
utils.py
========
Shared helper functions used across the project:
- breed name / animal type look-up
- result formatting
- timing decorator
- safe file-name generation for uploads
"""

import os
import time
import uuid
from functools import wraps
from typing import Callable, Dict

from dataset_loader import BREEDS, BREED_TO_TYPE, get_animal_type, get_breed_name

# Directory where uploaded images are stored
UPLOAD_DIR = os.path.join("static", "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)

# Class indices saved alongside the model so prediction can map
# integer predictions back to breed names deterministically.
CLASS_INDICES: Dict[int, str] = {i: breed for i, breed in enumerate(BREEDS)}


def timeit(func: Callable) -> Callable:
    """Decorator that measures and prints the execution time of *func*."""
    @wraps(func)
    def wrapper(*args, **kwargs):
        start = time.perf_counter()
        result = func(*args, **kwargs)
        elapsed = time.perf_counter() - start
        print(f"[{func.__name__}] completed in {elapsed:.4f}s")
        return result, elapsed
    return wrapper


def save_uploaded_file(file_storage, upload_dir: str = UPLOAD_DIR) -> str:
    """Save a Werkzeug FileStorage object and return the filesystem path.

    A UUID prefix prevents filename collisions and avoids path-traversal risks
    from user-supplied filenames.
    """
    os.makedirs(upload_dir, exist_ok=True)
    ext = os.path.splitext(file_storage.filename)[1].lower()
    if ext not in (".jpg", ".jpeg", ".png", ".bmp", ".webp"):
        raise ValueError(f"Unsupported file extension: {ext}")
    safe_name = f"{uuid.uuid4().hex}{ext}"
    dest = os.path.join(upload_dir, safe_name)
    file_storage.save(dest)
    return dest


def format_result(breed: str, confidence: float, prediction_time: float) -> Dict:
    """Build the result dictionary passed to the result template."""
    return {
        "animal_type": get_animal_type(breed),
        "breed": breed,
        "confidence": f"{confidence * 100:.2f}%",
        "prediction_time": f"{prediction_time:.4f} seconds",
    }


def ensure_model_exists(model_path: str = os.path.join("model", "breed_model.h5")) -> bool:
    """Return True if the trained model file exists."""
    return os.path.isfile(model_path)
