"""
model.py
========
Defines the deep-learning architecture used for Indian cattle & buffalo breed
classification.

Architecture overview
---------------------
1. **MobileNetV2** pretrained on ImageNet is used as a feature extractor
   (its top classification layers are removed and the base is frozen).
2. A custom head is added on top:
   - GlobalAveragePooling2D  -> compresses spatial features into a vector
   - Dense(256, relu)        -> fully-connected reasoning layer
   - Dropout(0.5)             -> regularisation to prevent overfitting
   - Dense(NUM_CLASSES, softmax) -> final breed probabilities

The model is compiled with:
   - Adam optimiser
   - Categorical cross-entropy loss
   - Accuracy metric
"""

from typing import Tuple

import tensorflow as tf
from tensorflow.keras import layers, models, optimizers

from dataset_loader import NUM_CLASSES

# MobileNetV2 expects 224x224 RGB inputs
INPUT_SHAPE: Tuple[int, int, int] = (224, 224, 3)


def build_model(num_classes: int = NUM_CLASSES, learning_rate: float = 1e-4) -> tf.keras.Model:
    """Build and compile the MobileNetV2-based transfer-learning model.

    Parameters
    ----------
    num_classes : int
        Number of output classes (default 15 for this project).
    learning_rate : float
        Adam learning rate.  A small value (1e-4) works well for fine-tuning
        pretrained weights.

    Returns
    -------
    tf.keras.Model
        Compiled Keras model ready for ``fit``.
    """
    # 1. Pretrained base -------------------------------------------------
    base_model = tf.keras.applications.MobileNetV2(
        input_shape=INPUT_SHAPE,
        include_top=False,          # drop the ImageNet classification head
        weights="imagenet",         # download pretrained weights
    )
    base_model.trainable = False    # freeze the base for the first phase

    # 2. Custom classification head -------------------------------------
    inputs = tf.keras.Input(shape=INPUT_SHAPE)
    # MobileNetV2-specific preprocessing (scales to [-1, 1])
    x = tf.keras.applications.mobilenet_v2.preprocess_input(inputs)
    x = base_model(x, training=False)
    x = layers.GlobalAveragePooling2D()(x)
    x = layers.Dense(256, activation="relu")(x)
    x = layers.Dropout(0.5)(x)
    outputs = layers.Dense(num_classes, activation="softmax")(x)

    model = models.Model(inputs, outputs, name="breed_recognition_mobilenetv2")

    # 3. Compile ---------------------------------------------------------
    model.compile(
        optimizer=optimizers.Adam(learning_rate=learning_rate),
        loss="categorical_crossentropy",
        metrics=["accuracy"],
    )
    return model


def unfreeze_top_layers(model: tf.keras.Model, num_layers: int = 40, learning_rate: float = 1e-5) -> tf.keras.Model:
    """Optionally unfreeze the top *num_layers* of MobileNetV2 for fine-tuning.

    Fine-tuning the last few layers of the base model can improve accuracy
    once the new head has been trained for a few epochs.  Use a very small
    learning rate to avoid destroying the pretrained weights.
    """
    base_model = model.layers[2]   # the MobileNetV2 layer
    base_model.trainable = True
    for layer in base_model.layers[:-num_layers]:
        layer.trainable = False

    model.compile(
        optimizer=optimizers.Adam(learning_rate=learning_rate),
        loss="categorical_crossentropy",
        metrics=["accuracy"],
    )
    return model


def model_summary() -> None:
    """Print the model architecture (useful for debugging / documentation)."""
    model = build_model()
    model.summary()


if __name__ == "__main__":
    model_summary()
