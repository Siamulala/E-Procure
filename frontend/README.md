# E-Procure Frontend

React-based procurement and inventory management interface for E-Procure system.

## Quick Start

### Prerequisites
- Node.js 14+ 
- npm or yarn
- Backend API running on `http://localhost:5000`

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm start

# Frontend will open at http://localhost:3000
```

### Environment Setup

Create `.env` file from template:
```bash
cp .env.example .env
```

Configure environment variables:
```
REACT_APP_API_URL=http://localhost:5000
REACT_APP_ENV=development
```

## Project Structure

```
src/
├── components/              # Reusable UI components
│   ├── SpreadsheetImport.js # Excel/CSV/PDF import component
│   ├── NavBar.js           # Navigation bar
│   ├── Sidebar.js          # Side navigation
│   └── ...
│
├── pages/                   # Full page components
│   ├── Dashboard.js         # Main dashboard
│   ├── InventorySubmenu.js  # Stock In/Out operations
│   ├── Settings.js          # User settings
│   ├── Users.js             # User management
│   ├── PurchaseOrders.js    # PO management
│   ├── alwen/
│   │   └── AlwenAnalytics.js # Expenditure analytics
│   └── ...
│
├── contexts/                # React context providers
│   └── AuthContext.js       # Authentication state
│
├── services/                # API and external service integrations
│   └── api.js               # Backend API client
│
├── styles/                  # CSS files
│   ├── App.css              # Global styles
│   ├── styles.css
│   └── ...
│
├── utils/                   # Utility functions
│   ├── pdfExport.js         # Professional PDF headers
│   ├── purchaseOrderPdfExport.js # PO PDF formatting
│   └── ...
│
├── App.js                   # Root component
├── App.css                  # App styles
└── index.js                 # React entry point
```

## Key Features

### 1. Inventory Management
- **Stock In** - Receive inventory items
- **Stock Out** - Issue inventory items
- **Purchase Requests** - Create and track purchase orders
- Spreadsheet import (Excel, CSV, PDF guidance)

### 2. Purchase Orders
- Professional PDF export with company branding
- Multi-page support with consistent headers
- Order tracking and history
- Supplier management

### 3. Analytics & Reporting
- Expenditure by category (percentage-based)
- Trend analysis
- PDF export of reports
- Customizable date ranges

### 4. Settings & Administration
- User management (Admin/System Admin)
- Role management
- Contrast options (Low, Standard, High)
- Password reset
- Category auto-assignment

### 5. File Upload/Export
- **Import formats:** Excel (.xlsx, .xls), CSV (.csv), PDF (guidance)
- **Export formats:** PDF (reports, POs), Excel (.xlsx)
- Batch processing support
- Automatic validation and error handling

## Available Scripts

### Development
```bash
npm start              # Start development server (port 3000)
npm test               # Run test suite
npm run build          # Create production build
npm run eject          # Expose webpack config (irreversible)
```

### Production
```bash
npm run build          # Build optimized production bundle
npm run serve build    # Serve production build locally
```

## Component Documentation

### SpreadsheetImport Component
```javascript
<SpreadsheetImport 
  onDataParsed={handleParsedData}
  accept=".xlsx,.xls,.csv,.pdf"
/>
```
- Accepts Excel, CSV, and PDF files
- PDF files trigger conversion guidance message
- Automatically detects file format
- Provides error feedback

### PDF Export Utilities

#### addProfessionalHeader()
Adds standardized header to all PDF exports:
```javascript
import { addProfessionalHeader } from './utils/pdfExport';

const doc = new jsPDF();
const startY = addProfessionalHeader(doc, {
  companyName: 'Your Company',
  companyPhone: '+1-234-567-8900',
  reportTitle: 'Stock Report',
  details: ['Date: ' + new Date().toLocaleDateString()]
});
// Content now starts at startY position
```

#### generateStockInPdf()
Generates Stock In reports with professional formatting

#### purchaseOrderPdfExport()
Generates Purchase Order PDFs with company branding

## Styling System

### Design Approach
- Neumorphic card design
- Professional color scheme
- Responsive layout (mobile to desktop)

### Accessibility Options
Located in Settings:
- **Low contrast** - Reduced contrast for sensitive eyes
- **Standard contrast** - Default contrast
- **High contrast** - Enhanced for visibility

Preference stored in localStorage as `contrast` key.

Apply in CSS:
```css
.contrast-high { /* high contrast styles */ }
.contrast-standard { /* default styles */ }
.contrast-low { /* low contrast styles */ }
```

## API Integration

### Backend Connection
Default API URL: `http://localhost:5000`
Configure in `.env` with `REACT_APP_API_URL`

