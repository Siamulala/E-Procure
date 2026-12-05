# SwiftDrop Quick Reference Card

## 🚀 GETTING STARTED (5 minutes)

### 1. Install Dependencies
```bash
cd backend
npm install stripe twilio nodemailer xlsx multer csv-parser
```

### 2. Create .env File
```bash
# Copy and configure
MPESA_CONSUMER_KEY=your_key
MPESA_CONSUMER_SECRET=your_secret
STRIPE_SECRET_KEY=sk_test_your_key
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your_app_password
TWILIO_ACCOUNT_SID=your_sid
TWILIO_AUTH_TOKEN=your_token
```

### 3. Start Backend
```bash
npm start
```

---

## 📡 API Endpoints (Quick Reference)

### Payments
```
POST   /api/payments/mpesa-stk-push           # Initiate M-Pesa payment
POST   /api/payments/mpesa-query              # Check M-Pesa status
POST   /api/payments/mpesa-callback           # M-Pesa callback (auto)
POST   /api/payments/stripe-payment-intent    # Create Stripe intent
POST   /api/payments/stripe-confirm-payment   # Confirm Stripe payment
POST   /api/payments/refund                   # Process refund
GET    /api/payments/history/:buyerId         # Get payment history
```

### Notifications
```
POST   /api/notifications/send                # Send notification
POST   /api/notifications/order-confirmed     # Order confirmation
POST   /api/notifications/order-shipped       # Shipment notification
GET    /api/notifications/:userId             # Get notifications
PUT    /api/notifications/:id/read             # Mark as read
DELETE /api/notifications/:id                 # Delete notification
```

### Reviews
```
POST   /api/reviews                           # Create review
GET    /api/reviews/product/:productId        # Get product reviews
GET    /api/reviews/seller/:sellerId          # Get seller reviews
PUT    /api/reviews/:id/response              # Seller response
PUT    /api/reviews/:id/helpful               # Mark helpful
PUT    /api/reviews/:id/report                # Report review
PUT    /api/reviews/:id/approve               # Approve (admin)
PUT    /api/reviews/:id/reject                # Reject (admin)
```

### Bulk Upload
```
POST   /api/bulk-upload/csv                   # Upload CSV
POST   /api/bulk-upload/excel                 # Upload Excel
POST   /api/bulk-upload/validate              # Validate without upload
GET    /api/bulk-upload/template/csv          # Download template
GET    /api/bulk-upload/history/:sellerId     # Upload history
```

### Analytics
```
GET    /api/analytics/seller/:id/dashboard    # Dashboard metrics
GET    /api/analytics/seller/:id/sales-trend  # Sales trends
GET    /api/analytics/seller/:id/top-products # Top products
GET    /api/analytics/seller/:id/revenue-by-category
GET    /api/analytics/seller/:id/order-status
GET    /api/analytics/seller/:id/customers
GET    /api/analytics/seller/:id/inventory
GET    /api/analytics/seller/:id/payments
GET    /api/analytics/seller/:id/export-sales # Export CSV
```

---

## 🧪 Quick Test Commands

### Test M-Pesa
```bash
curl -X POST http://localhost:5000/api/payments/mpesa-stk-push \
  -H "Content-Type: application/json" \
  -d '{
    "amount": 1,
    "phoneNumber": "254712345678",
    "orderId": "order_123",
    "buyerId": "buyer_123"
  }'
```

### Test Stripe
```bash
curl -X POST http://localhost:5000/api/payments/stripe-payment-intent \
  -H "Content-Type: application/json" \
  -d '{
    "amount": 100,
    "orderId": "order_123",
    "buyerId": "buyer_123",
    "email": "buyer@example.com"
  }'
```

### Test Notification
```bash
curl -X POST http://localhost:5000/api/notifications/send \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "user_123",
    "userType": "buyer",
    "type": "order_confirmed",
    "title": "Order Confirmed",
    "message": "Your order is confirmed",
    "channels": {"inApp": true}
  }'
```

### Create Review
```bash
curl -X POST http://localhost:5000/api/reviews \
  -H "Content-Type: application/json" \
  -d '{
    "productId": "prod_123",
    "sellerId": "seller_123",
    "buyerId": "buyer_123",
    "rating": 5,
    "title": "Excellent!",
    "comment": "Very happy with this product"
  }'
```

### Download CSV Template
```bash
curl http://localhost:5000/api/bulk-upload/template/csv > template.csv
```

