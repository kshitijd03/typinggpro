from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
import os
import logging
from pathlib import Path
from pydantic import BaseModel
from typing import List, Optional
import jwt
from datetime import datetime, timedelta, timezone
import bcrypt
import openpyxl
import random
import json
import razorpay
import hmac
import hashlib

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# JWT Configuration
SECRET_KEY = os.environ.get('JWT_SECRET_KEY', 'your-secret-key-change-in-production')
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 480

# Razorpay Configuration
RAZORPAY_KEY_ID = os.environ.get('RAZORPAY_KEY_ID', 'rzp_test_placeholder')
RAZORPAY_KEY_SECRET = os.environ.get('RAZORPAY_KEY_SECRET', 'placeholder_secret')
razorpay_client = razorpay.Client(auth=(RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET))

# Excel file path
EXCEL_FILE_PATH = ROOT_DIR.parent / "Login_Details.xlsx"
TRIAL_FILE_PATH = ROOT_DIR / "user_trials.json"
CUSTOM_CONTENT_FILE_PATH = ROOT_DIR / "custom_practice_content.json"
LOGIN_LOGS_FILE_PATH = ROOT_DIR / "login_logs.json"
ADMIN_SETTINGS_FILE_PATH = ROOT_DIR / "admin_settings.json"

# Security
security = HTTPBearer()

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Models
class LoginRequest(BaseModel):
    login_id: str
    password: str

class LoginResponse(BaseModel):
    token: str
    user_name: str
    is_admin: bool
    trial_status: Optional[dict] = None

class UserResponse(BaseModel):
    login_id: str
    user_name: str

class AddUserRequest(BaseModel):
    login_id: str
    password: str
    user_name: str
    institute_tagline: Optional[str] = None
    contact_number: Optional[str] = None

class ResetPasswordRequest(BaseModel):
    new_password: str

class TestResult(BaseModel):
    wpm: float
    accuracy: float
    correct_words: int
    wrong_words: int

class PaymentOrderRequest(BaseModel):
    amount: int  # in paise (100 paise = 1 rupee)

class PaymentVerificationRequest(BaseModel):
    razorpay_order_id: str
    razorpay_payment_id: str
    razorpay_signature: str

class TrialManagementRequest(BaseModel):
    login_id: str
    action: str  # reset_trial, mark_paid, extend_trial
    extend_days: Optional[int] = None

class PracticeContentUpdateRequest(BaseModel):
    language: str  # english or hindi
    test_id: str  # home-row, sentence-spacing, etc.
    content: Optional[str] = None  # null to reset to default

class BonusButtonSettings(BaseModel):
    enabled: bool
    text: str
    url: str

class ActivityHeartbeat(BaseModel):
    pass  # Empty model, just needs authentication

# Helper Functions
def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return bcrypt.checkpw(plain_password.encode('utf-8'), hashed_password.encode('utf-8'))

def create_access_token(data: dict) -> str:
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

