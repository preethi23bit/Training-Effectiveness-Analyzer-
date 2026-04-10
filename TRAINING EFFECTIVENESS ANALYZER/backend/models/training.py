
from utils.db import get_db

class Training:
    @staticmethod
    def get_all(approved_only=False):
        db = get_db()
        cursor = db.cursor(dictionary=True)
        sql = "SELECT t.*, u.name as trainer_name FROM training t JOIN users u ON t.trainer_id = u.id"
        if approved_only:
            sql += " WHERE t.approved = 1"
        sql += " ORDER BY t.created_at DESC"
        cursor.execute(sql)
        trainings = cursor.fetchall()
        cursor.close()
        return trainings

    @staticmethod
    def get_by_id(training_id):
        db = get_db()
        cursor = db.cursor(dictionary=True)
        cursor.execute("SELECT t.*, u.name as trainer_name FROM training t JOIN users u ON t.trainer_id = u.id WHERE t.id = %s", (training_id,))
        training = cursor.fetchone()
        cursor.close()
        return training

    @staticmethod
    def create(title, description, trainer_id, objectives, schedule):
        db = get_db()
        cursor = db.cursor()
        cursor.execute(
            "INSERT INTO training (title, description, trainer_id, objectives, schedule) VALUES (%s, %s, %s, %s, %s)",
            (title, description, trainer_id, objectives, schedule)
        )
        db.commit()
        cursor.close()

    @staticmethod
    def approve(training_id):
        db = get_db()
        cursor = db.cursor()
        cursor.execute("UPDATE training SET approved = 1 WHERE id = %s", (training_id,))
        db.commit()
        cursor.close()

    @staticmethod
    def delete(training_id):
        db = get_db()
        cursor = db.cursor()
        cursor.execute("DELETE FROM training WHERE id = %s", (training_id,))
        db.commit()
        cursor.close()
    
    @staticmethod
    def get_by_trainer(trainer_id):
        db = get_db()
        cursor = db.cursor(dictionary=True)
        cursor.execute("SELECT * FROM training WHERE trainer_id = %s ORDER BY created_at DESC", (trainer_id,))
        trainings = cursor.fetchall()
        cursor.close()
        return trainings
