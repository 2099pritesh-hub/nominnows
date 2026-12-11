from typing import Optional, Dict
from fastapi import Depends, HTTPException, status, BackgroundTasks
from sqlalchemy.orm import Session
from passlib.context import CryptContext
from fastapi.security import OAuth2PasswordBearer
from datetime import datetime

from app.models.user_models import User
from app.models.notification_models import Notification
from app.models.role_models import Role
from app.models.company_models import Company
from app.models.agency_models import Agency
from app.models.subscription_models import Subscription
from app.utils.jwt_token import create_access_token, decode_access_token
from app.core.security import hash_password
from app.core.database import get_db
from app.utils.email_utils import send_email
# OAuth2 scheme for extracting token
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="login")

# Password hashing context
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# -------------------------------
# 📝 User Registration Service
# -------------------------------

# def register_service(payload: dict, db: Session):
#     email = payload.get("email")
#     phone_number = payload.get("phone_number")
#     password = payload.get("password")
#     confirm_password = payload.get("confirm_password")
#     website = payload.get("website", "")
#     linkedin = payload.get("linkedin", "")

#     print("📥 Incoming registration data:", payload)

#     # ✅ Password confirmation check
#     if password != confirm_password:
#         raise HTTPException(
#             status_code=status.HTTP_400_BAD_REQUEST,
#             detail="Password Not Matched"
#         )

#     # ✅ Check for existing email
#     if db.query(User).filter(User.email == email).first():
#         raise HTTPException(
#             status_code=status.HTTP_400_BAD_REQUEST,
#             detail="Email already exists"
#         )

#     # ✅ Check for existing phone number
#     if db.query(User).filter(User.phone_number == phone_number).first():
#         raise HTTPException(
#             status_code=status.HTTP_400_BAD_REQUEST,
#             detail="Phone number already exists"
#         )

#     try:
#         # ✅ Create User
#         new_user = User(
#             user_name=payload["userName"],
#             email=email,
#             phone_number=phone_number,
#             password=hash_password(password),
#             role_id=payload.get("role")
#         )
#         db.add(new_user)
#         db.commit()
#         db.refresh(new_user)

#         # Prepare social_links JSON
#         social_links = {}
#         if linkedin:
#             social_links["linkedin"] = linkedin
#         if website:
#             social_links["website"] = website

#         # ✅ Insert into Company table if role_id == 1
#         if new_user.role_id == 1:
#             company_profile = Company(
#                 user_id=new_user.id,
#                 company_name=payload["userName"],
#                 email=email,
#                 phone_number=phone_number,
#                 contact_person=payload["userName"],
#                 industry="",
#                 company_size="",
#                 website=website,
#                 location="",
#                 description="",
#                 social_links=social_links
#             )
#             db.add(company_profile)
#             db.commit()

#         # ✅ Insert into Agency table if role_id == 2
#         elif new_user.role_id == 2:
#             agency_profile = Agency(
#                 user_id=new_user.id,
#                 agency_name=payload["userName"],
#                 email=email,
#                 phone_number=phone_number,
#                 contact_person=payload["userName"],
#                 industry="",
#                 agency_size="",
#                 website=website,
#                 location="",
#                 description="",
#                 social_links=social_links
#             )
#             db.add(agency_profile)
#             db.commit()

#         # ✅ Generate access token
#         access_token = create_access_token(data={"sub": str(new_user.id)})

#         # notify to admin and user via email and notification 

#         admin = db.query(User).filter(User.role_id == 3).first()
#         print('admin email ==<<<>>', admin.email)
#         # ✅ Create Notification
#         notification = Notification(
#             user_id=admin.id,
#             content=f"A new company has been registered for project '{payload["userName"]}'.",
          
#             is_read=False,
#             created_at=datetime.utcnow()
#         )
#         db.add(notification)
#         db.commit()

