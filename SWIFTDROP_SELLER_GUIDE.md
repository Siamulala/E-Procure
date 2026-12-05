# SwiftDrop Seller Platform - Complete Guide

## Overview
SwiftDrop is a professional dropshipping and e-commerce platform that allows sellers to manage products, customers, and sales all in one place. With built-in seller accounts, personalized storefronts, and comprehensive product management tools, SwiftDrop makes it easy to run your online business.

---

## Table of Contents
1. [Getting Started](#getting-started)
2. [Seller Account Setup](#seller-account-setup)
3. [Adding Products](#adding-products)
4. [Customizing Your Store](#customizing-your-store)
5. [Managing Sales](#managing-sales)
6. [Product Features](#product-features)
7. [API Documentation](#api-documentation)

---

## Getting Started

### For Sellers
1. **Register Account**: Go to `seller-register.html` to create a new seller account
2. **Login**: Use your credentials at `seller-login.html`
3. **Access Dashboard**: After login, you'll be redirected to `seller-account.html`
4. **Demo Mode**: Use the demo login for testing without registration

### For Buyers
1. **Browse Products**: Visit `shop.html` to see all available products
2. **View Store Profile**: Click on any seller's profile to see their store details
3. **Add to Cart**: Click "Add to Cart" on any product
4. **Checkout**: Proceed to checkout with your shipping address

---

## Seller Account Setup

### Creating Your Account
When registering as a seller, you'll need:
- **Full Name**: Your personal name
- **Email**: Contact email for your account
- **Phone Number**: Business contact number
- **Store Name**: Name of your online store
- **Business Type**: Individual, Business, or Wholesale
- **Country**: Where your business is located

### Store Profile
Once logged in, you can customize:
- **Store Logo**: Upload a professional logo (appears as 150x150px)
- **Store Name**: Your business name
- **Store Description**: About your store and business
- **Contact Information**: Email and phone for customer inquiries
- **Policies**: Returns, shipping, and refund policies
- **Social Links**: Facebook, Instagram, Twitter profiles

---

## Adding Products

### Quick Add
1. Click the "Add Product" button on your dashboard
2. Fill in product details:
   - **Product Name**: Product title
   - **Category**: Electronics, Audio, Accessories, Clothing, Home, Sports
   - **Description**: Detailed product description
   - **Price**: Price in KES (Kenya Shillings)
   - **Original Price**: Original price before discount
   - **Discount**: Discount percentage (0-100%)
   - **Stock**: Available quantity

3. Click "Add Product" to publish

### Bulk Upload (Coming Soon)
Support for CSV/Excel bulk product uploads will be available soon.

### Product Details
Each product includes:
- **SKU**: Automatically generated unique product identifier
- **Currency**: Currently set to KES (Kenya Shillings)
- **Stock Management**: Track available inventory
- **Ratings**: Customer ratings and reviews
- **Status**: Active or inactive status

---

## Customizing Your Store

### Store Branding
1. **Upload Logo**: Click on the logo area to upload your store logo
2. **Store Banner**: (Coming Soon) Add a banner image for your storefront
3. **Color Scheme**: (Coming Soon) Customize store colors and theme

### Store Settings
1. **Business Details**: Update your business information
2. **Policies**: Set clear policies for:
   - Returns and refunds
   - Shipping methods and costs
   - Delivery timeframes
3. **Social Media**: Link to your social media profiles for customer engagement

### Verification
- Sellers can apply for verification badge
- Verification increases customer trust
- Complete business information required

---

## Managing Sales

### Sales Dashboard
View all your sales with:
- **Order ID**: Unique order identifier
- **Buyer Information**: Customer name and contact
- **Order Amount**: Total in KES
- **Status**: Current order status
- **Date**: When order was placed

### Order Statuses
- **Pending**: Order just received
- **Confirmed**: Order confirmed with customer
- **Shipped**: Order sent to buyer
- **Delivered**: Order received by customer
- **Cancelled**: Order cancelled

### Managing Orders
1. Click "View" on any order to see details
2. Update order status as it progresses
3. Add tracking numbers for shipped orders
4. Communicate with customers about their orders

---

## Product Features

### Currency Support
- **Default Currency**: KES (Kenya Shillings)
- **Symbol**: KES prefix on all prices
- **Automatic Formatting**: Prices displayed with thousand separators

### Discount System
- **Percentage Discounts**: Set discount percentage (0-100%)
- **Automatic Calculation**: System calculates sale price automatically
- **Display**: Shows both original and sale prices to customers

### Inventory Management
- **Stock Tracking**: Real-time inventory updates
- **Low Stock Alerts**: (Coming Soon) Get notified of low stock items
- **Stock Sync**: Automatically updates across all sales channels

### Product Categories
- Electronics
- Audio
- Accessories
- Clothing
- Home
- Sports

---

## API Documentation

### Base URL
```
http://localhost:5000/api/shop
```

### Authentication
Currently using localStorage-based authentication. Future versions will support JWT tokens.

### Products Endpoints

#### Get All Products
```
GET /products
Query Parameters:
  - category: Filter by category
  - minPrice: Minimum price filter
  - maxPrice: Maximum price filter
  - search: Search by name or description
  - sort: Sort by price-asc, price-desc, rating, newest
  - seller: Filter by seller ID

Response: Array of Product objects
```

#### Get Single Product
```
GET /products/:id
Response: Product object with full details
```

#### Add Product (Seller Only)
```
POST /products
Body: {
  "name": "Product Name",
  "description": "Description",
  "category": "Electronics",
  "price": 5000,
  "originalPrice": 7500,
  "discount": 33,
  "stock": 100,
  "images": [],
  "seller": "seller-id",
  "supplier": "supplier-id" (optional)
}
Response: Created Product object
```

#### Update Product (Seller Only)
```
PUT /products/:id
Body: {
  "name": "Updated Name",
  "description": "Updated Description",
  "category": "Electronics",
  "price": 5000,
  "stock": 50,
  "discount": 25
}
Response: Updated Product object
```

#### Delete Product (Seller Only)
```
DELETE /products/:id
Response: Success message
```

### Seller Profile Endpoints

#### Get Seller Profile
```
GET /seller/:userId
Response: SellerProfile object
```

#### Create/Update Seller Profile
```
POST /seller
Body: {
  "userId": "seller-id",
  "storeName": "My Store",
  "storeDescription": "Store description",
  "logo": "base64-image-string",
  "storeEmail": "store@example.com",
  "storePhone": "+254712345678",
  "businessType": "individual|business|wholesale",
  "address": {
    "street": "Street",
    "city": "City",
    "state": "State",
    "postalCode": "Postal Code",
    "country": "Country"
  },
  "socialLinks": {
    "facebook": "https://facebook.com/store",
    "twitter": "https://twitter.com/store",
    "instagram": "https://instagram.com/store"
  },
  "policies": {
    "returnsPolicy": "Policy text",
    "shippingPolicy": "Policy text",
    "refundPolicy": "Policy text"
  }
}
Response: Updated SellerProfile object
```

### Cart Endpoints

#### Add to Cart
```
POST /cart/add
Body: {
  "buyer": "buyer-id",
  "productID": "product-id",
  "quantity": 1
}
Response: Updated Cart object
```

#### Get Cart
```
GET /cart/:buyer
Response: Cart object with items
```

#### Remove from Cart
```
POST /cart/remove
Body: {
  "buyer": "buyer-id",
  "productID": "product-id"
}
Response: Updated Cart object
```

### Sales Endpoints

#### Checkout (Create Sale)
```
POST /checkout
Body: {
  "buyer": "buyer-id",
  "shippingAddress": {
    "street": "Street",
    "city": "City",
    "state": "State",
    "postalCode": "Postal Code",
    "country": "Country"
  },
  "paymentMethod": "card|mobile|bank"
}
Response: Created Sale object with order number
```

#### Get Seller's Sales
```
GET /sales/seller/:seller
Response: Array of Sale objects
```

#### Get Buyer's Orders
```
GET /orders/buyer/:buyer
Response: Array of Sale objects
```

#### Update Sale Status
```
PUT /sales/:id/status
Body: {
  "status": "pending|confirmed|shipped|delivered|cancelled"
}
Response: Updated Sale object
```

---

## Data Models

### Product
```javascript
{
  _id: ObjectId,
  name: String,
  description: String,
  category: String,
  price: Number,
  originalPrice: Number,
  discount: Number,
  images: [String],
  stock: Number,
  rating: Number,
  reviews: Number,
  supplier: ObjectId,
  currency: String,
  sku: String,
  isActive: Boolean,
  createdAt: Date,
  updatedAt: Date,
  seller: ObjectId
}
```

### SellerProfile
```javascript
{
  _id: ObjectId,
  userId: ObjectId,
  storeName: String,
  storeDescription: String,
  storeEmail: String,
  storePhone: String,
  businessType: String,
  logo: String,
  storeBanner: String,
  businessLicense: String,
  taxID: String,
  bankAccount: {
    accountHolder: String,
    accountNumber: String,
    bankName: String,
    swiftCode: String
  },
  address: Object,
  socialLinks: Object,
  verificationStatus: String,
  rating: Number,
  reviews: Number,
  totalSales: Number,
  responseTime: Number,
  returnRate: Number,
  totalProducts: Number,
  currency: String,
  isActive: Boolean,
  policies: Object,
  createdAt: Date,
  updatedAt: Date
}
```

### Sale
```javascript
{
  _id: ObjectId,
  orderNumber: String,
  buyer: ObjectId,
  seller: ObjectId,
  products: [{
    productID: ObjectId,
    quantity: Number,
    price: Number,
    currency: String
  }],
  totalAmount: Number,
  currency: String,
  status: String,
  shippingAddress: Object,
  paymentMethod: String,
  paymentStatus: String,
  trackingNumber: String,
  notes: String,
  createdAt: Date,
  updatedAt: Date
}
```

---

## Features

### Current Features ✓
- Seller registration and login
- Store profile customization
- Product management (add, edit, delete)
- Shopping cart system
- Order management
- Sales dashboard
- Real-time inventory tracking
- KES currency support
- Responsive design

### Upcoming Features 🚀
- Payment gateway integration (M-Pesa, Stripe)
- Advanced analytics and reporting
- Automated email notifications
- Multi-currency support
- Inventory forecasting
- Seller verification system
- Review and ratings system
- Product image gallery
- Bulk product upload
- Shipping integrations
- API rate limiting
- Advanced search and filters

---

## Best Practices

### For Sellers
1. **Optimize Product Descriptions**: Use clear, detailed descriptions
2. **Set Competitive Prices**: Research market rates before pricing
3. **Maintain Stock Levels**: Keep accurate inventory counts
4. **Respond Quickly**: Answer customer inquiries promptly
5. **Professional Branding**: Use high-quality logos and descriptions
6. **Clear Policies**: Communicate returns and shipping policies clearly
7. **Regular Updates**: Keep product information current

### For Platform Administrators
1. **Regular Backups**: Backup database daily
2. **Monitor Performance**: Track system performance metrics
3. **Security Updates**: Keep dependencies updated
4. **Seller Verification**: Verify seller information before activation
5. **Customer Support**: Maintain support channels
6. **Fraud Prevention**: Implement fraud detection measures

---

## Troubleshooting

### Common Issues

**Issue**: Products not appearing in shop
- **Solution**: Ensure product is marked as active and stock > 0

**Issue**: Store profile not saving
- **Solution**: Check all required fields are filled and API is running

**Issue**: Orders not appearing
- **Solution**: Verify seller ID matches in order records

**Issue**: Images not uploading
- **Solution**: Check file size (max 50MB) and format (jpg, png, gif)

---

## Support & Contact

For support or questions:
- Email: support@swiftdrop.com
- WhatsApp: +254 712 345 678
- Hours: Monday - Friday, 9 AM - 6 PM EAT

---

## License

© 2024 SwiftDrop. All rights reserved.

---

## Version History

**v1.0.0** (Current)
- Initial release
- Basic seller and buyer functionality
- Product management
- Order management
- Sales dashboard
