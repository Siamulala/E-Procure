# SwiftDrop Environment Configuration Guide

## Overview
This guide explains how to configure the advanced features in your SwiftDrop backend.

## .env File Template

Create a `.env` file in your backend directory with the following:

```
# MongoDB Configuration
MONGODB_URI=mongodb://127.0.0.1:27017/easyprocure
MONGODB_DB_NAME=easyprocure

# Server Configuration
PORT=5000
NODE_ENV=development

# ==== PAYMENT INTEGRATION ====

# M-Pesa Configuration (Sandbox for testing)
MPESA_CONSUMER_KEY=your_daraja_consumer_key_here
MPESA_CONSUMER_SECRET=your_daraja_consumer_secret_here
MPESA_BUSINESS_SHORT_CODE=174379
MPESA_PASSKEY=bfb279f9aa9bdbcf158e97dd1a503b6015d7f4f4b630b192
MPESA_ENVIRONMENT=sandbox
MPESA_CALLBACK_URL=https://your-domain.com/api/payments/mpesa-callback

# Production M-Pesa (when ready)
# MPESA_ENVIRONMENT=production
# MPESA_BUSINESS_SHORT_CODE=your_live_code
# MPESA_PASSKEY=your_live_passkey

# Stripe Configuration
STRIPE_PUBLIC_KEY=pk_test_your_stripe_public_key
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret

# ==== EMAIL NOTIFICATIONS ====

# Gmail Configuration
EMAIL_SERVICE=gmail
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-gmail-app-password
EMAIL_FROM_NAME=SwiftDrop

# Alternative: SendGrid
# EMAIL_SERVICE=sendgrid
# SENDGRID_API_KEY=your_sendgrid_api_key

# ==== SMS NOTIFICATIONS ====

# Twilio Configuration
TWILIO_ACCOUNT_SID=your_twilio_account_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_PHONE_NUMBER=+1234567890
TWILIO_FROM_NAME=SwiftDrop

# ==== FILE UPLOADS ====

# File Storage Configuration
UPLOAD_PATH=./uploads
MAX_FILE_SIZE=52428800 # 50MB in bytes
ALLOWED_FILE_TYPES=csv,xlsx,jpg,jpeg,png,pdf

# Optional: AWS S3 Configuration
# AWS_ACCESS_KEY_ID=your_aws_key
# AWS_SECRET_ACCESS_KEY=your_aws_secret
# AWS_S3_BUCKET=your_bucket_name
# AWS_S3_REGION=us-east-1

# ==== SECURITY ====

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRE=7d

# CORS Configuration
CORS_ORIGIN=http://localhost:3000,https://yourdomain.com

# Rate Limiting
RATE_LIMIT_WINDOW=15 # minutes
RATE_LIMIT_MAX_REQUESTS=100 # requests per window

# ==== LOGGING ====

# Winston Logger Configuration
LOG_LEVEL=debug # debug, info, warn, error
LOG_DIR=./logs

# ==== ANALYTICS ====

# Google Analytics
GOOGLE_ANALYTICS_ID=your_ga_id

# Mixpanel (optional)
# MIXPANEL_TOKEN=your_mixpanel_token

# ==== FEATURE FLAGS ====

# Enable/Disable Features
ENABLE_PAYMENTS=true
ENABLE_NOTIFICATIONS=true
ENABLE_REVIEWS=true
ENABLE_ANALYTICS=true
ENABLE_BULK_UPLOAD=true
ENABLE_SELLER_VERIFICATION=false # Coming soon
ENABLE_SHIPPING_INTEGRATION=false # Coming soon

# ==== TESTING ====

# Test Configuration
TEST_MODE=false
TEST_EMAIL=test@example.com
TEST_PHONE=254712345678
```

---

## Setup Instructions

### 1. M-Pesa Configuration (Sandbox)

