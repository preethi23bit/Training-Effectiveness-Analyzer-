
import mysql.connector
from config import Config
import bcrypt

def init_database():
    print("Connecting to MySQL server...")
    try:
        cnx = mysql.connector.connect(
            host=Config.DB_HOST,
            user=Config.DB_USER,
            password=Config.DB_PASSWORD
        )
        cursor = cnx.cursor()
        
        print(f"Creating database '{Config.DB_NAME}' if not exists...")
        cursor.execute(f"CREATE DATABASE IF NOT EXISTS {Config.DB_NAME}")
        cursor.close()
        cnx.close()
        
        cnx = mysql.connector.connect(
            host=Config.DB_HOST,
            user=Config.DB_USER,
            password=Config.DB_PASSWORD,
            database=Config.DB_NAME
        )
        cursor = cnx.cursor()
        
        print("Executing schema.sql...")
        with open('schema.sql', 'r') as f:
            schema_content = f.read()
        
        statements = schema_content.split(';')
        for statement in statements:
            if statement.strip():
                try:
                    cursor.execute(statement)
                except mysql.connector.Error as err:
                    if err.errno == 1050: # Ignore table exists
                        pass
                    else:
                        print(f"Error executing statement: {statement[:50]}... -> {err}")
        cnx.commit()
        print("Schema applied.")
        
        # Create Admin
        cursor.execute("SELECT * FROM users WHERE role='admin'")
        admin = cursor.fetchone()
        
        if not admin:
            print("Creating default admin user...")
            pw = 'admin'.encode('utf-8')
            pw_hash = bcrypt.hashpw(pw, bcrypt.gensalt()).decode('utf-8')
            try:
                cursor.execute(
                    "INSERT INTO users (name, email, password_hash, role) VALUES (%s, %s, %s, %s)",
                    ('Admin', 'admin@company.com', pw_hash, 'admin')
                )
                cnx.commit()
                print("Admin created: admin@company.com / admin")
            except Exception as e:
                print(f"Could not create admin: {e}")
        else:
            print("Admin user already exists.")
            
        cursor.close()
        cnx.close()
        print("initialization complete.")

    except mysql.connector.Error as err:
        print(f"Connection Error: {err}")
    except Exception as e:
        print(f"Unexpected error: {e}")

if __name__ == "__main__":
    init_database()
