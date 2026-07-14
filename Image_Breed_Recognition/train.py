"""
train.py
========
End-to-end training pipeline for the Indian Cattle & Buffalo Breed Recognition
project.

Steps performed
----------------
1. Load and split the dataset (dataset_loader.load_dataset)
2. One-hot encode the integer labels
3. Build the MobileNetV2 transfer-learning model (model.build_model)
4. Train for 20 epochs with early stopping
5. Fine-tune the top layers of MobileNetV2 for 10 more epochs
6. Evaluate on the test set
7. Save the trained model to model/breed_model.h5
8. Generate and save:
     - accuracy graph
     - loss graph
     - confusion matrix
     - classification report
     - training history (JSON + CSV)

Usage
-----
    python train.py
"""

import json
import os
from datetime import datetime

import numpy as np
import tensorflow as tf
from sklearn.metrics import classification_report, confusion_matrix

from dataset_loader import BREEDS, NUM_CLASSES, load_dataset
from model import build_model, unfreeze_top_layers

# ---------------------------------------------------------------------------
# Configuration
# ---------------------------------------------------------------------------
MODEL_DIR = "model"
MODEL_PATH = os.path.join(MODEL_DIR, "breed_model.h5")
GRAPH_DIR = os.path.join(MODEL_DIR, "graphs")
HISTORY_PATH = os.path.join(MODEL_DIR, "history.json")
CLASS_INDICES_PATH = os.path.join(MODEL_DIR, "class_indices.json")

EPOCHS_PHASE1 = 20
EPOCHS_PHASE2 = 10
BATCH_SIZE = 32
PATIENCE = 5


def _one_hot(y: np.ndarray, num_classes: int) -> np.ndarray:
    return tf.keras.utils.to_categorical(y, num_classes=num_classes)


def _plot_history(history: tf.keras.callbacks.History) -> None:
    """Save accuracy and loss graphs as PNG files."""
    import matplotlib
    matplotlib.use("Agg")          # headless backend, no display needed
    import matplotlib.pyplot as plt

    os.makedirs(GRAPH_DIR, exist_ok=True)

    acc = history.history.get("accuracy", [])
    val_acc = history.history.get("val_accuracy", [])
    loss = history.history.get("loss", [])
    val_loss = history.history.get("val_loss", [])

    # Accuracy graph
    plt.figure(figsize=(8, 6))
    plt.plot(acc, label="Training Accuracy")
    plt.plot(val_acc, label="Validation Accuracy")
    plt.title("Model Accuracy")
    plt.xlabel("Epoch")
    plt.ylabel("Accuracy")
    plt.legend(loc="lower right")
    plt.grid(True, alpha=0.3)
    plt.tight_layout()
    plt.savefig(os.path.join(GRAPH_DIR, "accuracy.png"), dpi=150)
    plt.close()

    # Loss graph
    plt.figure(figsize=(8, 6))
    plt.plot(loss, label="Training Loss")
    plt.plot(val_loss, label="Validation Loss")
    plt.title("Model Loss")
    plt.xlabel("Epoch")
    plt.ylabel("Loss")
    plt.legend(loc="upper right")
    plt.grid(True, alpha=0.3)
    plt.tight_layout()
    plt.savefig(os.path.join(GRAPH_DIR, "loss.png"), dpi=150)
    plt.close()

    print(f"[train] Accuracy and loss graphs saved to {GRAPH_DIR}/")


def _plot_confusion_matrix(y_true, y_pred) -> None:
    """Save a confusion-matrix heatmap as a PNG file."""
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt
    import seaborn as sns

    os.makedirs(GRAPH_DIR, exist_ok=True)
    cm = confusion_matrix(y_true, y_pred)

    plt.figure(figsize=(12, 10))
    sns.heatmap(
        cm,
        annot=True,
        fmt="d",
        cmap="Blues",
        xticklabels=BREEDS,
        yticklabels=BREEDS,
    )
    plt.title("Confusion Matrix")
    plt.xlabel("Predicted Breed")
    plt.ylabel("True Breed")
    plt.xticks(rotation=45, ha="right")
    plt.yticks(rotation=0)
    plt.tight_layout()
    plt.savefig(os.path.join(GRAPH_DIR, "confusion_matrix.png"), dpi=150)
    plt.close()
    print(f"[train] Confusion matrix saved to {GRAPH_DIR}/confusion_matrix.png")


