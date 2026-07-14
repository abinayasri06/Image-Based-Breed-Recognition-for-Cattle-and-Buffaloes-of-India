"""
preprocessing.py
================
Image preprocessing utilities for the Cattle & Buffalo Breed Recognition project.

This module centralises every image-transformation step so that both the
training pipeline (train.py) and the inference pipeline (predict.py) share
exactly the same logic.  Keeping preprocessing in one place avoids the classic
"train/serve skew" bug where a model is trained on images that are preprocessed
slightly differently from the images it sees at prediction time.

Functions exposed
-----------------
load_image(path)                -> RGB PIL image
resize_image(img, size)         -> resized PIL image
normalize_array(arr)             -> float32 array scaled to [0, 1]
build_train_augmentor()         -> tf.keras ImageDataGenerator (with augmentation)
build_val_augmentor()            -> tf.keras ImageDataGenerator (no augmentation)
validate_image(path)             -> bool
remove_noise(img)                -> denoised PIL image (optional)
"""

from pathlib import Path
from typing import Tuple

import cv2
import numpy as np
from PIL import Image, UnidentifiedImageError

# Standard input size expected by MobileNetV2
IMG_SIZE: Tuple[int, int] = (224, 224)


# ---------------------------------------------------------------------------
# 1. Image loading
# ---------------------------------------------------------------------------
def load_image(path: str) -> Image.Image:
    """Open an image file and convert it to RGB.

    Parameters
    ----------
    path : str
        Filesystem path to the image.

    Returns
    -------
    PIL.Image.Image
        The image in RGB mode.

    Raises
    ------
    FileNotFoundError
        If the file does not exist.
    UnidentifiedImageError
        If the file is not a valid image.
    """
    p = Path(path)
    if not p.exists():
        raise FileNotFoundError(f"Image not found: {path}")
    try:
        img = Image.open(p)
    except UnidentifiedImageError:
        raise UnidentifiedImageError(f"Cannot identify image file: {path}")
    return img.convert("RGB")


# ---------------------------------------------------------------------------
# 2. Image resizing
# ---------------------------------------------------------------------------
def resize_image(img: Image.Image, size: Tuple[int, int] = IMG_SIZE) -> Image.Image:
    """Resize a PIL image to the given (width, height) using bilinear interpolation."""
    return img.resize(size, Image.BILINEAR)


# ---------------------------------------------------------------------------
# 3. RGB conversion  (handled inside load_image, kept here for clarity)
# ---------------------------------------------------------------------------
def ensure_rgb(img: Image.Image) -> Image.Image:
    """Guarantee that a PIL image is in RGB mode."""
    if img.mode != "RGB":
        return img.convert("RGB")
    return img


# ---------------------------------------------------------------------------
# 4. Normalization
# ---------------------------------------------------------------------------
def normalize_array(arr: np.ndarray) -> np.ndarray:
    """Scale an uint8 image array to float32 in the range [0, 1].

    MobileNetV2 was pretrained on images normalised to [-1, 1] via
    ``tf.keras.applications.mobilenet_v2.preprocess_input``.  That function is
    applied separately inside ``model.py`` as a Lambda layer, so here we only
    need a simple [0, 1] scaling for the data generators.
    """
    return arr.astype("float32") / 255.0


# ---------------------------------------------------------------------------
# 5. Noise removal (optional)
# ---------------------------------------------------------------------------
def remove_noise(img: Image.Image) -> Image.Image:
    """Apply a bilateral filter to reduce noise while preserving edges.

    Bilateral filtering is preferred over a simple Gaussian blur because it
    keeps the sharp boundaries of the animal's silhouette intact - important
    for breed-specific coat patterns.
    """
    arr = np.array(img)
    denoised = cv2.bilateralFilter(arr, d=5, sigmaColor=50, sigmaSpace=50)
    return Image.fromarray(denoised)


# ---------------------------------------------------------------------------
# 6. Image validation
# ---------------------------------------------------------------------------
def validate_image(path: str) -> bool:
    """Return True if the file at *path* is a readable, non-corrupt image."""
    try:
        img = load_image(path)
        # A 1x1 image is almost certainly a placeholder / corrupt file.
        if img.width < 10 or img.height < 10:
            return False
        return True
    except Exception:
        return False


# ---------------------------------------------------------------------------
# 7. Data augmentation generators
# ---------------------------------------------------------------------------
def build_train_augmentor():
    """Return an ImageDataGenerator for the *training* set.

    Augmentation helps the model generalise by exposing it to slightly
    perturbed versions of each image.  The transformations chosen here are
    safe for photographs of animals - they do not change the breed identity.
    """
    from tensorflow.keras.preprocessing.image import ImageDataGenerator

    return ImageDataGenerator(
        rescale=1.0 / 255.0,
        rotation_range=20,          # random rotations up to 20 degrees
        width_shift_range=0.15,     # horizontal translation
        height_shift_range=0.15,    # vertical translation
        shear_range=0.15,           # shearing
        zoom_range=0.15,            # random zoom
        horizontal_flip=True,       # mirror images (animals look fine mirrored)
        fill_mode="nearest",        # fill empty pixels after shifts
    )


def build_val_augmentor():
    """Return an ImageDataGenerator for validation / test sets.

    No augmentation is applied - we want a deterministic evaluation.
    Only rescaling is performed.
    """
    from tensorflow.keras.preprocessing.image import ImageDataGenerator

    return ImageDataGenerator(rescale=1.0 / 255.0)


# ---------------------------------------------------------------------------
# 8. Single-image preprocessing (used by predict.py)
# ---------------------------------------------------------------------------
def preprocess_single_image(path: str, size: Tuple[int, int] = IMG_SIZE) -> np.ndarray:
    """Load, resize, denoise and normalise a single image for inference.

    Returns a NumPy array of shape (1, H, W, 3) ready to be fed directly to the
    Keras model's ``predict`` method.
    """
    img = load_image(path)
    img = ensure_rgb(img)
    img = remove_noise(img)          # optional noise removal
    img = resize_image(img, size)
    arr = np.expand_dims(np.array(img), axis=0)   # add batch dimension
    return normalize_array(arr)
