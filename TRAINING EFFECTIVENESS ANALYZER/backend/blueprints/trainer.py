
from flask import Blueprint, jsonify, request, g
from blueprints.auth import login_required, role_required
from models.training import Training
from models.analytics import Analytics
from utils.db import get_db

bp = Blueprint('trainer', __name__, url_prefix='/trainer')

@bp.route('/dashboard', methods=['GET'])
@login_required
@role_required('trainer')
def dashboard():
    trainings = Training.get_by_trainer(g.user.id)
    training_data = []
    
    total_trainings = len(trainings)
    sum_improvement = 0
    sum_participation = 0
    sum_trainer_score = 0
    weak_trainings = []
    
    for t in trainings:
        stats = Analytics.get_training_analytics(t['id'])
        t.update(stats)
        training_data.append(t)
        
        sum_improvement += stats['learning_improvement']
        sum_participation += stats['participation_ratio']
        sum_trainer_score += stats['trainer_score']
        
        if stats['learning_improvement'] < 15 and stats['status'] != 'Not Evaluated':
            weak_trainings.append({'id': t['id'], 'title': t['title'], 'improvement': stats['learning_improvement']})
            
    avg_improvement = round(sum_improvement / total_trainings, 1) if total_trainings else 0
    avg_participation = round(sum_participation / total_trainings, 1) if total_trainings else 0
    avg_trainer_score = round(sum_trainer_score / total_trainings, 1) if total_trainings else 0
    
    # Calculate Trainer Rating
    if avg_trainer_score >= 70: avg_trainer_rating = "Good"
    elif avg_trainer_score >= 40: avg_trainer_rating = "Average"
    else: avg_trainer_rating = "Poor"
        
    return jsonify({
        'metrics': {
            'total_trainings': total_trainings,
            'avg_improvement': avg_improvement,
            'avg_participation': avg_participation,
            'trainer_score': avg_trainer_score,
            'trainer_rating': avg_trainer_rating
        },
        'weak_trainings': weak_trainings,
        'trainings': training_data
    })

@bp.route('/create-training', methods=['POST'])
@login_required
@role_required('trainer')
def create_training():
    data = request.get_json()
    title = data.get('title')
    description = data.get('description')
    objectives = data.get('objectives')
    schedule = data.get('schedule')
    
    if not title or not schedule:
        return jsonify({'error': 'Missing required fields'}), 400
        
    Training.create(title, description, g.user.id, objectives, schedule)
    return jsonify({'message': 'Training created. Waiting for Admin approval.'})

@bp.route('/analytics/<int:training_id>', methods=['GET'])
@login_required
@role_required('trainer')
def training_analytics(training_id):
    training = Training.get_by_id(training_id)
    if not training or training['trainer_id'] != g.user.id:
        return jsonify({'error': 'Unauthorized'}), 403
        
    stats = Analytics.get_training_analytics(training_id)
    
    db = get_db()
    cursor = db.cursor(dictionary=True)
    cursor.execute("""
        SELECT u.name, 
               pre.score as pre_score, 
               post.score as post_score,
               (post.score - pre.score) as improvement,
               a.attended
        FROM enrollment e
        JOIN users u ON e.employee_id = u.id
        LEFT JOIN attendance a ON e.employee_id = a.employee_id AND e.training_id = a.training_id
        LEFT JOIN pre_assessment pre ON e.employee_id = pre.employee_id AND e.training_id = pre.training_id
        LEFT JOIN post_assessment post ON e.employee_id = post.employee_id AND e.training_id = post.training_id
        WHERE e.training_id = %s
    """, (training_id,))
    learners = cursor.fetchall()
    cursor.close()
    
    return jsonify({
        'training': training,
        'stats': stats,
        'learners': learners
    })
