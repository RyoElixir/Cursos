from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from sqlalchemy import create_engine, Column, Integer, String, ForeignKey, Boolean
from sqlalchemy.orm import sessionmaker, Session, declarative_base, relationship
from passlib.context import CryptContext
from jose import JWTError, jwt
from datetime import datetime, timedelta
from typing import List, Optional
from pydantic import BaseModel

# --- Database Setup ---
SQLALCHEMY_DATABASE_URL = "sqlite:///./sql_app.db"
engine = create_engine(SQLALCHEMY_DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

# --- Models ---
class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    is_admin = Column(Boolean, default=False)
    enrollments = relationship("Enrollment", back_populates="user")

class Course(Base):
    __tablename__ = "courses"
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String)
    description = Column(String)
    price = Column(Integer)
    image_url = Column(String, nullable=True)
    
    lessons = relationship("Lesson", back_populates="course")
    questions = relationship("Question", back_populates="course")

class Lesson(Base):
    __tablename__ = "lessons"
    id = Column(Integer, primary_key=True, index=True)
    course_id = Column(Integer, ForeignKey("courses.id"))
    title = Column(String)
    description = Column(String)
    video_url = Column(String)
    
    course = relationship("Course", back_populates="lessons")

class Question(Base):
    __tablename__ = "questions"
    id = Column(Integer, primary_key=True, index=True)
    course_id = Column(Integer, ForeignKey("courses.id"))
    text = Column(String)
    
    course = relationship("Course", back_populates="questions")
    options = relationship("Option", back_populates="question")

class Option(Base):
    __tablename__ = "options"
    id = Column(Integer, primary_key=True, index=True)
    question_id = Column(Integer, ForeignKey("questions.id"))
    text = Column(String)
    is_correct = Column(Boolean, default=False)
    
    question = relationship("Question", back_populates="options")

class Enrollment(Base):
    __tablename__ = "enrollments"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    course_id = Column(Integer, ForeignKey("courses.id"))
    
    user = relationship("User", back_populates="enrollments")
    course = relationship("Course")

Base.metadata.create_all(bind=engine)

# --- Schemas ---
class UserCreate(BaseModel):
    email: str
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str

class CourseCreate(BaseModel):
    title: str
    description: str
    price: int
    image_url: str = None

class LessonCreate(BaseModel):
    course_id: int
    title: str
    description: str
    video_url: str

class LessonOut(BaseModel):
    id: int
    course_id: int
    title: str
    description: str
    video_url: str
    class Config:
        orm_mode = True

class OptionCreate(BaseModel):
    text: str
    is_correct: bool

class QuestionCreate(BaseModel):
    course_id: int
    text: str
    options: List[OptionCreate]

class OptionOut(BaseModel):
    id: int
    text: str
    class Config:
        orm_mode = True

class QuestionOut(BaseModel):
    id: int
    text: str
    options: List[OptionOut]
    class Config:
        orm_mode = True

class CourseOut(BaseModel):
    id: int
    title: str
    description: str
    price: int
    image_url: str = None
    lessons: List[LessonOut] = []
    class Config:
        orm_mode = True

# --- Auth Constants ---
SECRET_KEY = "mysecretkey" # In prod, use env var
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30