#         return {
#             "status": 200,
#             "access_token": access_token,
#             "token_type": "bearer",
#             "user": {
#                 "id": new_user.id,
#                 "user_name": new_user.user_name,
#                 "email": new_user.email,
#                 "role_id": new_user.role_id
#             }
#         }

#     except HTTPException:
#         raise  # Let FastAPI handle HTTPExceptions

#     except Exception as exc:
#         db.rollback()
#         raise HTTPException(
#             status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
#             detail=f"Error during registration: {str(exc)}"
#         )

async def register_service(payload: dict, db: Session, background_tasks: BackgroundTasks):
    email = payload.get("email")
    phone_number = payload.get("phone_number")
    password = payload.get("password")
    confirm_password = payload.get("confirm_password")
    website = payload.get("website", "")
    linkedin = payload.get("linkedin", "")
    user_name = payload.get("userName", "User")
    
    print('📥 Incoming registration data:', payload)

    # ✅ Password confirmation
    if password != confirm_password:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Passwords do not match."
        )

    # ✅ Unique email & phone
    if db.query(User).filter(User.email == email).first():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already exists."
        )
    if db.query(User).filter(User.phone_number == phone_number).first():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Phone number already exists."
        )

    try:
        # ✅ Create user
        new_user = User(
            user_name=user_name,
            email=email,
            phone_number=phone_number,
            password=hash_password(password),
            role_id=payload.get("role")
        )
        db.add(new_user)
        db.flush()
        db.refresh(new_user)

        # ✅ Prepare social links
        social_links = {}
        if linkedin:
            social_links["linkedin"] = linkedin
        

        # ✅ Profile creation
        profile_data = dict(
            user_id=new_user.id,
            email=email,
            phone_number=phone_number,
            contact_person=user_name,
            industry="",
            location="",
            description="",
            website=website,
            social_links=social_links
        )

        if new_user.role_id == 1:  # Company
            profile_data["company_name"] = user_name
            profile_data["company_size"] = ""
            db.add(Company(**profile_data))
            role_text = "Company"
        elif new_user.role_id == 2:  # Agency
            profile_data["agency_name"] = user_name
            profile_data["agency_size"] = ""
            db.add(Agency(**profile_data))
            role_text = "Agency"
        else:
            role_text = "User"

        # ✅ Notify admin
        admin = db.query(User).filter(User.role_id == 3).first()
        if admin:
            notification = Notification(
                user_id=admin.id,
                content=f"New {role_text} registered: {user_name}",
                is_read=False,
                created_at=datetime.utcnow()
            )
            db.add(notification)

        # ✅ Commit DB first
        db.commit()

        # ✅ Generate access token
        access_token = create_access_token(data={"sub": str(new_user.id)})

        # ✅ Send emails asynchronously
        user_message = f"""
        <p>Hello <strong>{user_name}</strong>,</p>
        <p>🎉 Welcome to <strong>NoMinnows</strong>! Your {role_text.lower()} account has been created successfully.</p>
        <p>🚀 Get started by exploring projects, connecting with agencies, and growing your business.</p>
        <p style="margin-top: 20px; font-size: 0.9em; color: #555;">
        Regards,<br>
        <strong>NoMinnows Team</strong>
        </p>
        """

        background_tasks.add_task(send_email,
                                  subject=f"Welcome to NoMinnows, {user_name}!",
                                  recipients=[email],
                                  body_html=user_message)

        if admin:
            admin_message = f"""
            <p>Hello Admin,</p>
            <p>A new <strong>{role_text}</strong> has registered: <strong>{user_name}</strong>.</p>
            <p>Check the admin panel to view details and take necessary actions.</p>
            <p style="margin-top: 20px; font-size: 0.9em; color: #555;">
            Regards,<br>
            <strong>NoMinnows System</strong>
            </p>
            """
            background_tasks.add_task(send_email,
                                      subject=f"New {role_text} Registration",
                                      recipients=[admin.email],
                                      body_html=admin_message)

        return {
            "status": 200,
            "access_token": access_token,
            "token_type": "bearer",
            "user": {
                "id": new_user.id,
                "user_name": new_user.user_name,
                "email": new_user.email,
                "role_id": new_user.role_id
            }
        }

    except HTTPException:
        db.rollback()
        raise
    except Exception as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Registration failed: {str(exc)}"
        )
