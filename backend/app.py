# app.py - Minimal Flask backend for the Exam Project
# Comments explain what each section does. Read them before editing.
from flask import Flask, request, jsonify
from flask_sqlalchemy import SQLAlchemy
from flask_jwt_extended import JWTManager, create_access_token, jwt_required
from flask_cors import CORS
from passlib.hash import bcrypt
import random
import os
from datetime import timedelta
from dotenv import load_dotenv

# Load .env if present. For local dev sensible defaults are provided.
load_dotenv()

app = Flask(__name__)
# SQLite used for fast local setup (no DB server required)
app.config['SQLALCHEMY_DATABASE_URI'] = os.getenv('DATABASE_URI', 'sqlite:///exam.db')
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
# JWT secret — override with env var in production
app.config['JWT_SECRET_KEY'] = os.getenv('JWT_SECRET', 'dev-secret')
# Token lifetime in minutes
app.config['JWT_ACCESS_TOKEN_EXPIRES'] = timedelta(minutes=int(os.getenv('ACCESS_TOKEN_EXPIRE_MINUTES', '30')))

db = SQLAlchemy(app)
jwt = JWTManager(app)
CORS(app)  # allow calls from frontend at localhost

# -----------------------
# Database models
# -----------------------
class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120))
    email = db.Column(db.String(120), unique=True, index=True, nullable=False)
    password = db.Column(db.String(200), nullable=False)

class Question(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    question = db.Column(db.String(500), nullable=False)
    option_a = db.Column(db.String(200))
    option_b = db.Column(db.String(200))
    option_c = db.Column(db.String(200))
    option_d = db.Column(db.String(200))
    # store correct as one of 'A','B','C','D'
    correct_option = db.Column(db.String(1), nullable=False)

# -----------------------
# Create DB and seed questions if empty
# -----------------------
with app.app_context():
    db.create_all()
    if not Question.query.first():
        sample_qs = [
            ("2+2 = ?", "3", "4", "5", "6", "B"),
            ("Capital of France?", "Berlin", "London", "Paris", "Rome", "C"),
            ("5 * 3 = ?", "8", "15", "20", "25", "B"),
            ("Sun rises from the ___?", "West", "East", "North", "South", "B"),
            ("Water freezes at ___°C", "0", "50", "100", "10", "A")
        ]
        for q in sample_qs:
            db.session.add(Question(question=q[0], option_a=q[1], option_b=q[2], option_c=q[3], option_d=q[4], correct_option=q[5]))
        db.session.commit()
        print("Seeded sample questions.")

# -----------------------
# Auth routes
# -----------------------
@app.route('/auth/register', methods=['POST'])
def register():
    data = request.get_json() or {}
    # Basic validation - ensure required fields present
    if not data.get('email') or not data.get('password'):
        return jsonify({"msg": "Email and password required"}), 400
    if User.query.filter_by(email=data['email']).first():
        return jsonify({"msg": "Email already registered"}), 400
    hashed = bcrypt.hash(data['password'])
    user = User(name=data.get('name'), email=data['email'], password=hashed)
    db.session.add(user)
    db.session.commit()
    return jsonify({"msg": "User registered"}), 201

@app.route('/auth/login', methods=['POST'])
def login():
    data = request.get_json() or {}
    if not data.get('email') or not data.get('password'):
        return jsonify({"msg": "Email and password required"}), 400
    user = User.query.filter_by(email=data['email']).first()
    if not user or not bcrypt.verify(data['password'], user.password):
        return jsonify({"msg": "Invalid credentials"}), 401
    token = create_access_token(identity=user.email)
    # Return token only — frontend stores it to authorize subsequent requests
    return jsonify(access_token=token)

# -----------------------
# Protected exam routes
# -----------------------
@app.route('/exam/questions', methods=['GET'])
@jwt_required()
def get_questions():
    # Query param 'limit' controls how many questions to return (default 5)
    limit = int(request.args.get('limit', 5))
    qs = Question.query.all()
    # Shuffle and pick 'limit' entries
    selected = random.sample(qs, min(limit, len(qs)))
    payload = []
    for q in selected:
        payload.append({
            "id": q.id,
            "question": q.question,
            "options": [q.option_a, q.option_b, q.option_c, q.option_d]
            # Note: correct_option is intentionally NOT returned
        })
    return jsonify(payload)

@app.route('/exam/submit', methods=['POST'])
@jwt_required()
def submit():
    """
    Expects body: { "answers": { "<question_id>": <selected_index>, ... } }
    selected_index is 0..3 mapping to options A..D
    """
    data = request.get_json() or {}
    answers = data.get('answers', {})
    score = 0
    total = 0
    mapping = {0: 'A', 1: 'B', 2: 'C', 3: 'D'}
    for qid_str, sel_idx in answers.items():
        try:
            qid = int(qid_str)
        except Exception:
            continue
        q = Question.query.get(qid)
        if not q:
            continue
        total += 1
        if mapping.get(int(sel_idx)) == q.correct_option.upper():
            score += 1
    # Return score and total; frontend can display breakdown if desired
    return jsonify({"score": score, "total": total}), 200

# Health check root
@app.route('/', methods=['GET'])
def root():
    return jsonify({"msg": "Exam backend running"}), 200

if __name__ == '__main__':
    app.run(debug=True, port=int(os.getenv('PORT', 5000)))
