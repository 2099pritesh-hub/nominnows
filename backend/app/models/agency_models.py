from sqlalchemy import Column, Integer, String, Text, ForeignKey, JSON, Boolean
from sqlalchemy.orm import relationship
from app.core.database import Base
from sqlalchemy.types import DateTime
from sqlalchemy.sql import func

class Agency(Base):
    __tablename__ = "agencies"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, unique=True)

    agency_name = Column(String, nullable=False)
    industry = Column(String, nullable=True)
    agency_size = Column(String, nullable=True)
    founded_year = Column(String, nullable=True)
    contact_person = Column(String, nullable=True)
    phone_number = Column(String, nullable=True)
    email = Column(String, nullable=True)
    website = Column(String, nullable=True)
    location = Column(String, nullable=True)
    description = Column(Text, nullable=True)
    logo_url = Column(String, nullable=True)

    # Social media links: JSON with keys like linkedin, twitter, facebook
    social_links = Column(JSON, nullable=True)

    # Optional fields for enhanced features
    verified = Column(Boolean, default=False)
    rating_score = Column(Integer, default=0) 

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    is_active = Column(Boolean, default=True)

    user = relationship("User", back_populates="agency_profile")
    payments_received = relationship("Payment", back_populates="agency")

    milestones = relationship("Milestone", back_populates="agency")
    subscription = relationship("Subscription", back_populates="agency", uselist=False)
    subscription_history = relationship("SubscriptionHistory", back_populates="agency", cascade="all, delete-orphan")


