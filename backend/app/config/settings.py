import os

class Settings:
    JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY", "secret123")
    JWT_ALGORITHM = "HS256"

settings = Settings()