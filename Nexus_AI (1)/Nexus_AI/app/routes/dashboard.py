from flask import Blueprint, render_template, jsonify
from app import db
from app.models.chat import ChatSession, ChatMessage
from sqlalchemy import func

dashboard_bp = Blueprint('dashboard', __name__)


@dashboard_bp.route('/')
def dashboard_page():
    return render_template('dashboard.html')


@dashboard_bp.route('/api/stats')
def get_stats():
    try:
        total_sessions = ChatSession.query.count()
        total_messages = ChatMessage.query.count()
        user_messages = ChatMessage.query.filter_by(role='user').count()
        ai_messages = ChatMessage.query.filter_by(role='assistant').count()

        recent_sessions = ChatSession.query.order_by(
            ChatSession.created_at.desc()
        ).limit(5).all()

        return jsonify({
            'success': True,
            'stats': {
                'total_sessions': total_sessions,
                'total_messages': total_messages,
                'user_messages': user_messages,
                'ai_messages': ai_messages,
                'recent_sessions': [s.to_dict() for s in recent_sessions]
            }
        })
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500
