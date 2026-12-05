# E-Procure Backend

Node.js Express backend for the E-Procure procurement and inventory management system.

## Overview

This backend is built with Express.js and MongoDB (Mongoose ORM), providing RESTful APIs for:
- User authentication and role management
- Inventory management (Stock In/Out operations)
- Purchase Order management
- Supplier management
- Analytics and reporting
- File import/export operations

## Quick Start

### Prerequisites
- Node.js 14+
- MongoDB (local or Atlas)
- npm or yarn

### Installation

```bash
cd backend
npm install
```

### Environment Setup

Create `.env` file from template:
```bash
cp .env.example .env
```

Configure essential variables:
```
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/eprocure
JWT_SECRET=your_secret_key
NODE_ENV=development
GMAIL_USER=your-email@gmail.com
GMAIL_APP_PASSWORD=your-app-password
```

### Run Locally

```bash
cd backend
npm start
# Backend runs at http://localhost:5000
```

For development with auto-reload:
```bash
npm run dev
# Using nodemon to watch for changes
```

## Project Structure

```
backend/
├── routes/              # API endpoint handlers
│   ├── auth.js         # Authentication endpoints
│   ├── users.js        # User management
│   ├── items.js        # Inventory items
│   ├── purchase-orders.js # Purchase orders
│   ├── suppliers.js    # Supplier management
│   ├── analytics.js    # Analytics and reports
│   └── ...
│
├── models/             # MongoDB schemas
│   ├── User.js         # User schema
│   ├── Item.js         # Inventory item schema
│   ├── PurchaseOrder.js # Purchase order schema
│   ├── Supplier.js     # Supplier schema
│   └── ...
│
├── server.js           # Express app entry point
├── .env                # Environment variables (local)
├── .env.example        # Environment variables template
├── package.json        # Dependencies
└── node_modules/       # Installed packages
```

## Configuration

### Environment Variables

| Variable | Required | Description | Example |
|----------|----------|-------------|---------|
| `PORT` | No | Server port | `5000` |
| `MONGODB_URI` | Yes | MongoDB connection string | `mongodb://localhost:27017/eprocure` |
| `JWT_SECRET` | Yes | JWT signing secret | `your-secret-key` |
| `NODE_ENV` | No | Environment | `development` or `production` |
| `GMAIL_USER` | No | Gmail for password reset | `your-email@gmail.com` |
| `GMAIL_APP_PASSWORD` | No | Gmail app password | `xxxx xxxx xxxx xxxx` |
| `ALWEN_API_URL` | No | Alwen API endpoint | `http://127.0.0.1:8000` |
| `ALWEN_PASSWORD_RESET_KEY` | No | API reset key | `random-key` |

## API Endpoints

### Authentication
```
POST   /api/auth/login          # User login
POST   /api/auth/register       # User registration
POST   /api/auth/verify-code    # Verify password reset code
POST   /api/auth/reset-password # Reset password
GET    /api/auth/profile        # Get current user
POST   /api/auth/logout         # Logout
```

### Users
```
GET    /api/users               # List users (Admin)
POST   /api/users               # Create user (Admin)
GET    /api/users/:id           # Get user details
PUT    /api/users/:id           # Update user
DELETE /api/users/:id           # Delete user
POST   /api/users/:id/role      # Update user role (Admin)
```

### Inventory Items
```
GET    /api/items               # List all items
POST   /api/items               # Create item
GET    /api/items/:id           # Get item details
PUT    /api/items/:id           # Update item
DELETE /api/items/:id           # Delete item
POST   /api/items/bulk-import   # Bulk import from spreadsheet
GET    /api/items/export        # Export items to Excel
```

### Purchase Orders
```
GET    /api/purchase-orders     # List all POs
POST   /api/purchase-orders     # Create PO
GET    /api/purchase-orders/:id # Get PO details
PUT    /api/purchase-orders/:id # Update PO
DELETE /api/purchase-orders/:id # Delete PO
GET    /api/purchase-orders/pdf/:id # Export PO as PDF
```

### Suppliers
```
GET    /api/suppliers           # List suppliers
POST   /api/suppliers           # Create supplier
GET    /api/suppliers/:id       # Get supplier details
PUT    /api/suppliers/:id       # Update supplier
DELETE /api/suppliers/:id       # Delete supplier
```

