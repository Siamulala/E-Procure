# E-Procure Monorepo Structure

This document describes the organized monorepo structure for the E-Procure application, with clear separation between Frontend and Backend.

## Directory Structure

```
E-Procure/
├── frontend/                    # React Frontend Application
│   ├── src/                     # Source code
│   │   ├── components/          # Reusable React components
│   │   ├── contexts/            # React context providers
│   │   ├── pages/               # Page components
│   │   ├── services/            # API services and utilities
│   │   ├── styles/              # CSS and styling
│   │   └── utils/               # Utility functions
│   ├── public/                  # Static assets
│   │   ├── index.html           # Main HTML file
│   │   ├── favicon.ico          # App icon
│   │   ├── manifest.json        # PWA manifest
│   │   └── logo*.png            # App logos
│   ├── Dockerfile               # Docker configuration for frontend
│   ├── .dockerignore            # Docker ignore rules
│   ├── .env.example             # Environment variables example
│   ├── .gitignore               # Git ignore rules
│   ├── package.json             # Frontend dependencies
│   └── package-lock.json        # Locked dependency versions
│
├── backend/                     # Node.js Backend Application
│   ├── routes/                  # API route handlers
│   ├── models/                  # Database models and schemas
│   ├── server.js                # Express server entry point
│   ├── .env                     # Environment variables (local)
│   ├── .env.example             # Environment variables example
│   ├── package.json             # Backend dependencies
│   ├── package-lock.json        # Locked dependency versions
│   ├── README.md                # Backend documentation
│   └── node_modules/            # Backend dependencies
│
├── build/                       # Production frontend build output
├── node_modules/                # Root dependencies
├── public/                      # (Legacy - use frontend/public)
├── src/                         # (Legacy - use frontend/src)
│
├── docker-compose.yml           # Docker orchestration
├── package.json                 # Root package configuration
├── package-lock.json            # Root locked dependencies
├── vercel.json                  # Vercel deployment config
├── .gitignore                   # Git ignore rules
├── README.md                     # Project README
└── [Documentation Files]        # Feature guides and reports
    ├── IMPLEMENTATION_SUMMARY.md
    ├── UPLOAD_FILE_SUPPORT.md
    └── ...
```

## Frontend (`frontend/`)

### Structure Overview
- **src/components** - Reusable UI components (buttons, forms, cards, etc.)
- **src/pages** - Full page components (Dashboard, Settings, Inventory, etc.)
- **src/contexts** - React context for global state management
- **src/services** - API client functions and external service integrations
- **src/styles** - CSS files and styling utilities
- **src/utils** - Helper functions and utilities
- **public** - Static assets served directly

### Key Technologies
- React for UI framework
- Context API for state management
- Express backend integration
- PDF export functionality (jsPDF, html2canvas)
- Excel/CSV import/export (xlsx library)

### Development
```bash
cd frontend
npm install
npm start          # Development server
npm run build      # Production build
npm test           # Run tests
```

### Environment Variables
Create `frontend/.env` based on `frontend/.env.example`:
```
REACT_APP_API_URL=http://localhost:5000
REACT_APP_ENV=development
```

## Backend (`backend/`)