### Get Analytics
```bash
curl "http://localhost:5000/api/analytics/seller/seller_123/dashboard?period=month"
```

---

## 🔑 Environment Variables

### Required for Each Feature

**Payment Integration**:
- MPESA_CONSUMER_KEY
- MPESA_CONSUMER_SECRET
- STRIPE_SECRET_KEY

**Notifications**:
- EMAIL_USER
- EMAIL_PASSWORD
- TWILIO_ACCOUNT_SID
- TWILIO_AUTH_TOKEN
- TWILIO_PHONE_NUMBER

**Optional**:
- JWT_SECRET
- CORS_ORIGIN
- LOG_LEVEL
- NODE_ENV

---

## 📚 Documentation Files

| Document | Purpose | Read Time |
|----------|---------|-----------|
| ADVANCED_FEATURES_README.md | Overview & status | 10 min |
| FEATURES_GUIDE.md | Detailed reference | 30 min |
| ENV_SETUP_GUIDE.md | Setup instructions | 15 min |
| IMPLEMENTATION_CHECKLIST.md | Completion tracking | 5 min |

---

## 🗄️ Database Models

```
Payment
├── orderId → Sale
├── sellerId → SellerProfile
├── buyerId → User
├── paymentMethod: mpesa|stripe|bank_transfer|cod
├── paymentStatus: pending|processing|completed|failed|refunded
└── timestamps

Notification
├── userId → User
├── userType: seller|buyer|admin
├── channels: email|sms|push|inApp
├── status tracking per channel
└── metadata for context

Review
├── productId → Product
├── sellerId → SellerProfile
├── buyerId → User
├── rating: 1-5
├── sellerResponse tracking
└── moderation status

InventoryHistory & InventoryAlert
├── productId → Product
├── sellerId → SellerProfile
├── reason codes
└── timestamp tracking
```

---

## ⚡ Common Tasks

### Send Payment to Buyer
```javascript
POST /api/payments/mpesa-stk-push
{amount, phoneNumber, orderId, buyerId}
```

### Notify Buyer of Order
```javascript
POST /api/notifications/order-confirmed
{orderId, buyerEmail, buyerId, buyerPhone}
```

### Get Customer Reviews
```javascript
GET /api/reviews/product/:productId?page=1&limit=10
```

### Upload Products
```javascript
POST /api/bulk-upload/csv
FormData: {file, sellerId}
```

### View Sales Analytics
```javascript
GET /api/analytics/seller/:sellerId/dashboard?period=month
```

---

## 🔧 Troubleshooting Quick Fixes

| Problem | Solution |
|---------|----------|
| M-Pesa token error | Check MPESA_CONSUMER_KEY and CONSUMER_SECRET in .env |
| Email not sending | Verify EMAIL_USER is correct and app password is set |
| SMS not delivering | Check TWILIO credentials and phone number format |
| Bulk upload fails | Ensure CSV has columns: name, description, price, stock |
| Analytics empty | Check date range and seller has completed orders |

---

## 📊 Feature Status

✅ **Complete & Ready**
- Payment Integration
- Email & SMS Notifications
- Customer Reviews
- Inventory Tracking
- Bulk Upload
- Analytics Dashboard

⏳ **Coming Soon**
- Seller Verification
- Shipping Integration
- Multi-Language
- Mobile App

---

## 🎯 Success Indicators

- ✅ All routes load without errors
- ✅ Database models auto-sync
- ✅ Payment endpoints respond
- ✅ Notifications can be sent
- ✅ Reviews can be created
- ✅ Analytics return data
- ✅ CSV upload processes files

---

## 💡 Pro Tips

1. **Always use sandbox credentials** for testing
2. **Check .env file exists** before starting server
3. **Use curl first** before integrating with frontend
4. **Monitor server logs** for detailed error messages
5. **Test callbacks** from internet-accessible domain
6. **Keep .env backup** but never commit to git
7. **Use period=month** for analytics queries
8. **Validate CSV** before uploading 100+ products

---

## 🚀 Production Deployment

Before going live:
- [ ] Update all credentials to production keys
- [ ] Enable HTTPS/SSL
- [ ] Configure email service (SendGrid recommended)
- [ ] Test webhook callbacks
- [ ] Set up monitoring
- [ ] Review security settings
- [ ] Backup database daily
- [ ] Configure rate limiting

---

**Version**: 1.0.0  
**Last Updated**: December 5, 2026  
**Status**: Production Ready  

For detailed documentation, see the documentation files listed above.