pwd_context = CryptContext(schemes=["pbkdf2_sha256"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")

# --- Helpers ---
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password):
    return pwd_context.hash(password)

def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email: str = payload.get("sub")
        if email is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception
    user = db.query(User).filter(User.email == email).first()
    if user is None:
        raise credentials_exception
    return user

def get_current_admin_user(current_user: User = Depends(get_current_user)):
    if not current_user.is_admin:
        raise HTTPException(status_code=403, detail="Not authorized")
    return current_user

# --- App ---
app = FastAPI()

origins = [
    "http://localhost:5173",
    "http://localhost:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Stripe Setup ---
import stripe
endpoint_secret = "whsec_..." # Replace with your actual webhook secret from Stripe CLI
 
class PaymentIntentRequest(BaseModel):
    course_id: int

@app.post("/create-payment-intent")
def create_payment_intent(request: PaymentIntentRequest, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    course = db.query(Course).filter(Course.id == request.course_id).first()
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")
    
    try:
        # Create a PaymentIntent with the order amount and currency
        intent = stripe.PaymentIntent.create(
            amount=course.price * 100,
            currency="usd",
            automatic_payment_methods={"enabled": True},
            metadata={
                'user_id': current_user.id,
                'course_id': course.id,
                'email': current_user.email
            }
        )
        return {"clientSecret": intent.client_secret}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

from fastapi import Request

@app.post("/webhook")
async def stripe_webhook(request: Request, db: Session = Depends(get_db)):
    payload = await request.body()
    sig_header = request.headers.get('stripe-signature')
    event = None

    try:
        event = stripe.Webhook.construct_event(
            payload, sig_header, endpoint_secret
        )
    except ValueError as e:
        # Invalid payload
        raise HTTPException(status_code=400, detail="Invalid payload")
    except stripe.error.SignatureVerificationError as e:
        # Invalid signature
        raise HTTPException(status_code=400, detail="Invalid signature")

    # Handle the event
    if event['type'] == 'payment_intent.succeeded':
        payment_intent = event['data']['object']
        
        # Fulfill the order
        user_id = payment_intent['metadata'].get('user_id')
        course_id = payment_intent['metadata'].get('course_id')
        
        if user_id and course_id:
            # Check if enrollment exists
            existing = db.query(Enrollment).filter(Enrollment.user_id == user_id, Enrollment.course_id == course_id).first()
            if not existing:
                enrollment = Enrollment(user_id=int(user_id), course_id=int(course_id))
                db.add(enrollment)
                db.commit()
                print(f"Enrollment created via Webhook: User {user_id} -> Course {course_id}")
            else:
                print(f"User {user_id} already enrolled in {course_id}")

    return {"status": "success"}


@app.get("/")
def read_root():
    return {"message": "Bienvenido a la API de Plataforma de Cursos"}

@app.get("/health")
def health_check():
    return {"status": "ok"}

@app.post("/register", response_model=Token)
def register(user: UserCreate, db: Session = Depends(get_db)):
    db_user = db.query(User).filter(User.email == user.email).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    hashed_password = get_password_hash(user.password)
    new_user = User(email=user.email, hashed_password=hashed_password)
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    access_token = create_access_token(data={"sub": new_user.email})
    return {"access_token": access_token, "token_type": "bearer"}

@app.post("/token", response_model=Token)
def login_for_access_token(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == form_data.username).first()
    if not user or not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    access_token = create_access_token(data={"sub": user.email})
    return {"access_token": access_token, "token_type": "bearer"}

@app.get("/users/me")
def read_users_me(current_user: User = Depends(get_current_user)):
    return {
        "email": current_user.email,
        "id": current_user.id,
        "is_admin": current_user.is_admin
    }

@app.get("/courses", response_model=List[CourseOut])
def get_courses(db: Session = Depends(get_db)):
    return db.query(Course).all()

@app.get("/courses/{course_id}", response_model=CourseOut)
def get_course_detail(course_id: int, db: Session = Depends(get_db)):
    course = db.query(Course).filter(Course.id == course_id).first()
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")
    return course

# Admin Route: Create Course
@app.post("/courses", response_model=CourseOut)
def create_course(course: CourseCreate, db: Session = Depends(get_db), admin: User = Depends(get_current_admin_user)):
    new_course = Course(**course.dict())
    db.add(new_course)
    db.commit()
    db.refresh(new_course)
    return new_course

# Admin Route: Create Lesson
@app.post("/lessons", response_model=LessonOut)
def create_lesson(lesson: LessonCreate, db: Session = Depends(get_db), admin: User = Depends(get_current_admin_user)):
    # Verify course exists
    course = db.query(Course).filter(Course.id == lesson.course_id).first()
    if not course:
        raise HTTPException(status_code=404, detail="Course associated not found")
        
    new_lesson = Lesson(**lesson.dict())
    db.add(new_lesson)
    db.commit()
    db.refresh(new_lesson)
    return new_lesson

# Admin Route: Create Question
@app.post("/questions")
def create_question(question: QuestionCreate, db: Session = Depends(get_db), admin: User = Depends(get_current_admin_user)):
    new_q = Question(course_id=question.course_id, text=question.text)
    db.add(new_q)
    db.commit()
    db.refresh(new_q)
    
    for opt in question.options:
        new_opt = Option(question_id=new_q.id, text=opt.text, is_correct=opt.is_correct)
        db.add(new_opt)
    
    db.commit()
    return {"message": "Question created"}

@app.get("/courses/{course_id}/quiz", response_model=List[QuestionOut])
def get_quiz(course_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    questions = db.query(Question).filter(Question.course_id == course_id).all()
    return questions

class ExamSubmission(BaseModel):
    answers: dict # {question_id: option_id}

@app.post("/courses/{course_id}/submit-exam")
def submit_exam(course_id: int, submission: ExamSubmission, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    # Validate
    questions = db.query(Question).filter(Question.course_id == course_id).all()
    score = 0
    total = len(questions)
    
    for q in questions:
        selected_opt_id = submission.answers.get(str(q.id))
        if selected_opt_id:
            # Check correctness
            opt = db.query(Option).filter(Option.id == selected_opt_id, Option.question_id == q.id).first()
            if opt and opt.is_correct:
                score += 1
                
    passed = (score / total) >= 0.7 if total > 0 else False
    
    return {"passed": passed, "score": score, "total": total}

@app.post("/buy/{course_id}")
def buy_course(course_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    course = db.query(Course).filter(Course.id == course_id).first()
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")
    
    # Check if already enrolled
    existing_enrollment = db.query(Enrollment).filter(Enrollment.user_id == current_user.id, Enrollment.course_id == course_id).first()
    if existing_enrollment:
        return {"message": "Already enrolled"}

    enrollment = Enrollment(user_id=current_user.id, course_id=course_id)
    db.add(enrollment)
    db.commit()
    return {"message": f"Successfully enrolled in {course.title}"}

@app.get("/my-courses", response_model=List[CourseOut])
def get_my_courses(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    # Simple join
    enrollments = db.query(Enrollment).filter(Enrollment.user_id == current_user.id).all()
    return [e.course for e in enrollments]

@app.post("/seed")
def seed_db(db: Session = Depends(get_db)):
    import traceback
    try:
        # Check if courses exist
        if not db.query(Course).first():
            c1 = Course(title="Curso de Arbitraje Nivel 1", description="Aprende las reglas básicas y comienza tu carrera.", price=99, image_url="https://via.placeholder.com/150")
            db.add(c1)
            db.commit()
            db.refresh(c1)
            
            # Add sample lessons
            l1 = Lesson(course_id=c1.id, title="Introducción", description="Bienvenida al curso", video_url="https://www.youtube.com/embed/dQw4w9WgXcQ")
            l2 = Lesson(course_id=c1.id, title="Regla 1", description="El terreno de juego", video_url="https://www.youtube.com/embed/dQw4w9WgXcQ")
            db.add(l1)
            db.add(l2)
            
            # Add sample quiz
            q1 = Question(course_id=c1.id, text="¿Cuántos jugadores hay en un equipo?")
            db.add(q1)
            db.commit()
            db.add(Option(question_id=q1.id, text="11", is_correct=True))
            db.add(Option(question_id=q1.id, text="7", is_correct=False))
            
            q2 = Question(course_id=c1.id, text="¿Cuánto dura el partido?")
            db.add(q2)
            db.commit()
            db.add(Option(question_id=q2.id, text="90 minutos", is_correct=True))
            db.add(Option(question_id=q2.id, text="60 minutos", is_correct=False))

        # Check if admin exists
        admin_email = "admin@example.com"
        if not db.query(User).filter(User.email == admin_email).first():
            admin_user = User(
                email=admin_email, 
                hashed_password=get_password_hash("admin123"),
                is_admin=True
            )
            db.add(admin_user)

        db.commit()
        return {"message": "Database seeded with Courses, Lessons, Quiz and Admin User"}
    except Exception as e:
        print(traceback.format_exc())
        return {"error": str(e), "traceback": traceback.format_exc()}
