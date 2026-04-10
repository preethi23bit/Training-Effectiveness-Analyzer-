
import os
from flask import Flask, send_from_directory, jsonify
from config import Config

def create_app(test_config=None):
    # Backend strictly serves APIs /api/* and static files from /frontend
    base_dir = os.path.abspath(os.path.dirname(__file__))
    frontend_dir = os.path.abspath(os.path.join(base_dir, '..', 'frontend'))

    app = Flask(__name__, static_folder=frontend_dir, static_url_path='')
    app.config.from_object(Config)

    # Initialize Blueprints (APIs only)
    from blueprints import auth, admin, trainer, employee
    app.register_blueprint(auth.bp)
    app.register_blueprint(admin.bp)
    app.register_blueprint(trainer.bp)
    app.register_blueprint(employee.bp)

    # Teardown context for DB
    from utils.db import close_db
    app.teardown_appcontext(close_db)

    # Serve the SPA entry point
    @app.route('/')
    def index():
        return app.send_static_file('index.html')

    # Catch-all route to support SPA frontend routing
    @app.route('/<path:path>')
    def serve_spa(path):
        if path.startswith('api/'):
            return jsonify({'error': 'Not found'}), 404
        # Otherwise serve index.html for frontend routing
        return app.send_static_file('index.html')

    return app

if __name__ == '__main__':
    app = create_app()
    app.run(debug=True)
