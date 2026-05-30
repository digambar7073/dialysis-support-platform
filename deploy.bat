@echo off
REM Deploy script for Dialysis Support Platform

SET AWS_REGION=ap-south-1
SET ECR_REPO=%1
SET S3_BUCKET=%2

echo === Building and pushing backend to ECR ===
cd backend
aws ecr get-login-password --region %AWS_REGION% | docker login --username AWS --password-stdin %ECR_REPO%
docker build -t dialysis-backend .
docker tag dialysis-backend:latest %ECR_REPO%:latest
docker push %ECR_REPO%:latest
echo Backend pushed to ECR.

echo === Building and deploying frontend to S3 ===
cd ..\frontend
call npm run build
aws s3 sync dist/ s3://%S3_BUCKET%/ --delete
echo Frontend deployed to S3.

echo === Updating ECS service ===
aws ecs update-service --cluster dialysis-support-cluster --service dialysis-support-backend --force-new-deployment --region %AWS_REGION%
echo ECS service updated.

echo === Done! ===
