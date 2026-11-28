# E-Procure

This project is separated into two folders:

- **`frontend/`** — React application (Create React App)
- **`backend/`** — Backend services (FastAPI/Alwen API + Node/Express)

## Folder Structure

```
e-procure/
├── frontend/              # React frontend application
│   ├── package.json       # Frontend dependencies & scripts
│   ├── src/               # React source code
│   ├── public/            # Static assets
│   ├── Dockerfile         # Frontend container image
│   └── .env.example       # Frontend environment variables
│
├── backend/               # Backend services
│   ├── api/               # FastAPI (Alwen) backend
│   │   ├── alwen/         # Python package
│   │   ├── requirements.txt
│   │   └── ...
│   ├── server.js          # Node/Express backend
│   ├── package.json       # Node backend dependencies
│   ├── .env               # Backend environment variables
│   └── ...
│
├── docker-compose.yml     # Multi-service orchestration
├── .env.example           # Root environment variables
└── README.md
```

This project was bootstrapped with [Create React App](https://github.com/facebook/create-react-app).

## Available Scripts

In the project directory, you can run:

### `npm start`

Runs the app in the development mode.\
Open [http://localhost:3000](http://localhost:3000) to view it in your browser.

The page will reload when you make changes.\
You may also see any lint errors in the console.

### `npm test`

Launches the test runner in the interactive watch mode.\
See the section about [running tests](https://facebook.github.io/create-react-app/docs/running-tests) for more information.

### `npm run build`

Builds the app for production to the `build` folder.\
It correctly bundles React in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.\
Your app is ready to be deployed!

See the section about [deployment](https://facebook.github.io/create-react-app/docs/deployment) for more information.

### `npm run eject`

**Note: this is a one-way operation. Once you `eject`, you can't go back!**

If you aren't satisfied with the build tool and configuration choices, you can `eject` at any time. This command will remove the single build dependency from your project.

Instead, it will copy all the configuration files and the transitive dependencies (webpack, Babel, ESLint, etc) right into your project so you have full control over them. All of the commands except `eject` will still work, but they will point to the copied scripts so you can tweak them. At this point you're on your own.

You don't have to ever use `eject`. The curated feature set is suitable for small and middle deployments, and you shouldn't feel obligated to use this feature. However we understand that this tool wouldn't be useful if you couldn't customize it when you are ready for it.

## Quick Start with Docker Compose

From the repository root:

```powershell
# Copy environment files
Copy-Item .env.example .env
Copy-Item frontend\.env.example frontend\.env

# Edit .env with your passwords and keys, then:
docker compose up --build
```

Services:
- **Frontend**: http://localhost:3000
- **FastAPI (Alwen API)**: http://localhost:8000 (docs at /docs)
- **Node/Express Backend**: http://localhost:5000

## Frontend Development

```powershell
cd frontend
npm install
npm start
```

Runs the app in development mode at http://localhost:3000.

## Backend Development

### FastAPI (Alwen API)

```powershell
cd backend/api
py -3.11 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
Copy-Item .env.example .env
alembic upgrade head
python -m alwen.seed
uvicorn alwen.main:app --reload
```

See [backend/api/README.md](./backend/api/README.md) for full details.

### Node/Express Backend

```powershell
cd backend
npm install
npm start
```

See [backend/README.md](./backend/README.md) for full details.

## Environment Variables

### Root (`.env`)
- `POSTGRES_PASSWORD` — PostgreSQL password for Docker Compose
- `REACT_APP_ALWEN_API_URL` — FastAPI backend URL (default: http://localhost:8000)
- `ALWEN_PASSWORD_RESET_KEY` — Shared key for API password resets
- Plus all FastAPI/QBO/SMTP settings

### Frontend (`frontend/.env`)
- `REACT_APP_ALWEN_API_URL` — FastAPI backend URL
- `PORT` — React dev server port (default: 3000)

### Backend (`backend/.env`)
- `DATABASE_URL` — FastAPI database connection string
- `ALWEN_CORS_ORIGINS` — Allowed CORS origins
- `PORT` — Node/Express server port (default: 5000)
- `MONGODB_URI` — MongoDB connection string
- Plus SMTP, SMS, QBO settings

## Learn More

You can learn more in the [Create React App documentation](https://facebook.github.io/create-react-app/docs/getting-started).

To learn React, check out the [React documentation](https://reactjs.org/).

### Code Splitting

This section has moved here: [https://facebook.github.io/create-react-app/docs/code-splitting](https://facebook.github.io/create-react-app/docs/code-splitting)

### Analyzing the Bundle Size

This section has moved here: [https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size](https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size)

### Making a Progressive Web App

This section has moved here: [https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app](https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app)

### Advanced Configuration

This section has moved here: [https://facebook.github.io/create-react-app/docs/advanced-configuration](https://facebook.github.io/create-react-app/docs/advanced-configuration)

### Deployment

This section has moved here: [https://facebook.github.io/create-react-app/docs/deployment](https://facebook.github.io/create-react-app/docs/deployment)

### `npm run build` fails to minify

This section has moved here: [https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify](https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify)

## Alwen system migration

The existing React/Express app is being migrated in phases. Phase 1 adds the SQLAlchemy schema, Alembic setup, reference seeds, and Excel import staging under [`api/`](./api/). Phase 2 adds authenticated purchase-request approval/conversion, purchase-order receiving, weighted-average stock balances, and the stock ledger. Phase 3 adds filtered analytics, quote/price comparisons, stock alerts, and CSV export for purchase-order commitments. See [the API README](./api/README.md) for setup, account creation, and workflow usage.

The Alwen React workspace connects to the FastAPI service when `REACT_APP_ALWEN_API_URL` is set; otherwise the legacy browser-local app remains available. The uploaded workbook is available, but workbook-specific importer reconciliation remains deferred.

## Appearance

In **Settings > Appearance**, choose from blue, dark blue, green, purple, teal, orange, red, pink and slate themes. The choice colors navigation, the page background and cards. Charts retain their original colors unless a color needs adjustment for contrast. The choice is saved separately for each signed-in account on this browser and does not sync to other devices.

Settings also provides browser-local profile editing and password changes under **Account** and **Privacy**, and font, company logo and contrast preferences under **Appearance** and **Accessibility**. The logo is used in navigation and generated documents. API account profiles cannot currently be edited here; API passwords use the sign-in reset flow. The Language section currently supports English only; Kiswahili translation is not yet available.

## Browser-local spreadsheet import

On Inventory Stock, use **Actions > Upload spreadsheet** to review purchased Stock In from an Excel or CSV file. Choose the worksheet, header row, and column mappings; correct the values and exclude unwanted rows before recording. Item names/SKUs and supplier names are matched case-insensitively to existing records or created automatically. New items use the imported name or SKU for both fields, the first receipt's UOM and unit cost, and a zero reorder level; new suppliers have no contact or payment details until edited. Duplicate existing names or archived items require correction before import. Receipt dates must be `YYYY-MM-DD`. Recording adjusts stock and includes purchased receipts in dashboard analysis; importing the same file again creates duplicate receipts.

On the browser-local Inventory Stock page, users with Stock In access can choose **Actions > Add item** to create a new item and record its opening stock receipt, or select an existing item and receive stock in its main unit. Mark the receipt as purchased and choose a supplier when appropriate; otherwise it is recorded as another receipt. Use Stock In to receive an existing item in another unit. In the API-backed Stock page, authorized users can add an item with **Add item**; it starts at zero stock until a receipt or adjustment is recorded.

In browser-local mode, an administrator can delete another local user under **Settings > Manage Users**. The signed-in account cannot be deleted. This does not delete API accounts; browser-local users and API users are stored separately.

The browser-local Dashboard's **Year** and **Period** selectors filter purchase summaries, charts, insights and inventory records by Stock In date. Choose **Annual** for the whole year or a month for that month's data. The supplier selector under **Supplier expenditure** also filters the whole dashboard, including prior-year comparisons; its bar chart and monthly values show the selected supplier's purchase spend across the selected period. Open **Supplier inventory records** to see the purchased items, quantities and costs behind that expenditure. Choose **All suppliers** to clear that filter. Expenditure cards show total purchases and totals for Xpon routers, ADSS cables and Drop cables; the item donut compares the three item groups. Card amounts are rounded to whole shillings for display. Previous-year comparisons start with 2026 data and appear only when the corresponding period has recorded purchases. These figures are not payments or unreceived purchase orders; historical unlinked transactions are excluded.

Supplier filtering groups receipts by supplier ID, including renamed and archived suppliers. Older receipts without an ID are matched by name only when the match is unique; ambiguous or unmatched names appear as unlinked options.

The **Monthly material purchase** line chart shows purchased Stock In expenditure by month. Its material dropdown filters only this chart; the dashboard's Year, Period and supplier selectors also apply. Material IDs distinguish similarly named items, while older receipts without an item ID are listed separately as unlinked.

Every reviewed Stock In row needs an item, quantity, UOM, receipt date, supplier and unit cost. If a row cannot be recorded, its error appears beside the recording button; correct it and try again. No rows are saved until the whole batch is valid.

Units such as pcs, rolls, reels, pairs and packets are normalized. When a receipt uses a unit without a known conversion, confirm it to keep a separate balance instead of treating it as the item's main unit. In **Actions > Configure cable length** on Inventory Stock, Stock In or Stock Out, choose the item and cable type: ADSS defaults to 4,000 m per roll and drop cable to 2,000 m per reel. Confirm or change the length before saving. Stock Out can then issue metres or kilometres and shows the remaining package and length balance. A length already used for converted movements cannot be changed without reconciling its history. Stock value and reorder indicators cover the main unit only, not separate balances.

On the browser-local Inventory Stock report, category, quantity and UOM are shown for each receipt. Select a category to filter receipts and their purchased value. Select one receipt and choose **Actions > Edit**, or select one or more receipts and choose **Delete**. These actions require Stock In access, adjust the stock balance and purchase analytics, and cannot make stock negative. Purchase-order receipts cannot be changed independently of their order.

On browser-local record registers with an **Actions** menu, select one or more rows and choose **Save selected as PDF** to download their details without using the browser's print dialog. This creates a register extract, not a purchase-order document; use **Documents** for formatted purchase orders.

Manage categories on Stock In, Items, or through **Actions > Manage categories** on Inventory Stock. Choose a category when recording a receipt or creating an item; existing items default to their item category. Renaming updates inventory items and history. Deleting a category moves its items and history to a selected replacement after confirmation; stock quantities and values remain unchanged. General Materials is the permanent default category. On Inventory Stock, you can also assign a category to one selected receipt, including purchase-order receipts. The Dashboard shows purchased receipt value by category for the selected year.

On the browser-local Suppliers page, email, phone number and address are optional when adding or editing a supplier. Select suppliers and choose **Actions > Delete** to remove them from the active list. Purchase orders, quotations, invoices, payments and stock history are preserved. Removed suppliers cannot be selected for new transactions; use **Restore** under Removed suppliers to make one available again.

In the browser-local Purchase Orders page, choose a supplier in the register to see its orders and item lines, including received orders; choose **All suppliers** to see every order. The register CSV export follows this filter. In the create form, selecting a supplier shows its contact details and terms; use **Add another item** to create an order with multiple lines. Purchase-order documents use the supplier's current contact details. To issue some lines from a pending order separately, choose **Select items**, select the lines and create a new PO. The selected lines move to a new PO number for the same supplier; the remaining lines stay on the original. Quotation references are retained on both orders. Previously shared copies of the original will no longer match; orders linked to supplier invoices cannot be split. Select the new order and use **Documents** to print or download it.

Procurement can select one PO in the register and choose **Actions > Edit**, including for received and quotation-linked orders. Choosing Edit for the current PO returns to its form; switching to another PO requires confirmation before discarding unsaved changes. For received orders, saving reconciles linked receipts and stock; changes that would make stock negative, or orders with missing or ambiguous receipt history, must be reconciled separately. Linked invoice numbers, dates and totals can be edited with the PO; payments remain unchanged and invoice totals cannot be reduced below payments already recorded. Changing supplier updates linked invoices and removes the quotation link. Status remains visible in the register but is omitted from printed and exported PO documents.

**Actions > Delete** confirms before deleting selected POs, their linked supplier invoices and payment history, and quotations not used by another PO. Received stock and receipt history are reversed; deletion is blocked if receipts are missing or ambiguous, or the reversal would make stock negative. Shared quotations remain in place.

Requesters can use the same action on Purchase Requests to load spreadsheet lines into one editable request. Quantities are converted to the item's stock unit when units are compatible; the request is not submitted until the user submits the form.

Spreadsheets are processed locally using header matching, not AI or OCR. PDF and image extraction and spreadsheet import in the API-backed workspace are not supported by this workflow.