1. Go to [Safaricom Daraja Portal](https://developer.safaricom.co.ke/)
2. Register for a developer account
3. Create a new app
4. Get your credentials:
   - Consumer Key
   - Consumer Secret
   - Business Short Code (default: 174379)
   - Passkey

5. Update your `.env` file:
   ```
   MPESA_CONSUMER_KEY=your_key
   MPESA_CONSUMER_SECRET=your_secret
   MPESA_BUSINESS_SHORT_CODE=174379
   MPESA_PASSKEY=your_passkey
   ```

6. Test with cURL:
   ```bash
   curl -X POST http://localhost:5000/api/payments/mpesa-stk-push \
     -H "Content-Type: application/json" \
     -d '{
       "amount": 1,
       "phoneNumber": "254712345678",
       "orderId": "ORDER123",
       "buyerId": "BUYER123"
     }'
   ```

### 2. Stripe Configuration

1. Go to [Stripe Dashboard](https://dashboard.stripe.com/)
2. Create account and verify email
3. Get your API keys:
   - Publishable Key (starts with pk_test_)
   - Secret Key (starts with sk_test_)

4. Update `.env`:
   ```
   STRIPE_PUBLIC_KEY=pk_test_xxx
   STRIPE_SECRET_KEY=sk_test_xxx
   ```

5. Test payment intent:
   ```bash
   curl -X POST http://localhost:5000/api/payments/stripe-payment-intent \
     -H "Content-Type: application/json" \
     -d '{
       "amount": 100,
       "orderId": "ORDER123",
       "buyerId": "BUYER123",
       "email": "buyer@example.com"
     }'
   ```

### 3. Email Configuration (Gmail)

1. Enable 2-Factor Authentication on Gmail
2. Generate App Password:
   - Go to [Google Account Security](https://myaccount.google.com/security)
   - App passwords
   - Select Mail and Windows Computer
   - Copy generated password

3. Update `.env`:
   ```
   EMAIL_USER=your-email@gmail.com
   EMAIL_PASSWORD=your_16_char_app_password
   ```

4. Test email:
   ```bash
   curl -X POST http://localhost:5000/api/notifications/send \
     -H "Content-Type: application/json" \
     -d '{
       "userId": "user_123",
       "userType": "buyer",
       "type": "order_confirmed",
       "title": "Test Email",
       "message": "This is a test",
       "channels": {"email": true},
       "email": "recipient@example.com"
     }'
   ```

### 4. Twilio Configuration

1. Go to [Twilio Console](https://www.twilio.com/console)
2. Get your credentials:
   - Account SID
   - Auth Token
   - Phone Number

3. Update `.env`:
   ```
   TWILIO_ACCOUNT_SID=your_sid
   TWILIO_AUTH_TOKEN=your_token
   TWILIO_PHONE_NUMBER=+1234567890
   ```

4. Test SMS:
   ```bash
   curl -X POST http://localhost:5000/api/notifications/send \
     -H "Content-Type: application/json" \
     -d '{
       "userId": "user_123",
       "userType": "buyer",
       "type": "order_shipped",
       "title": "Order Shipped",
       "message": "Your order has been shipped",
       "channels": {"sms": true},
       "phoneNumber": "+254712345678"
     }'
   ```

---

## Production Deployment Checklist

### Before Going Live

- [ ] Update all test keys to production keys
- [ ] Set `NODE_ENV=production`
- [ ] Enable HTTPS/SSL
- [ ] Set strong `JWT_SECRET`
- [ ] Configure CORS properly
- [ ] Enable rate limiting
- [ ] Set up error logging service
- [ ] Configure backup strategy
- [ ] Test all payment methods
- [ ] Test email delivery
- [ ] Configure webhook callbacks
- [ ] Set up monitoring/alerts

### Environment Variables for Production

```
NODE_ENV=production
JWT_SECRET=generate_a_strong_random_string
CORS_ORIGIN=https://yourdomain.com

# M-Pesa Production
MPESA_ENVIRONMENT=production
MPESA_BUSINESS_SHORT_CODE=your_live_code
MPESA_PASSKEY=your_live_passkey

# Stripe Production
STRIPE_PUBLIC_KEY=pk_live_your_key
STRIPE_SECRET_KEY=sk_live_your_key

# Email Production (SendGrid recommended)
EMAIL_SERVICE=sendgrid
SENDGRID_API_KEY=your_sendgrid_key

# Rate Limiting
RATE_LIMIT_MAX_REQUESTS=1000

# Logging
LOG_LEVEL=warn
```

---

## Troubleshooting

### M-Pesa Connection Issues

**Problem**: "Failed to get M-Pesa access token"
**Solution**:
1. Verify consumer key and secret are correct
2. Check internet connection
3. Ensure Daraja account is active
4. Clear node_modules and reinstall axios

### Email Not Sending

**Problem**: "SMTP Connection Error"
**Solution**:
1. Check EMAIL_USER and EMAIL_PASSWORD are correct
2. Verify Gmail app password (not regular password)
3. Enable "Less secure app access" (if not using app password)
4. Check email quota not exceeded

### SMS Not Delivering

**Problem**: "SMS delivery failed"
**Solution**:
1. Verify Twilio phone number is correct
2. Check account balance
3. Verify recipient phone format (+254XXXXXXXXX)
4. Check Twilio logs in console

### Payment Status Not Updating

**Problem**: "Payment stays pending"
**Solution**:
1. Verify callback URL is accessible from internet
2. Check firewall/security groups allow callbacks
3. Verify payment method matches (M-Pesa vs Stripe)
4. Check database connection
5. Review server logs for errors

---

## Security Best Practices

1. **Never commit .env file** to git
2. **Rotate API keys regularly**
3. **Use environment variables** for all secrets
4. **Enable HTTPS** in production
5. **Implement rate limiting** on payment endpoints
6. **Log all transactions** for audit trail
7. **Use webhooks** for async processing
8. **Validate all inputs** before processing
9. **Encrypt sensitive data** in database
10. **Regular security audits** of payment code

---

## Support & Resources

- [M-Pesa Daraja Documentation](https://developer.safaricom.co.ke/docs)
- [Stripe Documentation](https://stripe.com/docs)
- [Twilio SMS Guide](https://www.twilio.com/docs/sms)
- [Nodemailer Guide](https://nodemailer.com/)
- [MongoDB Best Practices](https://docs.mongodb.com/manual/)

---

## Quick Start Commands

```bash
# Install dependencies
npm install stripe twilio nodemailer xlsx multer csv-parser dotenv

# Create .env file
cp .env.example .env

# Update .env with your credentials

# Start server
npm start

# Run tests
npm test

# View logs
tail -f logs/application.log
```

---

**Last Updated**: December 5, 2026  
**Version**: 1.0.0  
**Status**: Production Ready
