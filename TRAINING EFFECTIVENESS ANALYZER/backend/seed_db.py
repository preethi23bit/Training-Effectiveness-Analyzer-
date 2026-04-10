
import mysql.connector
import random
from datetime import datetime, timedelta
import bcrypt
from config import Config

def seed_database():
    print("Connecting to database for seeding...")
    try:
        cnx = mysql.connector.connect(
            host=Config.DB_HOST,
            user=Config.DB_USER,
            password=Config.DB_PASSWORD,
            database=Config.DB_NAME
        )
        cursor = cnx.cursor()

        print("Clearing existing data (keeping Admin users)...")
        # Disable foreign key checks to truncate
        cursor.execute("SET FOREIGN_KEY_CHECKS = 0")
        cursor.execute("TRUNCATE TABLE feedback")
        cursor.execute("TRUNCATE TABLE post_assessment")
        cursor.execute("TRUNCATE TABLE pre_assessment")
        cursor.execute("TRUNCATE TABLE attendance")
        cursor.execute("TRUNCATE TABLE enrollment")
        cursor.execute("TRUNCATE TABLE training")
        cursor.execute("DELETE FROM users WHERE role != 'admin'")
        cursor.execute("SET FOREIGN_KEY_CHECKS = 1")
        cnx.commit()

        # Data sets
        first_names = ["James", "Mary", "Robert", "Patricia", "John", "Jennifer", "Michael", "Linda", "David", "Elizabeth", "William", "Barbara", "Richard", "Susan", "Joseph", "Jessica", "Thomas", "Sarah", "Christopher", "Karen"]
        last_names = ["Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis", "Rodriguez", "Martinez", "Hernandez", "Lopez", "Gonzalez", "Wilson", "Anderson", "Thomas", "Taylor", "Moore", "Jackson", "Martin"]
        
        training_topics = [
            ("Advanced Python Programming", "Deep dive into decorators, generators, and async programming."),
            ("Leadership Communication", "Techniques for effective team leadership and conflict resolution."),
            ("Data Science Fundamentals", "Introduction to pandas, numpy, and basic statistical analysis."),
            ("Agile Project Management", "Scrum framework, sprint planning, and agile methodologies."),
            ("Cloud Architecture Basics", "Overview of AWS services and cloud deployment strategies."),
            ("Cybersecurity Awareness", "Identifying phishing, secure passwords, and data protection."),
            ("Public Speaking Masterclass", "Overcoming stage fright and delivering impactful presentations."),
            ("React/Redux Workshop", "Building modern frontend applications with React ecosystem."),
            ("Time Management Strategies", "Prioritization techniques and productivity hacks."),
            ("Machine Learning 101", "Basic concepts of supervised and unsupervised learning models."),
            ("Business Writing Essentials", "Crafting clear, concise, and professional corporate emails."),
            ("DevOps Pipeline Automation", "Introduction to CI/CD pipelines using GitHub Actions."),
            ("Negotiation Skills", "Strategies for reaching win-win agreements in business."),
            ("Customer Empathy Training", "Understanding user needs and improving service quality."),
            ("Advanced SQL Queries", "Window functions, CTEs, and query optimization techniques.")
        ]

        default_password = bcrypt.hashpw('password123'.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

        # Generate 5 Trainers
        print("Creating Trainers...")
        trainer_ids = []
        for i in range(1, 6):
            name = f"{random.choice(first_names)} {random.choice(last_names)}"
            email = f"trainer{i}@company.com"
            cursor.execute(
                "INSERT INTO users (name, email, password_hash, role) VALUES (%s, %s, %s, 'trainer')",
                (name, email, default_password)
            )
            trainer_ids.append(cursor.lastrowid)

        # Generate 50 Employees
        print("Creating Employees...")
        employee_ids = []
        for i in range(1, 51):
            name = f"{random.choice(first_names)} {random.choice(last_names)}"
            email = f"employee{i}@company.com"
            cursor.execute(
                "INSERT INTO users (name, email, password_hash, role) VALUES (%s, %s, %s, 'employee')",
                (name, email, default_password)
            )
            employee_ids.append(cursor.lastrowid)

        cnx.commit()

        # Generate 15 Trainings
        print("Creating Trainings...")
        training_ids = []
        now = datetime.now()
        for i, topic in enumerate(training_topics):
            trainer_id = random.choice(trainer_ids)
            created_at = now - timedelta(days=random.randint(30, 180))
            # Format schedule date
            schedule_date = (created_at + timedelta(days=14)).strftime('%Y-%m-%d %H:%M:%S')
            
            cursor.execute("""
                INSERT INTO training (title, description, trainer_id, objectives, schedule, created_at, approved)
                VALUES (%s, %s, %s, %s, %s, %s, 1)
            """, (topic[0], topic[1], trainer_id, f"Learn {topic[0]}", schedule_date, created_at.strftime('%Y-%m-%d %H:%M:%S')))
            training_ids.append(cursor.lastrowid)

        cnx.commit()

        # Generate Enrollments, Assessments, and Feedback
        print("Simulating Enrollments, Assessments, and Feedback...")
        for t_id in training_ids:
            # Randomly enroll 15 to 35 employees per training
            enrolled_employees = random.sample(employee_ids, random.randint(15, 35))
            
            # Decide if this training was generally effective (to create varied analytics)
            is_effective_training = random.choice([True, True, False]) # 2/3 chance to be good

            for emp_id in enrolled_employees:
                # 1. Enrollment
                cursor.execute("INSERT INTO enrollment (employee_id, training_id) VALUES (%s, %s)", (emp_id, t_id))
                
                # 2. Pre-Assessment (Random 40-75)
                pre_score = random.randint(40, 75)
                cursor.execute("INSERT INTO pre_assessment (employee_id, training_id, score) VALUES (%s, %s, %s)", (emp_id, t_id, pre_score))
                
                # 3. Attendance (90% chance to attend)
                if random.random() < 0.9:
                    cursor.execute("INSERT INTO attendance (employee_id, training_id, attended, session_progress) VALUES (%s, %s, 1, 100)", (emp_id, t_id))
                    
                    # 4. Post-Assessment
                    if is_effective_training:
                        post_score = min(100, pre_score + random.randint(20, 45)) # Significant improvement
                    else:
                        post_score = min(100, pre_score + random.randint(0, 15)) # Low improvement
                        
                    cursor.execute("INSERT INTO post_assessment (employee_id, training_id, score) VALUES (%s, %s, %s)", (emp_id, t_id, post_score))
                    
                    # 5. Feedback (80% participation)
                    if random.random() < 0.8:
                        if is_effective_training:
                            clarity = random.randint(4, 5)
                            exp = random.randint(4, 5)
                            useful = random.randint(4, 5)
                            conf = random.randint(4, 5)
                            diff = random.randint(3, 4)
                            comment = random.choice(["Great session!", "Very helpful.", "Learned a lot."])
                        else:
                            clarity = random.randint(2, 4)
                            exp = random.randint(2, 3)
                            useful = random.randint(2, 4)
                            conf = random.randint(2, 3)
                            diff = random.randint(4, 5)
                            comment = random.choice(["Needs improvement.", "Pacing was too fast.", "Could be better."])

                        cursor.execute("""
                            INSERT INTO feedback 
                            (employee_id, training_id, content_clarity, trainer_explanation, practical_usefulness, confidence_improvement, difficulty_level, comment)
                            VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
                        """, (emp_id, t_id, clarity, exp, useful, conf, diff, comment))

                    # 6. Followup Evaluation
                    if random.random() < 0.6:
                        skill = random.randint(4, 5) if is_effective_training else random.randint(1, 3)
                        prod = random.randint(4, 5) if is_effective_training else random.randint(1, 3)
                        cursor.execute("""
                            INSERT INTO followup_evaluation (employee_id, training_id, skill_usage_frequency, productivity_change, confidence_after_training)
                            VALUES (%s, %s, %s, %s, %s)
                        """, (emp_id, t_id, skill, prod, random.randint(4, 5) if is_effective_training else random.randint(1, 4)))

        cnx.commit()
        cursor.close()
        cnx.close()
        print("Database successfully seeded with realistic dummy data!")
        print("You can now log in as admin or any trainer/employee created.")
        print("Trainer logins: trainer1@company.com ... trainer5@company.com (Password: password123)")
        print("Employee logins: employee1@company.com ... employee50@company.com (Password: password123)")

    except mysql.connector.Error as err:
        print(f"Error: {err}")
    except Exception as e:
        print(f"Unexpected error: {e}")

if __name__ == "__main__":
    seed_database()