def _save_classification_report(y_true, y_pred) -> None:
    """Save the sklearn classification report as a text file."""
    report = classification_report(y_true, y_pred, target_names=BREEDS)
    report_path = os.path.join(MODEL_DIR, "classification_report.txt")
    with open(report_path, "w") as f:
        f.write(report)
    print(f"[train] Classification report saved to {report_path}")
    print("\n" + report)


def main() -> None:
    os.makedirs(MODEL_DIR, exist_ok=True)
    os.makedirs(GRAPH_DIR, exist_ok=True)

    # 1. Load data -------------------------------------------------------
    X_train, y_train, X_val, y_val, X_test, y_test = load_dataset()
    y_train_oh = _one_hot(y_train, NUM_CLASSES)
    y_val_oh = _one_hot(y_val, NUM_CLASSES)
    y_test_oh = _one_hot(y_test, NUM_CLASSES)

    # 2. Build model -----------------------------------------------------
    print("[train] Building MobileNetV2 transfer-learning model ...")
    model = build_model(num_classes=NUM_CLASSES)
    model.summary()

    callbacks = [
        tf.keras.callbacks.EarlyStopping(
            monitor="val_loss", patience=PATIENCE, restore_best_weights=True
        ),
        tf.keras.callbacks.ReduceLROnPlateau(
            monitor="val_loss", factor=0.5, patience=3, min_lr=1e-7
        ),
    ]

    # 3. Phase 1 – train the new head (frozen base) ----------------------
    print(f"\n[train] Phase 1: training head for {EPOCHS_PHASE1} epochs ...")
    history1 = model.fit(
        X_train, y_train_oh,
        validation_data=(X_val, y_val_oh),
        epochs=EPOCHS_PHASE1,
        batch_size=BATCH_SIZE,
        callbacks=callbacks,
    )

    # 4. Phase 2 – fine-tune the top layers of MobileNetV2 ---------------
    print(f"\n[train] Phase 2: fine-tuning top layers for {EPOCHS_PHASE2} epochs ...")
    model = unfreeze_top_layers(model, num_layers=40, learning_rate=1e-5)
    history2 = model.fit(
        X_train, y_train_oh,
        validation_data=(X_val, y_val_oh),
        epochs=EPOCHS_PHASE2,
        batch_size=BATCH_SIZE,
        callbacks=callbacks,
    )

    # 5. Evaluate on test set --------------------------------------------
    print("\n[train] Evaluating on test set ...")
    test_loss, test_acc = model.evaluate(X_test, y_test_oh, verbose=0)
    print(f"  Test accuracy : {test_acc:.4f}")
    print(f"  Test loss     : {test_loss:.4f}")

    # 6. Predictions for confusion matrix / classification report --------
    y_pred_probs = model.predict(X_test, verbose=0)
    y_pred = np.argmax(y_pred_probs, axis=1)

    _plot_history(history2)
    _plot_confusion_matrix(y_test, y_pred)
    _save_classification_report(y_test, y_pred)

    # 7. Save model -----------------------------------------------------
    model.save(MODEL_PATH)
    print(f"\n[train] Model saved to {MODEL_PATH}")

    # 8. Save class indices & training history --------------------------
    class_indices = {breed: idx for idx, breed in enumerate(BREEDS)}
    with open(CLASS_INDICES_PATH, "w") as f:
        json.dump(class_indices, f, indent=2)

    full_history = {
        "phase1": history1.history,
        "phase2": history2.history,
        "test_accuracy": float(test_acc),
        "test_loss": float(test_loss),
        "trained_at": datetime.now().isoformat(),
    }
    with open(HISTORY_PATH, "w") as f:
        json.dump(full_history, f, indent=2)
    print(f"[train] Class indices saved to {CLASS_INDICES_PATH}")
    print(f"[train] Training history saved to {HISTORY_PATH}")
    print("\n[train] Training complete!")


if __name__ == "__main__":
    main()
