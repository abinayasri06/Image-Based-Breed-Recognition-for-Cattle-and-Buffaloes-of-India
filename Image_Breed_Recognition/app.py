"""
app.py
======
Flask web application for the Indian Cattle & Buffalo Breed Recognition project.

Endpoints
---------
GET  /            -> Home page (image upload form)
POST /predict     -> Handle upload, run prediction, show result page
GET  /about       -> About / project info page

The app gracefully handles:
- No file selected
- Non-image files
- Model not yet trained
- Unexpected exceptions
"""

import os
import traceback

from flask import Flask, render_template, request, redirect, url_for, flash

from predict import predict_image
from utils import ensure_model_exists, save_uploaded_file

app = Flask(__name__)
app.secret_key = "breed-recognition-secret-key-2024"

# Allowed extensions for upload
ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".bmp", ".webp"}


def _allowed_file(filename: str) -> bool:
    ext = os.path.splitext(filename)[1].lower()
    return ext in ALLOWED_EXTENSIONS


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------
@app.route("/")
def index():
    """Home page with the upload form."""
    model_ready = ensure_model_exists()
    return render_template("index.html", model_ready=model_ready)


@app.route("/predict", methods=["POST"])
def predict():
    """Handle image upload and run breed prediction."""
    # 1. Check that a file was uploaded -------------------------------
    if "image" not in request.files:
        flash("No file uploaded.  Please choose an image.")
        return redirect(url_for("index"))

    file = request.files["image"]
    if file.filename == "":
        flash("No file selected.  Please choose an image.")
        return redirect(url_for("index"))

    # 2. Validate extension ---------------------------------------------
    if not _allowed_file(file.filename):
        flash("Invalid file type.  Please upload a JPG, PNG, BMP, or WEBP image.")
        return redirect(url_for("index"))

    # 3. Check that the model exists -----------------------------------
    if not ensure_model_exists():
        flash("Model not trained yet.  Run 'python train.py' first to create breed_model.h5.")
        return redirect(url_for("index"))

    # 4. Save the uploaded file ----------------------------------------
    try:
        saved_path = save_uploaded_file(file)
    except ValueError as exc:
        flash(str(exc))
        return redirect(url_for("index"))
    except Exception:
        flash("Failed to save the uploaded image.  Please try again.")
        return redirect(url_for("index"))

    # 5. Run prediction ------------------------------------------------
    try:
        result = predict_image(saved_path)
    except Exception as exc:
        traceback.print_exc()
        flash(f"Prediction failed: {exc}")
        return redirect(url_for("index"))

    # 6. Show result page ----------------------------------------------
    # Convert the saved path to a URL-friendly relative path for the img tag
    image_url = "/" + saved_path.replace("\\", "/")

    return render_template("result.html", result=result, image_url=image_url)


@app.route("/about")
def about():
    """About / project information page."""
    return render_template("about.html")


# ---------------------------------------------------------------------------
# Entry point
# ---------------------------------------------------------------------------
if __name__ == "__main__":
    print("=" * 50)
    print("  Indian Cattle & Buffalo Breed Recognition")
    print("  Flask Web Application")
    print("=" * 50)
    print("  Open http://127.0.0.1:5000 in your browser")
    print("=" * 50)
    app.run(debug=True, host="0.0.0.0", port=5000)
