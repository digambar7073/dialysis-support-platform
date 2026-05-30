variable "aws_region" {
  default = "ap-south-1"
}

variable "project_name" {
  default = "dialysis-support"
}

variable "db_username" {
  sensitive = true
}

variable "db_password" {
  sensitive = true
}

variable "jwt_secret_key" {
  sensitive = true
}

variable "razorpay_key_id" {
  sensitive = true
}

variable "razorpay_key_secret" {
  sensitive = true
}
