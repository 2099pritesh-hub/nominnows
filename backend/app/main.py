from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import os
import time
from dotenv import load_dotenv
from sqlalchemy.exc import OperationalError

load_dotenv()

# Database
from app.core.database import Base, engine

# API Routes
from app.api import (
    auth_routes,
    role_routes,
    project_routes,
    agency_routes,
    proposal_routes,
    notification_routes,
    company_routes,
    common_routes,
    kafka_routes,
    message_routes,
    kanban_routes,
    task_routes,
    payment_routes,
    subscription_routes,
    admin_routes
)

# FastAPI instance
app = FastAPI(title="Backend")

# Create all tables on startup (with retry in case DB isn't ready yet)
@app.on_event("startup")
def create_tables():
    print("📦 Initializing database tables...")
    max_attempts = 10
    for attempt in range(1, max_attempts + 1):
        try:
            Base.metadata.create_all(bind=engine)
            print("✅ Tables created successfully.")
            break
        except OperationalError as e:
            print(f"⏳ DB not ready yet (attempt {attempt}/{max_attempts}): {e}")
            if attempt == max_attempts:
                raise RuntimeError("Could not connect to database after multiple attempts.")
            time.sleep(3)

# Enable CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Health check endpoint
@app.get("/")
def health_check():
    return {"message": "🚀 FastAPI backend is running"}

# Register all routers
app.include_router(auth_routes.router, prefix="/api/auth", tags=["Auth"])
app.include_router(role_routes.router, prefix="/api", tags=["Roles"])
app.include_router(project_routes.router, prefix="/api", tags=["Projects"])
app.include_router(admin_routes.router, prefix="/api", tags=["Admin"])
app.include_router(agency_routes.router, prefix="/api", tags=["Agencies"])
app.include_router(proposal_routes.router, prefix="/api", tags=["Proposals"])
app.include_router(notification_routes.router, prefix="/api", tags=["Notifications"])
app.include_router(company_routes.router, prefix="/api", tags=["Company"])
app.include_router(common_routes.router, prefix="/api", tags=["Common"])
app.include_router(kafka_routes.router, prefix="/api/kafka", tags=["Kafka"]) 
app.include_router(message_routes.router, prefix="/api", tags=["Message"]) 
app.include_router(kanban_routes.router, prefix="/api", tags=["Kanban"]) 
app.include_router(task_routes.router, prefix="/api", tags=["Task"]) 
app.include_router(payment_routes.router, prefix="/api/payments", tags=["Payment"]) 
app.include_router(subscription_routes.router, prefix="/api", tags=["Subscriptions"])