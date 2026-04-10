
from flask import Blueprint, jsonify, request
from blueprints.auth import login_required, role_required
from models.user import User
from models.training import Training
from models.analytics import Analytics
from utils.db import get_db

bp = Blueprint('admin', __name__, url_prefix='/admin')

@bp.route('/dashboard', methods=['GET'])
@login_required
@role_required('admin')
def dashboard():
    db = get_db()
    cursor = db.cursor(dictionary=True)
    
    # organization metrics
    cursor.execute("SELECT COUNT(*) as count FROM training WHERE approved = 1")
    total_trainings = cursor.fetchone()['count']
    
    cursor.execute("SELECT id, title, trainer_id FROM training WHERE approved = 1")
    all_trainings = cursor.fetchall()
    
    best_training = None
    worst_training = None
    best_score = -1
    worst_score = 999
    
    trainer_scores = {}
    total_impact = 0
    impact_count = 0
    
    for t in all_trainings:
        stats = Analytics.get_training_analytics(t['id'])
        t_score = stats['trainer_score']
        
        # update best/worst
        if stats['status'] != 'Not Evaluated':
            if t_score > best_score:
                best_score = t_score
                best_training = {'title': t['title'], 'score': t_score}
            if t_score < worst_score:
                worst_score = t_score
                worst_training = {'title': t['title'], 'score': t_score}
                
        # accumulate trainer scores
        tid = t['trainer_id']
        if tid not in trainer_scores:
            cursor.execute("SELECT name FROM users WHERE id = %s", (tid,))
            trainer_name = cursor.fetchone()['name']
            trainer_scores[tid] = {'name': trainer_name, 'total_score': 0, 'count': 0}
            
        trainer_scores[tid]['total_score'] += t_score
        trainer_scores[tid]['count'] += 1
        
        # skill ROI (impact)
        if stats['impact_score'] > 0:
            total_impact += stats['impact_score']
            impact_count += 1
            
    # Calculate trainer rankings
    rankings = []
    for tid, data in trainer_scores.items():
        if data['count'] > 0:
            avg_score = round(data['total_score'] / data['count'], 1)
            rankings.append({'name': data['name'], 'score': avg_score})
            
    rankings.sort(key=lambda x: x['score'], reverse=True)
    
    skill_roi = round(total_impact / impact_count, 2) if impact_count > 0 else 0
    
    cursor.execute("SELECT t.id, t.title, u.name as trainer_name, t.created_at FROM training t JOIN users u ON t.trainer_id = u.id WHERE t.approved = 0")
    pending = cursor.fetchall()
    
    cursor.execute("SELECT id, name, email, role, created_at FROM users WHERE role != 'admin'")
    users = cursor.fetchall()
    
    cursor.close()
    
    return jsonify({
        'metrics': {
            'total_trainings': total_trainings,
            'best_training': best_training,
            'worst_training': worst_training,
            'skill_roi': skill_roi
        },
        'trainer_ranking': rankings,
        'pending_trainings': pending,
        'users': users
    })

@bp.route('/approve-training', methods=['POST'])
@login_required
@role_required('admin')
def approve_training():
    data = request.get_json()
    training_id = data.get('training_id')
    if not training_id:
        return jsonify({'error': 'Missing training_id'}), 400
        
    db = get_db()
    cursor = db.cursor()
    cursor.execute("UPDATE training SET approved = 1 WHERE id = %s", (training_id,))
    db.commit()
    cursor.close()
    return jsonify({'message': 'Training approved.'})

@bp.route('/remove-training', methods=['DELETE'])
@login_required
@role_required('admin')
def remove_training():
    training_id = request.args.get('training_id')
    if not training_id:
        return jsonify({'error': 'Missing training_id'}), 400
        
    db = get_db()
    cursor = db.cursor()
    cursor.execute("DELETE FROM training WHERE id = %s", (training_id,))
    db.commit()
    cursor.close()
    return jsonify({'message': 'Training removed.'})

@bp.route('/remove-user', methods=['DELETE'])
@login_required
@role_required('admin')
def remove_user():
    user_id = request.args.get('user_id')
    if not user_id:
        return jsonify({'error': 'Missing user_id'}), 400
        
    User.delete(user_id)
    return jsonify({'message': 'User removed.'})

@bp.route('/add-user', methods=['POST'])
@login_required
@role_required('admin')
def add_user():
    data = request.get_json()
    name = data.get('name')
    email = data.get('email')
    password = data.get('password')
    role = data.get('role')
    
    if not name or not email or not password or role not in ['employee', 'trainer']:
        return jsonify({'error': 'Missing fields or invalid role'}), 400
        
    success = User.create(name, email, password, role)
    if success:
        return jsonify({'message': 'User successfully created.'})
    else:
        return jsonify({'error': 'Email may already be in use.'}), 400
