
import mysql.connector
from flask import current_app, g
from utils.db import get_db
import bcrypt

class User:
    def __init__(self, id, name, email, role, password_hash=None):
        self.id = id
        self.name = name
        self.email = email
        self.role = role
        self.password_hash = password_hash

    @staticmethod
    def get_by_id(user_id):
        db = get_db()
        cursor = db.cursor(dictionary=True)
        cursor.execute("SELECT * FROM users WHERE id = %s", (user_id,))
        user_data = cursor.fetchone()
        cursor.close()
        if user_data:
            return User(
                id=user_data['id'],
                name=user_data['name'],
                email=user_data['email'],
                role=user_data['role']
            )
        return None

    @staticmethod
    def authenticate(email, password):
        db = get_db()
        cursor = db.cursor(dictionary=True)
        cursor.execute("SELECT * FROM users WHERE email = %s", (email,))
        user_data = cursor.fetchone()
        cursor.close()
        
        if user_data:
            # bcrypt check
            if bcrypt.checkpw(password.encode('utf-8'), user_data['password_hash'].encode('utf-8')):
                return User(
                    id=user_data['id'],
                    name=user_data['name'],
                    email=user_data['email'],
                    role=user_data['role']
                )
        return None

    @staticmethod
    def create(name, email, password, role):
        db = get_db()
        cursor = db.cursor()
        
        hashed_pw = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
        
        try:
            cursor.execute(
                "INSERT INTO users (name, email, password_hash, role) VALUES (%s, %s, %s, %s)",
                (name, email, hashed_pw, role)
            )
            db.commit()
            return True
        except mysql.connector.Error as err:
            return False
        finally:
            cursor.close()

    @staticmethod
    def get_all_by_role(role):
        db = get_db()
        cursor = db.cursor(dictionary=True)
        cursor.execute("SELECT id, name, email, created_at FROM users WHERE role = %s ORDER BY created_at DESC", (role,))
        users = cursor.fetchall()
        cursor.close()
        return users

    @staticmethod
    def delete(user_id):
        db = get_db()
        cursor = db.cursor()
        cursor.execute("DELETE FROM users WHERE id = %s", (user_id,))
        db.commit()
        cursor.close()