### Analytics
```
GET    /api/analytics/expenditure # Expenditure by category
GET    /api/analytics/trends     # Spending trends
GET    /api/analytics/summary    # Overall summary
GET    /api/analytics/export     # Export report as PDF
```

## Database Models

### User Schema
```javascript
{
  email: String,              // Unique user email
  password: String,           // Hashed password
  firstName: String,
  lastName: String,
  role: String,              // 'admin', 'user', 'viewer'
  phone: String,
  company: String,
  department: String,
  createdAt: Date,
  updatedAt: Date
}
```

### Item Schema
```javascript
{
  sku: String,               // Stock Keeping Unit
  name: String,              // Item name
  description: String,
  category: String,          // Product category
  quantity: Number,
  reorderLevel: Number,
  unit: String,              // Unit of measurement
  unitCost: Number,
  supplier: ObjectId,        // Reference to Supplier
  createdBy: ObjectId,       // Reference to User
  createdAt: Date,
  updatedAt: Date
}
```

### Purchase Order Schema
```javascript
{
  poNumber: String,          // Unique PO number
  supplier: ObjectId,        // Reference to Supplier
  items: [{
    item: ObjectId,          // Reference to Item
    quantity: Number,
    unitCost: Number,
    total: Number
  }],
  status: String,            // 'draft', 'sent', 'received', 'cancelled'
  totalAmount: Number,
  orderDate: Date,
  deliveryDate: Date,
  notes: String,
  createdBy: ObjectId,       // Reference to User
  createdAt: Date,
  updatedAt: Date
}
```

### Supplier Schema
```javascript
{
  name: String,              // Supplier name
  email: String,
  phone: String,
  address: String,
  city: String,
  country: String,
  taxId: String,
  paymentTerms: String,
  createdAt: Date,
  updatedAt: Date
}
```

## Authentication

### JWT Authentication
- Tokens expire after 24 hours
- Sent in `Authorization: Bearer <token>` header
- Stored in HTTP-only cookies (recommended)

### Password Reset Flow
1. User requests password reset with email
2. Backend generates 6-digit verification code (expires in 10 minutes)
3. Code sent via Gmail SMTP
4. User enters code and new password
5. Code verified and password updated

### Role-Based Access Control
- **Admin** - Full system access, user management
- **Manager** - Create/edit POs and inventory
- **User** - View and create basic operations
- **Viewer** - Read-only access

## Running Locally

### With Local MongoDB
```bash
# Start MongoDB (if not running as service)
mongod --dbpath ./data

# In separate terminal
cd backend
npm start
# Backend available at http://localhost:5000
```

### With MongoDB Atlas
```bash
# Set Atlas connection string
set MONGODB_URI="mongodb+srv://user:pass@cluster.mongodb.net/eprocure"
npm start
```

### Health Check
```bash
curl http://localhost:5000/health
# Returns: { "status": "ok", "database": "connected" }
```

## MongoDB Connection

The backend expects MongoDB at:
```
mongodb://127.0.0.1:27017/eprocure
```

### Atlas / Custom MongoDB URI

Set the environment variable before running:

**Windows CMD:**
```bash
set MONGODB_URI="your-mongo-uri"
npm start
```

**Windows PowerShell:**
```powershell
$env:MONGODB_URI = "your-mongo-uri"
npm start
```

**Linux/Mac:**
```bash
export MONGODB_URI="your-mongo-uri"
npm start
```

### Offline Mode
If the database is unavailable, the backend continues running so the API remains reachable (cached data only).

## Gmail Configuration for Password Reset

The login page emails a six-digit verification code (not a password). To enable:

1. **Enable 2-Step Verification** on Gmail account
2. **Create App Password** in [Google Account security settings](https://myaccount.google.com/apppasswords)
3. **Copy `.env.example` to `.env`**:
   ```powershell
   Copy-Item backend\.env.example backend\.env
   ```
4. **Configure in `backend/.env`**:
   ```
   GMAIL_USER=your-email@gmail.com
   GMAIL_APP_PASSWORD=xxxx xxxx xxxx xxxx
   ```
   ⚠️ Use the **App Password**, not your regular Gmail password
   ⚠️ Never commit `.env` to version control

5. **Restart backend**:
   ```bash
   npm start
   ```

### Password Reset Details
- Codes expire after **10 minutes**
- Limited to **5 verification attempts**
- Codes held in backend memory (restart invalidates outstanding codes)
- In legacy mode: accounts stored in browser localStorage
- In API mode: accounts stored in FastAPI database

## Alwen FastAPI Integration

When `REACT_APP_ALWEN_API_URL` is set in frontend, the backend can proxy password reset to FastAPI:

**Backend `.env` configuration:**
```
ALWEN_API_URL=http://127.0.0.1:8000
ALWEN_PASSWORD_RESET_KEY=long-random-secret-key
```

**API `.env` configuration:**
```
ALWEN_PASSWORD_RESET_KEY=long-random-secret-key
```

The backend:
1. Verifies email with generated code
2. Forwards verified email and new password to FastAPI
3. FastAPI updates password and revokes active sessions
4. No code/password sent in plain text between services

## Development

### Hot Reload
```bash
npm run dev
# Uses nodemon to watch for file changes
```

### Linting
```bash
npm run lint
# Check for code style issues
```

### Testing
```bash
npm test
# Run test suite
```

## Deployment

### Docker
```bash
docker build -t eprocure-backend .
docker run -p 5000:5000 -e MONGODB_URI="mongodb://host:27017/eprocure" eprocure-backend
```

### Docker Compose (Full Stack)
```bash
docker-compose up -d
# Starts frontend, backend, and MongoDB
```

### Traditional Server
```bash
# Install dependencies
npm install

# Configure .env
cp .env.example .env
# Edit .env with production values

# Start server
NODE_ENV=production npm start
```

## Troubleshooting

### MongoDB Connection Failed
```
Error: connect ECONNREFUSED 127.0.0.1:27017
```
**Solution:**
- Ensure MongoDB is running
- Check `MONGODB_URI` environment variable
- For Atlas, verify network access and connection string

### Port Already in Use
```
Error: listen EADDRINUSE :::5000
```
**Solution:**
```bash
# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Linux/Mac
lsof -i :5000
kill -9 <PID>
```

### JWT Authentication Errors
```
Error: JsonWebTokenError: invalid token
```
**Solution:**
- Verify `JWT_SECRET` matches between requests
- Check token expiration (24 hours)
- Ensure token sent in `Authorization: Bearer <token>`

### CORS Errors from Frontend
```
Access to XMLHttpRequest blocked by CORS policy
```
**Solution:**
Backend should have CORS enabled:
```javascript
const cors = require('cors');
app.use(cors({
  origin: ['http://localhost:3000', 'https://yourdomain.com'],
  credentials: true
}));
```

### Gmail Not Sending
```
Error: Invalid login credentials
```
**Solution:**
- Use **App Password**, not regular Gmail password
- Verify 2-Step Verification enabled
- Check GMAIL_USER and GMAIL_APP_PASSWORD in `.env`

## Performance Optimization

### Database Indexing
Create indexes on frequently queried fields:
```javascript
// In models
schema.index({ email: 1 });
schema.index({ sku: 1 });
schema.index({ poNumber: 1 });
```

### Caching
- Cache supplier/category lists
- Use Redis for session management (future)
- Implement pagination for large datasets

### Query Optimization
- Use `.select()` to limit fields
- Use `.lean()` for read-only queries
- Implement proper pagination

## Monitoring

### Logs
```bash
# Enable detailed logging
DEBUG=eprocure* npm start

# Log to file
npm start > server.log 2>&1
```

### Health Endpoint
```bash
curl http://localhost:5000/health
# Check server and database status
```

## Related Documentation

- [Frontend README](../frontend/README.md)
- [Monorepo Structure](../MONOREPO_STRUCTURE.md)
- [Implementation Summary](../IMPLEMENTATION_SUMMARY.md)
- [File Upload Support](../UPLOAD_FILE_SUPPORT.md)

## Support

For issues and questions:
1. Check this README
2. Review error logs
3. Verify environment configuration
4. Check database connectivity
5. Create issue in GitHub repository

## License

Part of the E-Procure project.