def verify_token(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        token = credentials.credentials
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        return payload
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Token has expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")

def verify_admin(payload: dict = Depends(verify_token)):
    if not payload.get("is_admin"):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Admin access required")
    return payload

def read_users_from_excel():
    try:
        workbook = openpyxl.load_workbook(EXCEL_FILE_PATH)
        sheet = workbook.active
        users = []
        for row in sheet.iter_rows(min_row=2, values_only=True):
            if row[0]:
                users.append({
                    'login_id': str(row[0]),
                    'password': str(row[1]),
                    'user_name': str(row[2])
                })
        workbook.close()
        return users
    except Exception as e:
        logging.error(f"Error reading Excel file: {e}")
        return []

def write_users_to_excel(users: List[dict]):
    try:
        workbook = openpyxl.load_workbook(EXCEL_FILE_PATH)
        sheet = workbook.active
        
        for row in sheet.iter_rows(min_row=2):
            for cell in row:
                cell.value = None
        
        for idx, user in enumerate(users, start=2):
            sheet.cell(row=idx, column=1, value=user['login_id'])
            sheet.cell(row=idx, column=2, value=user['password'])
            sheet.cell(row=idx, column=3, value=user['user_name'])
        
        workbook.save(EXCEL_FILE_PATH)
        workbook.close()
        return True
    except Exception as e:
        logging.error(f"Error writing to Excel file: {e}")
        return False

def read_trial_data():
    try:
        if TRIAL_FILE_PATH.exists():
            with open(TRIAL_FILE_PATH, 'r') as f:
                return json.load(f)
        return {"users": {}}
    except Exception as e:
        logging.error(f"Error reading trial data: {e}")
        return {"users": {}}

def write_trial_data(data):
    try:
        with open(TRIAL_FILE_PATH, 'w') as f:
            json.dump(data, f, indent=2, default=str)
        return True
    except Exception as e:
        logging.error(f"Error writing trial data: {e}")
        return False

def read_custom_content():
    try:
        if CUSTOM_CONTENT_FILE_PATH.exists():
            with open(CUSTOM_CONTENT_FILE_PATH, 'r', encoding='utf-8') as f:
                return json.load(f)
        return {"english": {}, "hindi": {}}
    except Exception as e:
        logging.error(f"Error reading custom content: {e}")
        return {"english": {}, "hindi": {}}

def write_custom_content(data):
    try:
        with open(CUSTOM_CONTENT_FILE_PATH, 'w', encoding='utf-8') as f:
            json.dump(data, f, indent=2, ensure_ascii=False)
        return True
    except Exception as e:
        logging.error(f"Error writing custom content: {e}")
        return False

def read_login_logs():
    try:
        if LOGIN_LOGS_FILE_PATH.exists():
            with open(LOGIN_LOGS_FILE_PATH, 'r') as f:
                return json.load(f)
        return {"logs": []}
    except Exception as e:
        logging.error(f"Error reading login logs: {e}")
        return {"logs": []}

def write_login_logs(data):
    try:
        with open(LOGIN_LOGS_FILE_PATH, 'w') as f:
            json.dump(data, f, indent=2, default=str)
        return True
    except Exception as e:
        logging.error(f"Error writing login logs: {e}")
        return False

def read_admin_settings():
    try:
        if ADMIN_SETTINGS_FILE_PATH.exists():
            with open(ADMIN_SETTINGS_FILE_PATH, 'r') as f:
                return json.load(f)
        return {
            "bonus_button": {
                "enabled": True,
                "text": "🎁 Click Here for Bonus",
                "url": "https://www.google.com"
            }
        }
    except Exception as e:
        logging.error(f"Error reading admin settings: {e}")
        return {"bonus_button": {"enabled": True, "text": "🎁 Click Here for Bonus", "url": "https://www.google.com"}}

def write_admin_settings(data):
    try:
        with open(ADMIN_SETTINGS_FILE_PATH, 'w') as f:
            json.dump(data, f, indent=2)
        return True
    except Exception as e:
        logging.error(f"Error writing admin settings: {e}")
        return False

def create_login_log(login_id: str, user_name: str):
    """Create a new login log entry"""
    logs_data = read_login_logs()
    log_entry = {
        "id": str(len(logs_data["logs"]) + 1),
        "login_id": login_id,
        "user_name": user_name,
        "login_time": datetime.now(timezone.utc).isoformat(),
        "logout_time": None,
        "last_activity": datetime.now(timezone.utc).isoformat(),
        "duration": None,
        "status": "active"
    }
    logs_data["logs"].append(log_entry)
    write_login_logs(logs_data)
    return log_entry["id"]

def update_activity(login_id: str):
    """Update last activity timestamp for a user"""
    logs_data = read_login_logs()
    for log in reversed(logs_data["logs"]):
        if log["login_id"] == login_id and log["status"] == "active":
            log["last_activity"] = datetime.now(timezone.utc).isoformat()
            write_login_logs(logs_data)
            return True
    return False

def close_login_session(login_id: str, is_logout: bool = True):
    """Close a login session and calculate duration"""
    logs_data = read_login_logs()
    for log in reversed(logs_data["logs"]):
        if log["login_id"] == login_id and log["status"] == "active":
            login_time = datetime.fromisoformat(log["login_time"])
            
            if is_logout:
                end_time = datetime.now(timezone.utc)
            else:
                # Use last activity time if browser closed without logout
                end_time = datetime.fromisoformat(log["last_activity"])
            
            duration_seconds = (end_time - login_time).total_seconds()
            hours = int(duration_seconds // 3600)
            minutes = int((duration_seconds % 3600) // 60)
            seconds = int(duration_seconds % 60)
            
            log["logout_time"] = end_time.isoformat()
            log["duration"] = f"{hours:02d}:{minutes:02d}:{seconds:02d}"
            log["status"] = "completed"
            
            write_login_logs(logs_data)
            return True
    return False

def initialize_trial(login_id: str):
    trial_data = read_trial_data()
    
    if login_id not in trial_data["users"]:
        now = datetime.now(timezone.utc)
        trial_end = now + timedelta(days=7)
        
        trial_data["users"][login_id] = {
            "trialStartDate": now.isoformat(),
            "trialEndDate": trial_end.isoformat(),
            "isPaid": False,
            "paymentDate": None,
            "instituteTagline": None,
            "contactNumber": None
        }
        write_trial_data(trial_data)
    
    return trial_data["users"][login_id]

def get_trial_status(login_id: str):
    trial_data = read_trial_data()
    
    if login_id not in trial_data["users"]:
        return initialize_trial(login_id)
    
    user_trial = trial_data["users"][login_id]
    
    if user_trial["isPaid"]:
        return {
            "status": "paid",
            "isPaid": True,
            "message": "Full access granted"
        }
    
    trial_end = datetime.fromisoformat(user_trial["trialEndDate"])
    now = datetime.now(timezone.utc)
    days_remaining = (trial_end - now).days
    
    if days_remaining < 0:
        return {
            "status": "expired",
            "isPaid": False,
            "daysRemaining": 0,
            "message": "Trial expired. Please complete payment."
        }
    
    return {
        "status": "active",
        "isPaid": False,
        "daysRemaining": days_remaining + 1,
        "trialEndDate": user_trial["trialEndDate"],
        "message": f"Trial ends in {days_remaining + 1} days"
    }

# Word list for typing test
WORD_LIST = [
    "the", "be", "to", "of", "and", "a", "in", "that", "have", "I",
    "it", "for", "not", "on", "with", "he", "as", "you", "do", "at",
    "this", "but", "his", "by", "from", "they", "we", "say", "her", "she",
    "or", "an", "will", "my", "one", "all", "would", "there", "their", "what",
    "so", "up", "out", "if", "about", "who", "get", "which", "go", "me",
    "when", "make", "can", "like", "time", "no", "just", "him", "know", "take",
    "people", "into", "year", "your", "good", "some", "could", "them", "see", "other",
    "than", "then", "now", "look", "only", "come", "its", "over", "think", "also",
    "back", "after", "use", "two", "how", "our", "work", "first", "well", "way",
    "even", "new", "want", "because", "any", "these", "give", "day", "most", "us",
    "is", "was", "are", "been", "has", "had", "were", "said", "did", "having",
    "may", "should", "am", "being", "such", "through", "where", "much", "before", "right",
    "too", "means", "old", "any", "same", "tell", "does", "set", "three", "must",
    "air", "well", "large", "even", "such", "because", "turn", "here", "why", "ask",
    "went", "men", "read", "need", "land", "different", "home", "move", "try", "kind",
    "hand", "picture", "again", "change", "off", "play", "spell", "air", "away", "animal",
    "house", "point", "page", "letter", "mother", "answer", "found", "study", "still", "learn",
    "should", "world", "high", "every", "near", "add", "food", "between", "own", "below",
    "country", "plant", "last", "school", "father", "keep", "tree", "never", "start", "city",
    "earth", "eye", "light", "thought", "head", "under", "story", "saw", "left", "don't"
]

# Authentication Routes
@api_router.post("/auth/login", response_model=LoginResponse)
async def login(request: LoginRequest):
    # Check admin credentials
    if request.login_id == "admink" and request.password == "kadmin":
        token = create_access_token({"login_id": "admink", "user_name": "Admin", "is_admin": True})
        # Create login log for admin
        create_login_log("admink", "Admin")
        return LoginResponse(token=token, user_name="Admin", is_admin=True, trial_status=None)
    
    # Check regular users
    users = read_users_from_excel()
    for user in users:
        if user['login_id'] == request.login_id:
            if user['password'].startswith('$2b$'):
                if verify_password(request.password, user['password']):
                    trial_status = initialize_trial(user['login_id'])
                    token = create_access_token({
                        "login_id": user['login_id'],
                        "user_name": user['user_name'],
                        "is_admin": False
                    })
                    # Create login log
                    create_login_log(user['login_id'], user['user_name'])
                    return LoginResponse(
                        token=token, 
                        user_name=user['user_name'], 
                        is_admin=False,
                        trial_status=get_trial_status(user['login_id'])
                    )
            else:
                if request.password == user['password']:
                    trial_status = initialize_trial(user['login_id'])
                    token = create_access_token({
                        "login_id": user['login_id'],
                        "user_name": user['user_name'],
                        "is_admin": False
                    })
                    # Create login log
                    create_login_log(user['login_id'], user['user_name'])
                    return LoginResponse(
                        token=token, 
                        user_name=user['user_name'], 
                        is_admin=False,
                        trial_status=get_trial_status(user['login_id'])
                    )
    
    raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")

@api_router.get("/auth/verify")
async def verify(payload: dict = Depends(verify_token)):
    return {"valid": True, "user_name": payload.get("user_name"), "is_admin": payload.get("is_admin", False)}

@api_router.get("/auth/trial-status")
async def get_user_trial_status(payload: dict = Depends(verify_token)):
    login_id = payload.get("login_id")
    if payload.get("is_admin"):
        return {"status": "admin", "isPaid": True, "message": "Admin access"}
    
    trial_status = get_trial_status(login_id)
    trial_data = read_trial_data()
    user_data = trial_data["users"].get(login_id, {})
    
    return {
        **trial_status,
        "instituteTagline": user_data.get("instituteTagline"),
        "contactNumber": user_data.get("contactNumber")
    }

@api_router.post("/auth/logout")
async def logout(payload: dict = Depends(verify_token)):
    """Log out user and record session duration"""
    login_id = payload.get("login_id")
    close_login_session(login_id, is_logout=True)
    return {"success": True, "message": "Logged out successfully"}

@api_router.post("/auth/heartbeat")
async def heartbeat(payload: dict = Depends(verify_token)):
    """Update user's last activity timestamp"""
    login_id = payload.get("login_id")
    update_activity(login_id)
    return {"success": True}

# Login Logs Routes (Admin only)
@api_router.get("/admin/login-logs")
async def get_login_logs(
    search: Optional[str] = None,
    date_from: Optional[str] = None,
    date_to: Optional[str] = None,
    page: int = 1,
    page_size: int = 20,
    payload: dict = Depends(verify_admin)
):
    """Get login logs with filtering and pagination"""
    logs_data = read_login_logs()
    logs = logs_data.get("logs", [])
    
    # Filter by search (login_id or user_name)
    if search:
        search_lower = search.lower()
        logs = [l for l in logs if search_lower in l.get("login_id", "").lower() or search_lower in l.get("user_name", "").lower()]
    
    # Filter by date range
    if date_from:
        date_from_dt = datetime.fromisoformat(date_from.replace('Z', '+00:00'))
        logs = [l for l in logs if datetime.fromisoformat(l["login_time"]) >= date_from_dt]
    
    if date_to:
        date_to_dt = datetime.fromisoformat(date_to.replace('Z', '+00:00'))
        logs = [l for l in logs if datetime.fromisoformat(l["login_time"]) <= date_to_dt]
    
    # Sort by login_time descending (latest first)
    logs = sorted(logs, key=lambda x: x.get("login_time", ""), reverse=True)
    
    # Pagination
    total = len(logs)
    start = (page - 1) * page_size
    end = start + page_size
    paginated_logs = logs[start:end]
    
    return {
        "logs": paginated_logs,
        "total": total,
        "page": page,
        "page_size": page_size,
        "total_pages": (total + page_size - 1) // page_size
    }

@api_router.get("/admin/login-logs/export")
async def export_login_logs(payload: dict = Depends(verify_admin)):
    """Export all login logs as CSV data"""
    logs_data = read_login_logs()
    logs = sorted(logs_data.get("logs", []), key=lambda x: x.get("login_time", ""), reverse=True)
    
    # Create CSV content
    csv_lines = ["Login ID,User Name,Login Time,Logout Time,Duration,Status"]
    for log in logs:
        csv_lines.append(f"{log.get('login_id', '')},{log.get('user_name', '')},{log.get('login_time', '')},{log.get('logout_time', '')},{log.get('duration', '')},{log.get('status', '')}")
    
    return {"csv_content": "\n".join(csv_lines)}

# Bonus Button Settings Routes
@api_router.get("/settings/bonus-button")
async def get_bonus_button_settings(payload: dict = Depends(verify_token)):
    """Get bonus button settings (available to all authenticated users)"""
    settings = read_admin_settings()
    return settings.get("bonus_button", {"enabled": False, "text": "", "url": ""})

@api_router.put("/admin/settings/bonus-button")
async def update_bonus_button_settings(settings: BonusButtonSettings, payload: dict = Depends(verify_admin)):
    """Update bonus button settings (admin only)"""
    admin_settings = read_admin_settings()
    admin_settings["bonus_button"] = {
        "enabled": settings.enabled,
        "text": settings.text,
        "url": settings.url
    }
    if write_admin_settings(admin_settings):
        return {"success": True, "message": "Bonus button settings updated"}
    else:
        raise HTTPException(status_code=500, detail="Failed to update settings")

# Payment Routes
@api_router.post("/payment/create-order")
async def create_payment_order(request: PaymentOrderRequest, payload: dict = Depends(verify_token)):
    try:
        order_data = {
            "amount": request.amount,
            "currency": "INR",
            "payment_capture": 1
        }
        order = razorpay_client.order.create(data=order_data)
        return {
            "order_id": order['id'],
            "amount": order['amount'],
            "currency": order['currency'],
            "key_id": RAZORPAY_KEY_ID
        }
    except Exception as e:
        logging.error(f"Error creating payment order: {e}")
        raise HTTPException(status_code=500, detail="Failed to create payment order")

@api_router.post("/payment/verify")
async def verify_payment(request: PaymentVerificationRequest, payload: dict = Depends(verify_token)):
    try:
        # Verify signature
        generated_signature = hmac.new(
            RAZORPAY_KEY_SECRET.encode(),
            f"{request.razorpay_order_id}|{request.razorpay_payment_id}".encode(),
            hashlib.sha256
        ).hexdigest()
        
        if generated_signature != request.razorpay_signature:
            raise HTTPException(status_code=400, detail="Invalid payment signature")
        
        # Mark user as paid
        login_id = payload.get("login_id")
        trial_data = read_trial_data()
        
        if login_id in trial_data["users"]:
            trial_data["users"][login_id]["isPaid"] = True
            trial_data["users"][login_id]["paymentDate"] = datetime.now(timezone.utc).isoformat()
            write_trial_data(trial_data)
        
        return {
            "success": True,
            "message": "Payment verified successfully",
            "status": "paid"
        }
    except HTTPException:
        raise
    except Exception as e:
        logging.error(f"Error verifying payment: {e}")
        raise HTTPException(status_code=500, detail="Payment verification failed")

# Typing Test Routes
@api_router.get("/words")
async def get_words(payload: dict = Depends(verify_token)):
    words = random.sample(WORD_LIST, min(200, len(WORD_LIST)))
    return {"words": words}

@api_router.post("/test/submit")
async def submit_test(result: TestResult, payload: dict = Depends(verify_token)):
    return {"success": True, "message": "Test result recorded"}

# Admin Routes
@api_router.get("/admin/users", response_model=List[UserResponse])
async def get_users(payload: dict = Depends(verify_admin)):
    users = read_users_from_excel()
    return [UserResponse(login_id=u['login_id'], user_name=u['user_name']) for u in users]

@api_router.get("/admin/trial-management")
async def get_all_trials(payload: dict = Depends(verify_admin)):
    trial_data = read_trial_data()
    users = read_users_from_excel()
    
    result = []
    for user in users:
        login_id = user['login_id']
        trial_info = trial_data["users"].get(login_id, {})
        trial_status = get_trial_status(login_id)
        
        result.append({
            "login_id": login_id,
            "user_name": user['user_name'],
            "trialStartDate": trial_info.get("trialStartDate"),
            "trialEndDate": trial_info.get("trialEndDate"),
            "isPaid": trial_info.get("isPaid", False),
            "paymentDate": trial_info.get("paymentDate"),
            "status": trial_status["status"],
            "daysRemaining": trial_status.get("daysRemaining", 0),
            "instituteTagline": trial_info.get("instituteTagline"),
            "contactNumber": trial_info.get("contactNumber")
        })
    
    return result

@api_router.post("/admin/trial-management")
async def manage_trial(request: TrialManagementRequest, payload: dict = Depends(verify_admin)):
    trial_data = read_trial_data()
    login_id = request.login_id
    
    if login_id not in trial_data["users"]:
        trial_data["users"][login_id] = initialize_trial(login_id)
    
    user_trial = trial_data["users"][login_id]
    
    if request.action == "reset_trial":
        now = datetime.now(timezone.utc)
        trial_end = now + timedelta(days=7)
        user_trial["trialStartDate"] = now.isoformat()
        user_trial["trialEndDate"] = trial_end.isoformat()
        user_trial["isPaid"] = False
        message = "Trial reset to 7 days"
    
    elif request.action == "mark_paid":
        user_trial["isPaid"] = True
        user_trial["paymentDate"] = datetime.now(timezone.utc).isoformat()
        message = "User marked as paid"
    
    elif request.action == "extend_trial":
        days = request.extend_days or 7
        current_end = datetime.fromisoformat(user_trial["trialEndDate"])
        new_end = current_end + timedelta(days=days)
        user_trial["trialEndDate"] = new_end.isoformat()
        message = f"Trial extended by {days} days"
    
    else:
        raise HTTPException(status_code=400, detail="Invalid action")
    
    write_trial_data(trial_data)
    return {"success": True, "message": message}

@api_router.post("/admin/users")
async def add_user(user: AddUserRequest, payload: dict = Depends(verify_admin)):
    users = read_users_from_excel()
    
    if any(u['login_id'] == user.login_id for u in users):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="User already exists")
    
    hashed_password = hash_password(user.password)
    users.append({
        'login_id': user.login_id,
        'password': hashed_password,
        'user_name': user.user_name
    })
    
    # Initialize trial data with institute info
    trial_data = read_trial_data()
    now = datetime.now(timezone.utc)
    trial_end = now + timedelta(days=7)
    
    trial_data["users"][user.login_id] = {
        "trialStartDate": now.isoformat(),
        "trialEndDate": trial_end.isoformat(),
        "isPaid": False,
        "paymentDate": None,
        "instituteTagline": user.institute_tagline,
        "contactNumber": user.contact_number
    }
    
    if write_users_to_excel(users) and write_trial_data(trial_data):
        return {"success": True, "message": "User added successfully with 7-day trial"}
    else:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Failed to add user")

@api_router.put("/admin/users/{login_id}/reset-password")
async def reset_password(login_id: str, request: ResetPasswordRequest, payload: dict = Depends(verify_admin)):
    users = read_users_from_excel()
    
    user_found = False
    for user in users:
        if user['login_id'] == login_id:
            user['password'] = hash_password(request.new_password)
            user_found = True
            break
    
    if not user_found:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
    
    if write_users_to_excel(users):
        return {"success": True, "message": "Password reset successfully"}
    else:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Failed to reset password")

@api_router.delete("/admin/users/{login_id}")
async def delete_user(login_id: str, payload: dict = Depends(verify_admin)):
    users = read_users_from_excel()
    
    initial_count = len(users)
    users = [u for u in users if u['login_id'] != login_id]
    
    if len(users) == initial_count:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
    
    if write_users_to_excel(users):
        return {"success": True, "message": "User deleted successfully"}
    else:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="Failed to delete user")

# Practice Content Management Routes
@api_router.get("/admin/practice-content")
async def get_practice_content(payload: dict = Depends(verify_admin)):
    """Get all custom practice content"""
    custom_content = read_custom_content()
    return {
        "english": custom_content.get("english", {}),
        "hindi": custom_content.get("hindi", {})
    }

@api_router.put("/admin/practice-content")
async def update_practice_content(request: PracticeContentUpdateRequest, payload: dict = Depends(verify_admin)):
    """Update practice content for a specific test and language"""
    valid_languages = ["english", "hindi"]
    valid_tests = ["home-row", "sentence-spacing", "vertical-reach", "top-row", "bottom-row"]
    
    if request.language not in valid_languages:
        raise HTTPException(status_code=400, detail=f"Invalid language. Must be one of: {valid_languages}")
    
    if request.test_id not in valid_tests:
        raise HTTPException(status_code=400, detail=f"Invalid test ID. Must be one of: {valid_tests}")
    
    custom_content = read_custom_content()
    
    if request.language not in custom_content:
        custom_content[request.language] = {}
    
    # Set content (None resets to default)
    custom_content[request.language][request.test_id] = request.content
    
    if write_custom_content(custom_content):
        action = "reset to default" if request.content is None else "updated"
        return {"success": True, "message": f"Content for {request.test_id} ({request.language}) {action}"}
    else:
        raise HTTPException(status_code=500, detail="Failed to update content")

@api_router.post("/admin/practice-content/reset-all")
async def reset_all_practice_content(payload: dict = Depends(verify_admin)):
    """Reset all practice content to defaults"""
    default_content = {
        "english": {
            "home-row": None,
            "sentence-spacing": None,
            "vertical-reach": None,
            "top-row": None,
            "bottom-row": None
        },
        "hindi": {
            "home-row": None,
            "sentence-spacing": None,
            "vertical-reach": None,
            "top-row": None,
            "bottom-row": None
        }
    }
    
    if write_custom_content(default_content):
        return {"success": True, "message": "All content reset to defaults"}
    else:
        raise HTTPException(status_code=500, detail="Failed to reset content")

# Public API to get practice content (for users)
@api_router.get("/practice-content/{language}/{test_id}")
async def get_user_practice_content(language: str, test_id: str, payload: dict = Depends(verify_token)):
    """Get practice content for a specific test (returns custom if available, otherwise null for default)"""
    valid_languages = ["english", "hindi"]
    valid_tests = ["home-row", "sentence-spacing", "vertical-reach", "top-row", "bottom-row"]
    
    if language not in valid_languages:
        raise HTTPException(status_code=400, detail="Invalid language")
    
    if test_id not in valid_tests:
        raise HTTPException(status_code=400, detail="Invalid test ID")
    
    custom_content = read_custom_content()
    content = custom_content.get(language, {}).get(test_id)
    
    return {"content": content, "is_custom": content is not None}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)