### Common Endpoints
```
GET  /api/items              # Get inventory items
POST /api/items              # Create item
PUT  /api/items/:id          # Update item
DELETE /api/items/:id        # Delete item

GET  /api/purchase-orders    # Get POs
POST /api/purchase-orders    # Create PO
GET  /api/purchase-orders/:id # Get PO details

GET  /api/analytics          # Get analytics data
POST /api/users              # Create user (Admin)
GET  /api/users              # List users (Admin)
```

### Authentication
- Uses JWT tokens
- Login endpoint: `POST /api/auth/login`
- Token stored in localStorage
- Sent in Authorization header

## Deployment

### Vercel Deployment
```bash
npm run build
# Output: build/ directory
# Deploy build/ folder to Vercel
```

### Docker Deployment
```bash
# Build image
docker build -f Dockerfile -t eprocure-frontend .

# Run container
docker run -p 3000:3000 eprocure-frontend
```

### Traditional Web Server
```bash
npm run build
# Copy build/ folder to web server root
# Configure web server for SPA routing
```

## Development Tips

### Hot Module Reloading
Changes to components automatically reload in development:
```bash
npm start
# Edit src/pages/Dashboard.js
# Browser automatically refreshes
```

### Browser DevTools
- React Developer Tools extension
- Redux DevTools (if using Redux)
- Network tab for API debugging

### Common Issues

**Port 3000 Already in Use:**
```bash
# Kill process on port 3000
lsof -ti:3000 | xargs kill -9

# Or use different port
PORT=3001 npm start
```

**Module Not Found:**
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

**API Connection Failed:**
- Verify backend is running (`npm start` in backend/)
- Check `REACT_APP_API_URL` in `.env`
- Check browser console for CORS errors
- Ensure backend has CORS enabled

## Testing

```bash
npm test               # Run tests in watch mode
npm test -- --coverage # Generate coverage report
npm test -- --no-watch # Single test run
```

## Performance Optimization

### Code Splitting
Components are code-split automatically via React.lazy():
```javascript
const Dashboard = React.lazy(() => import('./pages/Dashboard'));
```

### Image Optimization
- Logos use optimized PNG format
- Favicon multiple sizes for different devices
- Use webp format where supported

### Bundle Analysis
Check production bundle size:
```bash
npm run build
# Check build/static/ sizes
npm install -g source-map-explorer
source-map-explorer 'build/static/js/*.js'
```

## Troubleshooting

### Build Fails
```bash
# Clear cache
rm -rf node_modules .cache build
npm install
npm run build
```

### Development Server Won't Start
```bash
# Check if port is available
netstat -an | grep 3000

# Update package dependencies
npm update
npm start
```

### CORS Errors
Backend must have CORS enabled:
```javascript
// In backend Express app
const cors = require('cors');
app.use(cors());
```

## Contributing

1. Create feature branch: `git checkout -b feature/my-feature`
2. Make changes and test locally
3. Commit with descriptive messages
4. Push and create pull request
5. Await code review and merge

### Commit Message Format
```
feat(component): Add new feature description

Detailed explanation of changes if needed.

Closes #123
Co-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>
```

## Resources

- [React Documentation](https://react.dev)
- [Create React App Documentation](https://create-react-app.dev)
- [jsPDF Documentation](https://github.com/parallax/jsPDF)
- [XLSX Documentation](https://github.com/SheetJS/js-xlsx)
- [Bootstrap CSS](https://getbootstrap.com)

## Support

For issues and questions:
1. Check this README
2. Review component documentation in code
3. Check browser console for errors
4. Review network requests in DevTools
5. Create issue in GitHub repository

## Related Documentation

- [Monorepo Structure](../MONOREPO_STRUCTURE.md)
- [File Upload Support](../UPLOAD_FILE_SUPPORT.md)
- [Implementation Summary](../IMPLEMENTATION_SUMMARY.md)
- [Backend README](../backend/README.md)
