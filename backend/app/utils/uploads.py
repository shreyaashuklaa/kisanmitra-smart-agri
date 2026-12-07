import os
import uuid
from flask import current_app
from werkzeug.utils import secure_filename


def is_allowed_image(filename):
    if not filename or "." not in filename:
        return False
    ext = filename.rsplit(".", 1)[1].lower()
    return ext in current_app.config["ALLOWED_EXTENSIONS"]


def save_uploaded_image(file_storage, subfolder="general"):
    """Validate and save an uploaded image, returning its relative URL path."""
    if not file_storage or not file_storage.filename:
        raise ValueError("No image file provided.")

    if not is_allowed_image(file_storage.filename):
        raise ValueError("Unsupported file type. Please upload PNG, JPG, JPEG, or WEBP.")

    safe_name = secure_filename(file_storage.filename)
    ext = safe_name.rsplit(".", 1)[1].lower()
    unique_name = f"{uuid.uuid4().hex}.{ext}"

    target_dir = os.path.join(current_app.config["UPLOAD_FOLDER"], subfolder)
    os.makedirs(target_dir, exist_ok=True)
    full_path = os.path.join(target_dir, unique_name)
    file_storage.save(full_path)

    return f"/uploads/{subfolder}/{unique_name}", full_path
