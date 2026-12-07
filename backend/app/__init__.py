import logging
import os
from flask import Flask, jsonify, send_from_directory
from flask_cors import CORS
from werkzeug.exceptions import RequestEntityTooLarge
from app.config import Config
from app.extensions import bcrypt, db, jwt
from app.seed import seed_database


def create_app(config_class=Config):
    app = Flask(__name__)
    app.config.from_object(config_class)

    logging.basicConfig(
        level=logging.INFO,
        format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
    )

    os.makedirs(app.config["UPLOAD_FOLDER"], exist_ok=True)
    os.makedirs(app.config["ML_ARTIFACTS_DIR"], exist_ok=True)

    CORS(app, resources={r"/api/*": {"origins": "*"}, r"/uploads/*": {"origins": "*"}})
    db.init_app(app)
    bcrypt.init_app(app)
    jwt.init_app(app)

    from app.blueprints.auth import auth_bp
    from app.blueprints.chat import chat_bp
    from app.blueprints.chatbot import chatbot_bp
    from app.blueprints.dashboard import dashboard_bp
    from app.blueprints.disease import disease_bp
    from app.blueprints.livestock import livestock_bp
    from app.blueprints.mandi import mandi_bp
    from app.blueprints.marketplace import marketplace_bp
    from app.blueprints.phase1 import phase1_bp
    from app.blueprints.phase2 import phase2_bp
    from app.blueprints.phase3 import phase3_bp
    from app.blueprints.recommend import recommend_bp
    from app.blueprints.schemes import schemes_bp

    app.register_blueprint(auth_bp)
    app.register_blueprint(chat_bp)
    app.register_blueprint(chatbot_bp)
    app.register_blueprint(dashboard_bp)
    app.register_blueprint(disease_bp)
    app.register_blueprint(livestock_bp)
    app.register_blueprint(mandi_bp)
    app.register_blueprint(marketplace_bp)
    app.register_blueprint(phase1_bp)
    app.register_blueprint(phase2_bp)
    app.register_blueprint(phase3_bp)
    app.register_blueprint(recommend_bp)
    app.register_blueprint(schemes_bp)

    @app.get("/api/health")
    def health():
        return jsonify({"status": "ok"}), 200

    @app.get("/uploads/<path:filename>")
    def serve_upload(filename):
        return send_from_directory(app.config["UPLOAD_FOLDER"], filename)

    @app.errorhandler(RequestEntityTooLarge)
    def handle_file_too_large(_err):
        return jsonify({"error": "File is too large. Maximum size is 5 MB."}), 413

    @app.errorhandler(404)
    def handle_not_found(_err):
        return jsonify({"error": "Resource not found."}), 404

    @app.errorhandler(500)
    def handle_server_error(err):
        app.logger.exception("Unhandled server error: %s", err)
        return jsonify({"error": "Something went wrong on our end. Please try again."}), 500

    with app.app_context():
        db.create_all()
        if not app.config.get("TESTING"):
            seed_database()

    return app
