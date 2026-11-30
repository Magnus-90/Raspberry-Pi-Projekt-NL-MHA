import os
import hmac
import time
import secrets
from functools import wraps
from werkzeug.security import check_password_hash
import db_methods
from flask import jsonify, request

ADMIN_PASSWORD = os.environ.get("ADMIN_PASSWORD", "")
TOKEN_MAX_AGE = 3600

MAX_ATTEMPTS = 5
LOCK_SECONDS = 60

_failed = {}
_tokens = {}

def login(password):
    if not isinstance(password, str) or not password_ok(password):
        return None
    token = secrets.token_urlsafe(32)
    _tokens[token] = time.time() + TOKEN_MAX_AGE
    return token

def is_locked(ip):
    return _failed.get(ip, (0, 0))[1] > time.time()

def register_failure(ip):
    count = _failed.get(ip, (0, 0))[0] + 1
    if count >= MAX_ATTEMPTS:
        _failed[ip] = (0, time.time() + LOCK_SECONDS)
    else:
        _failed[ip] = (count, 0)

def register_success(ip):
    _failed.pop(ip, None)

def require_admin(f):
    @wraps(f)
    def wrapper(*args, **kwargs):
        token = request.headers.get("Authorization", "").removeprefix("Bearer ")
        if _tokens.get(token, 0) < time.time():
            return jsonify({"error": "Nicht autorisiert"}), 401
        return f(*args, **kwargs)
    return wrapper

def password_ok(password):
    try:
        stored = db_methods.get_password_hash()
    except Exception:
        stored = None
    if stored:
        return check_password_hash(stored, password)
    return bool(ADMIN_PASSWORD) and hmac.compare_digest(
        password.encode(), ADMIN_PASSWORD.encode()
    )