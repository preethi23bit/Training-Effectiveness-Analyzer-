
from collections import Counter
import re
from utils.db import get_db

class Analytics:
    @staticmethod
    def extract_keyword(comments_list):
        if not comments_list:
            return "N/A"
        text = " ".join([c for c in comments_list if c]).lower()
        words = re.findall(r'\b[a-z]{4,}\b', text)
        stop_words = {'this', 'that', 'with', 'from', 'training', 'session', 'very', 'good', 'great', 'have', 'been'}
        filtered = [w for w in words if w not in stop_words]
        if not filtered:
            return "N/A"
        return Counter(filtered).most_common(1)[0][0].title()

    @staticmethod
    def get_training_analytics(training_id):
        db = get_db()
        cursor = db.cursor(dictionary=True)

        cursor.execute("SELECT COUNT(*) as count FROM enrollment WHERE training_id = %s", (training_id,))
        enrollment_count = cursor.fetchone()['count']

        if enrollment_count == 0:
            cursor.close()
            return {
                'enrollment_count': 0, 'attendance_percentage': 0, 'avg_pre_score': 0, 'avg_post_score': 0,
                'learning_improvement': 0, 'feedback_count': 0, 'feedback_avg_rating': 0, 'participation_ratio': 0,
                'behaviour_score': 0, 'impact_score': 0, 'trainer_score': 0, 'trainer_rating': 'Poor',
                'status': 'Not Evaluated', 'status_reason': '',
                'most_common_complaint': 'N/A', 'most_useful_topic': 'N/A'
            }

        # Attendance
        cursor.execute("SELECT COUNT(*) as count FROM attendance WHERE training_id = %s AND attended = 1", (training_id,))
        attendance_percentage = (cursor.fetchone()['count'] / enrollment_count) * 100

        # Learning
        cursor.execute("SELECT AVG(score) as avg_score FROM pre_assessment WHERE training_id = %s", (training_id,))
        avg_pre = float(cursor.fetchone()['avg_score'] or 0)
        cursor.execute("SELECT AVG(score) as avg_score FROM post_assessment WHERE training_id = %s", (training_id,))
        avg_post = float(cursor.fetchone()['avg_score'] or 0)
        
        learning_improvement = 0
        if avg_pre > 0:
            learning_improvement = ((avg_post - avg_pre) / avg_pre) * 100
        elif avg_post > 0:
            learning_improvement = 100

        # Feedback
        cursor.execute("""
            SELECT ((content_clarity + trainer_explanation + practical_usefulness + confidence_improvement) / 4) as rating, comment 
            FROM feedback WHERE training_id = %s
        """, (training_id,))
        feedback_rows = cursor.fetchall()
        feedback_count = len(feedback_rows)
        
        feedback_avg = float(sum(r['rating'] for r in feedback_rows) / feedback_count) if feedback_count > 0 else 0.0
        participation_ratio = (feedback_count / enrollment_count) * 100

        # Insights (NLP)
        good_comments = [r['comment'] for r in feedback_rows if r['rating'] >= 4]
        bad_comments = [r['comment'] for r in feedback_rows if r['rating'] < 3]
        most_useful_topic = Analytics.extract_keyword(good_comments)
        most_common_complaint = Analytics.extract_keyword(bad_comments)

        # Followup
        cursor.execute("SELECT AVG(skill_usage_frequency) as behaviour, AVG(productivity_change) as impact FROM followup_evaluation WHERE training_id = %s", (training_id,))
        followup_data = cursor.fetchone()
        behaviour_score = float(followup_data['behaviour'] or 0)
        impact_score = float(followup_data['impact'] or 0)

        # Strict Status Logic
        if feedback_count == 0:
            status = "Not Evaluated"
            status_reason = ""
        elif learning_improvement >= 30 and participation_ratio >= 60:
            status = "Highly Effective"
            status_reason = f"(Improvement: {round(learning_improvement)}%, Participation: {round(participation_ratio)}%)"
        elif learning_improvement >= 15:
            status = "Moderately Effective"
            status_reason = f"(Improvement: {round(learning_improvement)}%, Participation: {round(participation_ratio)}%)"
        else:
            status = "Needs Improvement"
            status_reason = f"(Improvement: {round(learning_improvement)}%, Participation: {round(participation_ratio)}%)"

        # Trainer Score & Rating
        trainer_score = (learning_improvement + feedback_avg + participation_ratio) / 3
        if trainer_score >= 70: trainer_rating = "Good"
        elif trainer_score >= 40: trainer_rating = "Average"
        else: trainer_rating = "Poor"

        cursor.close()
        return {
            'enrollment_count': enrollment_count,
            'attendance_percentage': round(attendance_percentage, 1),
            'avg_pre_score': round(avg_pre, 1),
            'avg_post_score': round(avg_post, 1),
            'learning_improvement': round(learning_improvement, 1),
            'feedback_count': feedback_count,
            'feedback_avg_rating': round(feedback_avg, 2),
            'participation_ratio': round(participation_ratio, 1),
            'behaviour_score': round(behaviour_score, 2),
            'impact_score': round(impact_score, 2),
            'trainer_score': round(trainer_score, 1),
            'trainer_rating': trainer_rating,
            'status': status,
            'status_reason': status_reason,
            'most_useful_topic': most_useful_topic,
            'most_common_complaint': most_common_complaint
        }
