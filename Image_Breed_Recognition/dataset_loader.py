"""
dataset_loader.py
=================
Loads the folder-based image dataset, assigns integer labels, converts images
to NumPy arrays, and splits the data into training, validation, and testing
subsets.  Also prints useful statistics so the user can verify that the data
was loaded correctly.

Dataset structure expected
--------------------------
dataset/
├── cattle/
│   ├── Gir/
│   ├── Sahiwal/
│   └── ...
└── buffalo/
    ├── Murrah/
    └── ...

Only the leaf folders (breed names) matter; the intermediate ``cattle`` /
``buffalo`` folders are used to determine the animal type.
"""

import os
from pathlib import Path
from typing import Dict, List, Tuple

import numpy as np
from PIL import Image

from preprocessing import IMG_SIZE, load_image, resize_image, validate_image

# ---------------------------------------------------------------------------
# Breed catalogue
# ---------------------------------------------------------------------------
CATTLE_BREEDS: List[str] = [
    "Gir", "Sahiwal", "RedSindhi", "Ongole",
    "Tharparkar", "Kankrej", "Hallikar", "Deoni",
]

BUFFALO_BREEDS: List[str] = [
    "Murrah", "Jaffarabadi", "Surti", "Mehsana",
    "Bhadawari", "Nagpuri", "Pandharpuri",
]

# Ordered list of all 15 classes (index in this list == label index)
BREEDS: List[str] = CATTLE_BREEDS + BUFFALO_BREEDS

# Map breed name -> animal type ("Cattle" or "Buffalo")
BREED_TO_TYPE: Dict[str, str] = {b: "Cattle" for b in CATTLE_BREEDS}
BREED_TO_TYPE.update({b: "Buffalo" for b in BUFFALO_BREEDS})

NUM_CLASSES: int = len(BREEDS)

# Valid image extensions
VALID_EXTENSIONS = (".jpg", ".jpeg", ".png", ".bmp", ".webp")


def _collect_image_paths(dataset_dir: str) -> List[Tuple[str, str]]:
    """Walk *dataset_dir* and return a list of (image_path, breed_name) pairs."""
    pairs: List[Tuple[str, str]] = []
    for root, _, files in os.walk(dataset_dir):
        breed = os.path.basename(root)
        if breed not in BREEDS:
            continue
        for fname in sorted(files):
            if fname.lower().endswith(VALID_EXTENSIONS):
                pairs.append((os.path.join(root, fname), breed))
    return pairs


def _paths_to_arrays(pairs: List[Tuple[str, str]]) -> Tuple[np.ndarray, np.ndarray, List[str]]:
    """Convert (path, breed) pairs into (X, y, file_paths) arrays."""
    images: List[np.ndarray] = []
    labels: List[int] = []
    kept_paths: List[str] = []

    for img_path, breed in pairs:
        if not validate_image(img_path):
            print(f"  [skip] Invalid/placeholder image: {img_path}")
            continue
        try:
            img = load_image(img_path)
            img = resize_image(img, IMG_SIZE)
            images.append(np.array(img))
            labels.append(BREEDS.index(breed))
            kept_paths.append(img_path)
        except Exception as exc:
            print(f"  [skip] Could not load {img_path}: {exc}")

    if not images:
        raise RuntimeError(
            "No valid images found.  Please place images inside the breed "
            "folders under dataset/ before running train.py."
        )

    X = np.array(images, dtype="float32") / 255.0
    y = np.array(labels, dtype="int32")
    return X, y, kept_paths


def load_dataset(
    dataset_dir: str = "dataset",
    split: Tuple[float, float, float] = (0.7, 0.15, 0.15),
    seed: int = 42,
) -> Tuple[np.ndarray, np.ndarray, np.ndarray, np.ndarray, np.ndarray, np.ndarray]:
    """Load the full dataset and split it into train / val / test arrays.

    Parameters
    ----------
    dataset_dir : str
        Root folder of the dataset.
    split : tuple
        (train_frac, val_frac, test_frac).  Must sum to 1.0.
    seed : int
        Random seed for reproducible shuffling.

    Returns
    -------
    X_train, y_train, X_val, y_val, X_test, y_test
    """
    assert abs(sum(split) - 1.0) < 1e-6, "Split fractions must sum to 1.0"

    print(f"[dataset_loader] Scanning {dataset_dir} ...")
    pairs = _collect_image_paths(dataset_dir)
    print(f"[dataset_loader] Found {len(pairs)} image files across {len(BREEDS)} breed folders.")

    if not pairs:
        raise RuntimeError(
            f"No images found under '{dataset_dir}'.  Add images to the breed "
            "sub-folders and re-run."
        )

    X, y, _ = _paths_to_arrays(pairs)

    rng = np.random.RandomState(seed)
    idx = rng.permutation(len(X))
    X, y = X[idx], y[idx]

    n_total = len(X)
    n_train = int(n_total * split[0])
    n_val = int(n_total * split[1])

    X_train, y_train = X[:n_train], y[:n_train]
    X_val, y_val = X[n_train:n_train + n_val], y[n_train:n_train + n_val]
    X_test, y_test = X[n_train + n_val:], y[n_train + n_val:]

    print_stats(X_train, y_train, X_val, y_val, X_test, y_test)
    return X_train, y_train, X_val, y_val, X_test, y_test


def print_stats(X_train, y_train, X_val, y_val, X_test, y_test) -> None:
    """Print a readable summary of the dataset split."""
    print("\n" + "=" * 55)
    print("DATASET STATISTICS")
    print("=" * 55)
    print(f"  Total images    : {len(X_train) + len(X_val) + len(X_test)}")
    print(f"  Training images : {len(X_train)}")
    print(f"  Validation      : {len(X_val)}")
    print(f"  Testing         : {len(X_test)}")
    print(f"  Image shape     : {X_train.shape[1:]}")
    print(f"  Number of classes: {NUM_CLASSES}")
    print("-" * 55)
    print("  Per-class training counts:")
    counts = np.bincount(y_train, minlength=NUM_CLASSES)
    for i, breed in enumerate(BREEDS):
        print(f"    {breed:15s}  {counts[i]:4d}  ({BREED_TO_TYPE[breed]})")
    print("=" * 55 + "\n")


def get_breed_name(label_index: int) -> str:
    """Return the breed name for a given integer label."""
    return BREEDS[label_index]


def get_animal_type(breed_name: str) -> str:
    """Return 'Cattle' or 'Buffalo' for a given breed name."""
    return BREED_TO_TYPE[breed_name]


if __name__ == "__main__":
    load_dataset()
