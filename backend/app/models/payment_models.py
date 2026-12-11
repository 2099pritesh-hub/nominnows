# models/payment.py
from sqlalchemy import Column, String, Float, ForeignKey, DateTime, Integer, Boolean
from sqlalchemy.orm import relationship
from datetime import datetime
from app.core.database import Base

class Payment(Base):
    __tablename__ = "payments"
    id = Column(String, primary_key=True)
    milestone_id = Column(ForeignKey("milestones.id"))
    amount = Column(Float, nullable=False)
    status = Column(String, default="pending")  
    session_id = Column(String, nullable=True)  
    stripe_payment_intent_id = Column(String)
    payment_gateway = Column(String)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    # New foreign key fields
    company_id = Column(Integer, ForeignKey("companies.id", ondelete="SET NULL"), nullable=True)
    agency_id = Column(Integer, ForeignKey("agencies.id", ondelete="SET NULL"), nullable=True)


    milestone = relationship("Milestone", back_populates="payments")
    company = relationship("Company", back_populates="payments_sent")
    agency = relationship("Agency", back_populates="payments_received")
