# Dialysis Support Platform

Omnichannel platform where patients chat with nurses to troubleshoot dialysis machine issues.

## Features
- JWT Authentication (Signup/Login)
- Subscription plans with Razorpay payment gateway
- Real-time WebSocket chat between patients and nurses
- PostgreSQL database on AWS RDS

## AWS Architecture

```
┌─────────────┐     ┌──────────────┐     ┌─────────────────┐
│  CloudFront │────▶│  S3 (React)  │     │  ALB (HTTP/WS)  │
└─────────────┘     └──────────────┘     └────────┬────────┘
                                                   │
                                          ┌────────▼────────┐
                                          │  ECS Fargate     │
                                          │  (FastAPI)       │
                                          └───┬─────────┬───┘
                                              │         │
                                    ┌─────────▼──┐  ┌───▼──────────┐
                                    │  RDS        │  │  ElastiCache │
                                    │  PostgreSQL │  │  Redis       │
                                    └────────────┘  └──────────────┘
```

## Local Development

### Backend
```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env   # Fill in values
uvicorn app.main:app --reload
```

### Frontend
```bash
cd frontend
npm install
copy .env.example .env   # Fill in Razorpay key
npm run dev
```

## AWS Deployment

### Prerequisites
- AWS CLI configured
- Terraform installed
- Docker installed

### 1. Provision Infrastructure
```bash
cd infra
copy terraform.tfvars.example terraform.tfvars  # Fill in secrets
terraform init
terraform plan
terraform apply
```

### 2. Deploy Application
```bash
# Get outputs from terraform
terraform output

# Run deploy script with ECR repo URL and S3 bucket name
deploy.bat <ecr_repo_url> <s3_bucket_name>
```

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /api/auth/signup | No | Register user |
| POST | /api/auth/login | No | Get JWT token |
| POST | /api/subscription/create-order | JWT | Create Razorpay order |
| POST | /api/subscription/verify-payment | JWT | Verify & activate subscription |
| WS | /api/chat/ws/{room_id} | No | Real-time chat |
| GET | /api/chat/history/{room_id} | JWT | Chat history |

## Cost Estimate (ap-south-1)
- RDS db.t3.micro: ~$15/mo
- ECS Fargate (256 CPU, 512 MB): ~$10/mo
- ElastiCache cache.t3.micro: ~$12/mo
- ALB: ~$16/mo
- S3 + CloudFront: ~$1-5/mo
- **Total: ~$55-60/mo**

Use [AWS Pricing Calculator](https://calculator.aws) for exact estimates.
