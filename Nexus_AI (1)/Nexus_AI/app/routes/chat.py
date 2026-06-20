from flask import Blueprint, render_template, request, jsonify
from app import db
from app.models.chat import ChatSession, ChatMessage
from app.services.gemini_service import get_gemini_response

chat_bp = Blueprint('chat', __name__)


@chat_bp.route('/')
def chat_page():
    sessions = ChatSession.query.order_by(ChatSession.created_at.desc()).limit(20).all()
    return render_template('chat.html', sessions=sessions)


@chat_bp.route('/api/send', methods=['POST'])
def send_message():
    try:
        data = request.get_json()

        if not data:
            return jsonify({'success': False, 'error': 'Invalid request data.'}), 400

        user_message = data.get('message', '').strip()
        session_id = data.get('session_id')

        if not user_message:
            return jsonify({'success': False, 'error': 'Message cannot be empty.'}), 400

        # Get or create session
        if session_id:
            session = ChatSession.query.get(session_id)
            if not session:
                session = ChatSession(title=user_message[:50])
                db.session.add(session)
                db.session.flush()
        else:
            session = ChatSession(title=user_message[:50])
            db.session.add(session)
            db.session.flush()

        # Get conversation history
        history = [msg.to_dict() for msg in session.messages[-10:]]

        # Save user message
        user_msg = ChatMessage(
            session_id=session.id,
            role='user',
            content=user_message
        )
        db.session.add(user_msg)

        # Get AI response
        ai_result = get_gemini_response(user_message, history)

        if not ai_result['success']:
            db.session.rollback()
            return jsonify({'success': False, 'error': ai_result['error']}), 500

        # Save AI response
        ai_msg = ChatMessage(
            session_id=session.id,
            role='assistant',
            content=ai_result['response']
        )
        db.session.add(ai_msg)
        db.session.commit()

        return jsonify({
            'success': True,
            'response': ai_result['response'],
            'session_id': session.id,
            'session_title': session.title
        })

    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'error': f'Server error: {str(e)[:100]}'}), 500


@chat_bp.route('/api/sessions', methods=['GET'])
def get_sessions():
    try:
        sessions = ChatSession.query.order_by(ChatSession.created_at.desc()).limit(30).all()
        return jsonify({'success': True, 'sessions': [s.to_dict() for s in sessions]})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@chat_bp.route('/api/session/<int:session_id>', methods=['GET'])
def get_session_messages(session_id):
    try:
        session = ChatSession.query.get_or_404(session_id)
        messages = [msg.to_dict() for msg in session.messages]
        return jsonify({'success': True, 'messages': messages, 'session': session.to_dict()})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@chat_bp.route('/api/session/<int:session_id>', methods=['DELETE'])
def delete_session(session_id):
    try:
        session = ChatSession.query.get_or_404(session_id)
        db.session.delete(session)
        db.session.commit()
        return jsonify({'success': True, 'message': 'Session deleted.'})
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'error': str(e)}), 500


@chat_bp.route('/api/new-session', methods=['POST'])
def new_session():
    try:
        session = ChatSession(title='New Chat')
        db.session.add(session)
        db.session.commit()
        return jsonify({'success': True, 'session_id': session.id})
    except Exception as e:
        db.session.rollback()
        return jsonify({'success': False, 'error': str(e)}), 500
