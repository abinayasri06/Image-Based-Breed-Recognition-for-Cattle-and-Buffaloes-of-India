/* ============================================================
   script.js
   Client-side interactivity for the Indian Cattle & Buffalo
   Breed Recognition web application.
   ============================================================ */

document.addEventListener("DOMContentLoaded", () => {
    const uploadZone  = document.getElementById("uploadZone");
    const imageInput  = document.getElementById("imageInput");
    const previewWrap = document.getElementById("previewWrapper");
    const previewImg  = document.getElementById("previewImg");
    const removeBtn    = document.getElementById("removeBtn");
    const predictBtn   = document.getElementById("predictBtn");
    const uploadForm   = document.getElementById("uploadForm");

    // If elements don't exist (e.g. on the About page), do nothing.
    if (!uploadZone || !imageInput) return;

    // ---- 1. Click the zone to open file picker ----
    uploadZone.addEventListener("click", () => imageInput.click());

    // ---- 2. File selected via picker ----
    imageInput.addEventListener("change", (e) => {
        const file = e.target.files[0];
        if (file) handleFile(file);
    });

    // ---- 3. Drag & drop support ----
    ["dragenter", "dragover"].forEach(evt => {
        uploadZone.addEventListener(evt, (e) => {
            e.preventDefault();
            e.stopPropagation();
            uploadZone.classList.add("dragover");
        });
    });

    ["dragleave", "drop"].forEach(evt => {
        uploadZone.addEventListener(evt, (e) => {
            e.preventDefault();
            e.stopPropagation();
            uploadZone.classList.remove("dragover");
        });
    });

    uploadZone.addEventListener("drop", (e) => {
        const file = e.dataTransfer.files[0];
        if (file) {
            // Put the dropped file into the hidden input so the form
            // submits it correctly.
            const dt = new DataTransfer();
            dt.items.add(file);
            imageInput.files = dt.files;
            handleFile(file);
        }
    });

    // ---- 4. Preview the selected image ----
    function handleFile(file) {
        // Validate type
        if (!file.type.startsWith("image/")) {
            alert("Please select a valid image file (JPG, PNG, BMP, or WEBP).");
            resetPreview();
            return;
        }

        // Validate size (max 16 MB)
        const maxSize = 16 * 1024 * 1024;
        if (file.size > maxSize) {
            alert("Image is too large.  Maximum file size is 16 MB.");
            resetPreview();
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            previewImg.src = e.target.result;
            previewWrap.classList.remove("d-none");
            predictBtn.disabled = false;
            // Hide the drop zone text once a preview is showing
            uploadZone.style.display = "none";
        };
        reader.readAsDataURL(file);
    }

    // ---- 5. Remove preview ----
    if (removeBtn) {
        removeBtn.addEventListener("click", (e) => {
            e.preventDefault();
            e.stopPropagation();
            resetPreview();
        });
    }

    function resetPreview() {
        imageInput.value = "";
        previewImg.src = "";
        previewWrap.classList.add("d-none");
        predictBtn.disabled = true;
        uploadZone.style.display = "block";
    }

    // ---- 6. Loading state on submit ----
    if (uploadForm) {
        uploadForm.addEventListener("submit", () => {
            predictBtn.disabled = true;
            predictBtn.innerHTML =
                '<span class="spinner-border spinner-border-sm me-2" role="status"></span> Predicting...';
        });
    }
});
