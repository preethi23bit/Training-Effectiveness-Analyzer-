
import mysql.connector
from config import Config
import bcrypt

def reset_admin_password():
    print("Connecting to database...")
    try:
        cnx = mysql.connector.connect(
            host=Config.DB_HOST,
            user=Config.DB_USER,
            password=Config.DB_PASSWORD,
            database=Config.DB_NAME
        )
        cursor = cnx.cursor()
        
        new_password = 'admin'
        hashed_pw = bcrypt.hashpw(new_password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
        
        print(f"Resetting password for admin@company.com to '{new_password}'...")
        cursor.execute(
            "UPDATE users SET password_hash = %s WHERE email = %s",
            (hashed_pw, 'admin@company.com')
        )
        
        if cursor.rowcount == 0:
            print("Admin user not found! Creating it...")
            cursor.execute(
                "INSERT INTO users (name, email, password_hash, role) VALUES (%s, %s, %s, %s)",
                ('Admin', 'admin@company.com', hashed_pw, 'admin')
            )
            
        cnx.commit()
        print("Password reset successfully.")
        
        cursor.close()
        cnx.close()
        
    except mysql.connector.Error as err:
        print(f"Database Error: {err}")
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    reset_admin_password()
