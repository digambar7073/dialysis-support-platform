import razorpay
from datetime import datetime, timedelta
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..database import get_db
from ..config import settings
from ..models.models import User, Subscription
from ..schemas.schemas import SubscriptionCreate, SubscriptionResponse, PaymentVerify
from ..utils.auth import get_current_user

router = APIRouter(prefix="/api/subscription", tags=["subscription"])

client = razorpay.Client(auth=(settings.RAZORPAY_KEY_ID, settings.RAZORPAY_KEY_SECRET))

PLAN_PRICES = {"basic": 99900, "premium": 299900}  # in paise


@router.post("/create-order")
def create_order(data: SubscriptionCreate, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if data.plan not in PLAN_PRICES:
        raise HTTPException(status_code=400, detail="Invalid plan")
    order = client.order.create({
        "amount": PLAN_PRICES[data.plan],
        "currency": "INR",
        "payment_capture": 1,
    })
    sub = Subscription(user_id=user.id, plan=data.plan, razorpay_order_id=order["id"])
    db.add(sub)
    db.commit()
    return {"order_id": order["id"], "amount": order["amount"], "currency": order["currency"]}


@router.post("/verify-payment", response_model=SubscriptionResponse)
def verify_payment(data: PaymentVerify, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    try:
        client.utility.verify_payment_signature({
            "razorpay_order_id": data.razorpay_order_id,
            "razorpay_payment_id": data.razorpay_payment_id,
            "razorpay_signature": data.razorpay_signature,
        })
    except Exception:
        raise HTTPException(status_code=400, detail="Payment verification failed")
    sub = db.query(Subscription).filter(Subscription.razorpay_order_id == data.razorpay_order_id).first()
    if not sub:
        raise HTTPException(status_code=404, detail="Subscription not found")
    sub.razorpay_payment_id = data.razorpay_payment_id
    sub.is_active = True
    sub.expires_at = datetime.utcnow() + timedelta(days=30)
    db.commit()
    db.refresh(sub)
    return sub