# -------------------------------
# 🔐 User Login Service
# -------------------------------
def login_service(credentials: dict, db: Session) -> Dict:
    identifier = credentials.get("identifier")
    password = credentials.get("password")

    print('📥 Incoming login data:', credentials)

    # ✅ Validate input
    if not identifier or not password:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Missing identifier or password"
        )

    try:
        # ✅ Find user by email, phone, or username
        user = db.query(User).filter(
            (User.email == identifier) |
            (User.phone_number == identifier) |
            (User.user_name == identifier)
        ).first()

        # ✅ Check password
        if not user or not pwd_context.verify(password, user.password):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid credentials"
            )

        # ✅ Generate access token
        access_token = create_access_token(data={"sub": str(user.id)})

        return {
            "status": 200,
            "access_token": access_token,
            "token_type": "bearer",
            "user": {
                "id": user.id,
                "user_name": user.user_name,
                "email": user.email,
                "role_id": user.role_id
            }
        }

    except HTTPException:
        # Let FastAPI handle HTTPExceptions (400/401)
        raise

    except Exception as e:
        print("Failed to login profile:", str(e))
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to login: {str(e)}"
        )

# ---------------------------------------
# 🔎 Dependency: Get Authenticated User
# ---------------------------------------
def get_authenticated_user( token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)) -> Dict:
    try:

        payload = decode_access_token(token)

        if not payload:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid or expired token",
                headers={"WWW-Authenticate": "Bearer"},
            )

        user_id = payload.get("sub")
        if not user_id:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Token payload invalid",
            )

        result = (
            db.query(User, Role.name.label("role_name"))
            .join(Role, User.role_id == Role.id)
            .filter(User.id == int(user_id))
            .first()
        )

        if not result:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="User not found",
            )

        user, role_name = result

        agency_type = None

        if user.role_id == 2:
            agency = db.query(Agency).filter(
                Agency.is_active == True,
                Agency.user_id == user.id
            ).first()

            if agency:
                subscription = db.query(Subscription).filter(
                    Subscription.agency_id == agency.id
                ).first()

                if subscription and subscription.name:
                    agency_type = subscription.name
                else:
                    agency_type = "Free"

            else:
                agency_type = "Free"

        return {
            "id": user.id,
            "user_name": user.user_name,
            "email": user.email,
            "phone_number": user.phone_number,
            "role_id": user.role_id,
            "role_name": role_name,
            "agency_type": agency_type }

    except Exception as e:
        print("Failed to set user session  ", str(e))
        raise HTTPException(status_code=500, detail=f"Failed to get current logged in user: {str(e)}")

# ---------------------------------------
# 📤 Public Service: Current User Profile
# ---------------------------------------
def get_user_profile(user_data: Dict) -> Dict:
    try:

        return {
            "id": user_data["id"],
            "user_name": user_data["user_name"],
            "email": user_data["email"],
            "phone_number": user_data["phone_number"],
            "role_id": user_data["role_id"],
            "role_name": user_data["role_name"],
            "agency_type": user_data["agency_type"] if user_data["agency_type"] else None,
        }
    except Exception as e:
        print("Failed to load profile ", str(e))
        raise HTTPException(status_code=500, detail=f"Failed to load profile : {str(e)}")






# function for get agency contact details
# 
async def get_agency_details(user_id: int, db: Session):
    user = db.query(User).filter(User.id == user_id).first()
    print('user ==<<>>', user)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    return {
        "id": user.id,
        "name": user.user_name,
        "email": user.email,
        "phone_number": user.phone_number,
    }