### Structure Overview
- **routes/** - Express route handlers for API endpoints
- **models/** - Database models and schemas
- **server.js** - Main Express server file
- **.env** - Local environment configuration
- **package.json** - Backend dependencies

### Key Technologies
- Node.js runtime
- Express.js web framework
- Database integration (MongoDB, PostgreSQL, etc.)
- JWT authentication
- RESTful API architecture

### Development
```bash
cd backend
npm install
npm start          # Start server
npm run dev        # Development with auto-reload
npm test           # Run tests
```

### Environment Variables
Create `backend/.env` based on `backend/.env.example`:
```
PORT=5000
DATABASE_URL=mongodb://localhost:27017/eprocure
JWT_SECRET=your_secret_key
NODE_ENV=development
```

## Development Workflow

### Starting Development Environment

**Terminal 1 - Frontend:**
```bash
cd frontend
npm install
npm start
# Frontend runs at http://localhost:3000
```

**Terminal 2 - Backend:**
```bash
cd backend
npm install
npm start
# Backend API runs at http://localhost:5000
```

### Building for Production

**Frontend Build:**
```bash
cd frontend
npm run build
# Output: frontend/build/
```

**Backend Ready:**
Backend doesn't require a build step, just ensure dependencies are installed:
```bash
cd backend
npm install
```

### Docker Deployment

**Single Container (Frontend):**
```bash
docker build -f frontend/Dockerfile -t eprocure-frontend .
docker run -p 3000:3000 eprocure-frontend
```

**Full Stack with Docker Compose:**
```bash
docker-compose up -d
# Frontend: http://localhost:3000
# Backend: http://localhost:5000
```

## Features by Directory

### Frontend Features

#### Components (`frontend/src/components/`)
- Reusable UI elements (buttons, forms, modals, cards)
- Navigation and layout components
- Specialized components for procurement workflows

#### Pages (`frontend/src/pages/`)
- Dashboard - Overview and metrics
- Inventory Management - Stock In/Out operations
- Purchase Orders - PO creation and tracking
- Settings - User preferences and system config
- Analytics - Expenditure analysis and reports
- Login - Authentication interface

#### Services (`frontend/src/services/`)
- API client for backend communication
- PDF generation services
- File import/export utilities
- Authentication services

#### Utils (`frontend/src/utils/`)
- **pdfExport.js** - Reusable PDF header function
- **purchaseOrderPdfExport.js** - PO-specific PDF formatting
- Data transformation and validation functions
- Storage and cache management

#### Styles (`frontend/src/styles/`)
- Global CSS rules
- Neumorphic design system
- Responsive breakpoints
- Accessibility contrast options

### Backend Features

#### Routes (`backend/routes/`)
- Authentication endpoints
- User and role management
- Inventory operations (create, read, update, delete)
- Purchase Order management
- Supplier management
- Analytics and reporting

#### Models (`backend/models/`)
- User schema
- Inventory item schema
- Purchase Order schema
- Supplier schema
- Transaction/audit log schema

## Recent Enhancements

### PDF Export Improvements
- Professional header with company branding
- Consistent formatting across all reports
- Multi-page support with repeated headers
- Located in: `frontend/src/utils/pdfExport.js`

### File Upload Support
- Excel (.xlsx, .xls) import/export
- CSV (.csv) import/export
- PDF file acceptance (conversion guidance)
- Located in: `frontend/src/components/SpreadsheetImport.js`

### Category Auto-Assignment
- Automatic category suggestion based on item description
- Bulk category assignment
- Located in: `frontend/src/pages/InventorySubmenu.js`

### Expenditure Analytics
- Percentage-based expenditure by category
- Visual charts and reports
- Located in: `frontend/src/pages/alwen/AlwenAnalytics.js`

## Git Workflow

### Branching Strategy
- `main` - Production-ready code
- `develop` - Integration branch
- `feature/*` - New features
- `fix/*` - Bug fixes
- `docs/*` - Documentation updates

### Commit Convention
```
<type>(<scope>): <subject>

<body>

<footer>
```

**Types:** feat, fix, docs, style, refactor, perf, test, chore

**Example:**
```
feat(inventory): add PDF export for stock reports

- Add professional header to PDFs
- Implement multi-page support
- Standardize formatting across all reports

Closes #42
Co-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>
```

## Configuration Files

### Root `package.json`
- Project metadata
- Root-level dependencies
- Build and deployment scripts
- Workspace configuration

### `frontend/package.json`
- React and UI dependencies
- Build tools (webpack, babel)
- Linting and testing tools

### `backend/package.json`
- Express and server dependencies
- Database drivers
- Authentication and security packages

### Environment Files
- `.env.example` - Template for required environment variables
- `.env` - Local configuration (never commit)
- `.env.production` - Production-specific config

## Deployment

### Vercel (Frontend)
- Configured in `vercel.json`
- Auto-deploys from `main` branch
- Build command: `npm run build`
- Output directory: `frontend/build`

### Traditional Server (Both)
1. Clone repository
2. Install dependencies:
   ```bash
   cd frontend && npm install
   cd ../backend && npm install
   ```
3. Build frontend:
   ```bash
   cd frontend && npm run build
   ```
4. Configure environment variables
5. Start backend: `npm start`
6. Serve frontend build with web server or Express

### Docker Compose Stack
1. Update `.env` files
2. Run: `docker-compose up -d`
3. Services available on configured ports

## Migration Notes

This monorepo structure replaces the previous flat structure where:
- React app files were at root level `src/` → now `frontend/src/`
- Public assets were at root level `public/` → now `frontend/public/`
- Backend was already at `backend/` → remains unchanged

**Benefits:**
- Clear separation of concerns
- Easier to maintain and scale
- Better suited for team development
- Cleaner build processes
- Support for multi-package workspaces (future)

## Troubleshooting

### Frontend Won't Start
```bash
cd frontend
rm -rf node_modules package-lock.json
npm install
npm start
```

### Backend Connection Issues
- Verify backend is running on correct port
- Check `REACT_APP_API_URL` in frontend `.env`
- Ensure CORS is configured in backend

### Build Failures
- Clear cache: `rm -rf frontend/node_modules frontend/build backend/node_modules`
- Reinstall: `npm install` in both directories
- Check Node version: `node --version` (should be 14+)

## Support

For issues related to:
- **Frontend** - Check `frontend/` and related documentation
- **Backend** - Check `backend/README.md`
- **Build/Deploy** - Check root-level documentation
- **Features** - Check feature guides in root directory

## Next Steps

1. Update build scripts to reference correct paths
2. Update CI/CD pipelines for monorepo structure
3. Document any external service integrations
4. Create development setup guide for new team members
5. Consider workspace tooling (Lerna, Turborepo) if expanding further
