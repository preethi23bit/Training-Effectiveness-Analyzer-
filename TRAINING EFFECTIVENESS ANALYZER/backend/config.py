
import os

class Config:
    SECRET_KEY = os.environ.get('SECRET_KEY') or 'dev_secret_key_change_in_production'
    
    # Database Configuration
    DB_HOST = os.environ.get('DB_HOST') or 'localhost'
    DB_USER = os.environ.get('DB_USER') or 'root'
    DB_PASSWORD = os.environ.get('DB_PASSWORD') or 'Preethi!23' # Update this if you have a password
    DB_NAME = os.environ.get('DB_NAME') or 'training_analytics'
    
    # Upload folder if needed (e.g. for materials)
    UPLOAD_FOLDER = os.path.join(os.getcwd(), 'static', 'uploads')
