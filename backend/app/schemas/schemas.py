from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import Optional


class UserCreate(BaseModel):
    email: EmailStr
    password: str
    full_name: str
    role: str = "patient"


class UserResponse(BaseModel):
    id: int
    email: str
    full_name: str
    role: str
    is_active: bool
    class Config:
        from_attributes = True


class Token(BaseModel):
    access_token: str
    token_type: str


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class SubscriptionCreate(BaseModel):
    plan: str  # basic, premium


class SubscriptionResponse(BaseModel):
    id: int
    plan: str
    is_active: bool
    razorpay_order_id: Optional[str]
    created_at: datetime
    expires_at: Optional[datetime]
    class Config:
        from_attributes = True


class PaymentVerify(BaseModel):
    razorpay_order_id: str
    razorpay_payment_id: str
    razorpay_signature: str


class ChatMessageSchema(BaseModel):
    content: str
    room_id: str
