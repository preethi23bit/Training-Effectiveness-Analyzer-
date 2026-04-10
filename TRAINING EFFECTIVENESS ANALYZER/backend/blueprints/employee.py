
import datetime
from flask import Blueprint, jsonify, request, g
from blueprints.auth import login_required, role_required
from utils.db import get_db

bp = Blueprint('employee', __name__, url_prefix='/employee')

@bp.route('/trainings', methods=['GET'])
@login_required
@role_required('employee')
def trainings():
    db = get_db()
    cursor = db.cursor(dictionary=True)
    
    # Available trainings
    cursor.execute("""
        SELECT t.*, u.name as trainer_name FROM training t
        JOIN users u ON t.trainer_id = u.id
        WHERE t.approved = 1 
        AND t.id NOT IN (SELECT training_id FROM enrollment WHERE employee_id = %s)
    """, (g.user.id,))
    available = cursor.fetchall()
    
    # Enrolled trainings with status
    cursor.execute("""
        SELECT t.*, u.name as trainer_name,
               e.enrolled_at,
               a.attended,
               pre.score as pre_score,
               post.score as post_score,
               f.id as feedback_id,
               fol.id as followup_id
        FROM enrollment e
        JOIN training t ON e.training_id = t.id
        JOIN users u ON t.trainer_id = u.id
        LEFT JOIN attendance a ON e.employee_id = a.employee_id AND e.training_id = a.training_id
        LEFT JOIN pre_assessment pre ON e.employee_id = pre.employee_id AND e.training_id = pre.training_id
        LEFT JOIN post_assessment post ON e.employee_id = post.employee_id AND e.training_id = post.training_id
        LEFT JOIN feedback f ON e.employee_id = f.employee_id AND e.training_id = f.training_id
        LEFT JOIN followup_evaluation fol ON e.employee_id = fol.employee_id AND e.training_id = fol.training_id
        WHERE e.employee_id = %s
        ORDER BY e.enrolled_at DESC
    """, (g.user.id,))
    my_trainings = cursor.fetchall()
    cursor.close()
    
    return jsonify({
        'available': available,
        'my_trainings': my_trainings
    })

@bp.route('/enroll', methods=['POST'])
@login_required
@role_required('employee')
def enroll():
    data = request.get_json()
    training_id = data.get('training_id')
    db = get_db()
    cursor = db.cursor()
    try:
        cursor.execute("INSERT INTO enrollment (employee_id, training_id) VALUES (%s, %s)", (g.user.id, training_id))
        db.commit()
        return jsonify({'message': 'Enrolled successfully'})
    except:
        return jsonify({'error': 'Already enrolled or error'}), 400
    finally:
        cursor.close()

@bp.route('/attend', methods=['POST'])
@login_required
@role_required('employee')
def attend():
    data = request.get_json()
    training_id = data.get('training_id')
    db = get_db()
    cursor = db.cursor()
    try:
        cursor.execute("INSERT INTO attendance (employee_id, training_id, attended, session_progress) VALUES (%s, %s, 1, 100)", (g.user.id, training_id))
        db.commit()
        return jsonify({'message': 'Attendance marked'})
    except:
        return jsonify({'error': 'Attendance already marked'}), 400
    finally:
        cursor.close()

@bp.route('/pre-assessment', methods=['POST'])
@login_required
@role_required('employee')
def pre_assessment():
    data = request.get_json()
    training_id = data.get('training_id')
    score = data.get('score')
    db = get_db()
    cursor = db.cursor()
    try:
        cursor.execute("INSERT INTO pre_assessment (employee_id, training_id, score) VALUES (%s, %s, %s)", (g.user.id, training_id, score))
        db.commit()
        return jsonify({'message': 'Pre-assessment submitted'})
    except:
        return jsonify({'error': 'Error submitting pre-assessment'}), 400
    finally:
        cursor.close()

@bp.route('/post-assessment', methods=['POST'])
@login_required
@role_required('employee')
def post_assessment():
    data = request.get_json()
    training_id = data.get('training_id')
    score = data.get('score')
    db = get_db()
    cursor = db.cursor()
    try:
        cursor.execute("INSERT INTO post_assessment (employee_id, training_id, score) VALUES (%s, %s, %s)", (g.user.id, training_id, score))
        db.commit()
        return jsonify({'message': 'Post-assessment submitted'})
    except:
        return jsonify({'error': 'Error submitting post-assessment'}), 400
    finally:
        cursor.close()

@bp.route('/feedback', methods=['POST'])
@login_required
@role_required('employee')
def feedback():
    data = request.get_json()
    db = get_db()
    cursor = db.cursor()
    try:
        cursor.execute("""
            INSERT INTO feedback 
            (employee_id, training_id, content_clarity, trainer_explanation, practical_usefulness, confidence_improvement, difficulty_level, comment)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
        """, (
            g.user.id, data['training_id'],
            data['content_clarity'], data['trainer_explanation'],
            data['practical_usefulness'], data['confidence_improvement'],
            data['difficulty_level'], data.get('comment', '')
        ))
        db.commit()
        return jsonify({'message': 'Feedback submitted'})
    except Exception as e:
         return jsonify({'error': str(e)}), 400
    finally:
        cursor.close()

@bp.route('/followup', methods=['POST'])
@login_required
@role_required('employee')
def followup():
    data = request.get_json()
    db = get_db()
    cursor = db.cursor()
    try:
        cursor.execute("""
            INSERT INTO followup_evaluation 
            (employee_id, training_id, skill_usage_frequency, productivity_change, confidence_after_training)
            VALUES (%s, %s, %s, %s, %s)
        """, (
            g.user.id, data['training_id'],
            data['skill_usage_frequency'], data['productivity_change'],
            data['confidence_after_training']
        ))
        db.commit()
        return jsonify({'message': 'Follow-up submitted'})
    except Exception as e:
         return jsonify({'error': str(e)}), 400
    finally:
        cursor.close()
