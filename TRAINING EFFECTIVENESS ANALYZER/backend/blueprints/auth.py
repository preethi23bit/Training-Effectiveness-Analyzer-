
import functools
from flask import (
    Blueprint, g, request, session, jsonify
)
from models.user import User

# Mount at root to allow /login directly
bp = Blueprint('auth', __name__)

@bp.before_app_request
def load_logged_in_user():
    user_id = session.get('user_id')
    if user_id is None:
        g.user = None
    else:
        g.user = User.get_by_id(user_id)

def login_required(view):
    @functools.wraps(view)
    def wrapped_view(**kwargs):
        if g.user is None:
            return jsonify({'error': 'Unauthorized', 'message': 'Please log in.'}), 401
        return view(**kwargs)
    return wrapped_view

def role_required(role):
    def decorator(view):
        @functools.wraps(view)
        def wrapped_view(**kwargs):
            if g.user is None:
                return jsonify({'error': 'Unauthorized'}), 401
            if g.user.role != role:
                return jsonify({'error': 'Forbidden', 'message': f'Requires {role} role.'}), 403
            return view(**kwargs)
        return wrapped_view
    return decorator

@bp.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    if not data or 'email' not in data or 'password' not in data:
        return jsonify({'error': 'Missing credentials'}), 400
        
    email = data['email']
    password = data['password']
    
    user = User.authenticate(email, password)
    
    if user is None:
        return jsonify({'error': 'Invalid email or password'}), 401
        
    session.clear()
    session['user_id'] = user.id
    
    return jsonify({
        'message': 'Login successful',
        'user': {
            'id': user.id,
            'name': user.name,
            'email': user.email,
            'role': user.role
        }
    })

@bp.route('/logout', methods=['GET'])
def logout():
    session.clear()
    return jsonify({'message': 'Logged out successfully'})

@bp.route('/session', methods=['GET'])
def get_session():
    if g.user:
        return jsonify({
            'user': {
                'id': g.user.id,
                'name': g.user.name,
                'email': g.user.email,
                'role': g.user.role
            }
        })
    return jsonify({'user': None})
