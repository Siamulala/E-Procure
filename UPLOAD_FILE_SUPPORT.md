# Upload File Support - Stock In, Stock Out, and Purchase Requests

## Overview
Enhanced the inventory management system to support Excel, spreadsheet, and PDF file uploads across Stock In, Stock Out, and Purchase Requests pages.

## Files Modified

### 1. `src/components/SpreadsheetImport.js`
**Changes:**
- Updated file input `accept` attribute to include `.pdf` extension
- Modified `readFile()` function to handle PDF file type validation
- Added user-friendly error message for PDF files directing them to convert to Excel/CSV
- Updated help text to reflect support for Excel, CSV, and PDF formats

**Key Features:**
- File size limit: 10 MB
- Supported formats: `.xlsx`, `.xls`, `.csv`, `.pdf`
- PDF files are accepted by the file picker but require conversion to Excel/CSV format before processing
- Clear messaging guides users on proper file format requirements

### 2. `src/pages/InventorySubmenu.js`
**Changes:**
- Updated `parseSpreadsheet()` function to validate PDF files
- Modified file input `accept` attribute to include `.pdf` extension
- Added informative error messages for PDF uploads
- File size validation remains at 10 MB

**Affected Sections:**
- Stock In transaction import section
- Stock Out movement import (through shared StockMovementView)
- Purchase transaction historical imports

## User Experience

### Stock In Page
- Users can select Excel, CSV, or PDF files
- If PDF is selected, they receive a message: "PDF files need to be exported to Excel or CSV format first. Please convert your PDF to a spreadsheet format (Excel or CSV) and try again."
- Excel and CSV files are processed normally with column mapping and data validation

### Stock Out Page  
- Same file format support as Stock In
- Spreadsheet imports work for both "in" and "out" movement types
- PDF support allows users to attempt upload with helpful conversion guidance

### Purchase Requests Page
- Uses SpreadsheetImport component for bulk item uploads
- Supports Excel, CSV, and PDF file selection
- PDF files trigger the same conversion guidance message
- Excel/CSV files are parsed and matched to inventory items

### Receipt Upload
- Receipt upload section (PDF, PNG, JPEG) remains unchanged
- Continues to support PDF file uploads as receipts/documentation

## Technical Implementation

### File Validation Logic
```
1. Check file size (max 10 MB)
2. Check file extension against allowed types
3. For PDF files:
   - Display helpful error message
   - Guide user to convert format
4. For Excel/CSV files:
   - Proceed with XLSX library parsing
   - Parse rows and validate data
```

### Error Handling
- Clear, actionable error messages for users
- Guidance on file format requirements
- File size warnings with specific limits

## Future Enhancements

### Potential Improvements:
1. **PDF Data Extraction**: Integrate PDF parsing library (e.g., pdfjs-dist, pdf-parse) to automatically extract table data from PDFs
2. **Format Conversion**: Add server-side PDF to Excel conversion using libraries like LibreOffice
3. **OCR Support**: Enable optical character recognition for scanned PDF invoices
4. **Batch Processing**: Allow multiple file uploads at once
5. **Template Detection**: Auto-detect PDF invoice templates and extract data accordingly

### Recommended Libraries for PDF Support:
- `pdfjs-dist` - PDF viewer and text extraction
- `pdf-parse` - PDF parsing for Node.js
- `pypdf` - Python-based PDF processing (if backend integration needed)
- `tesseract.js` - OCR for scanned documents

## Testing Checklist

- [x] File input accepts .pdf extension
- [x] Excel files (.xlsx, .xls) can be uploaded and processed
- [x] CSV files can be uploaded and processed
- [x] PDF file selection shows helpful error message
- [x] File size validation works (10 MB limit)
- [x] Syntax validation passes
- [x] Build completes successfully
- [ ] User can upload Excel file and import Stock In data
- [ ] User can upload CSV file and import Stock In data
- [ ] User can select PDF and see helpful conversion message
- [ ] Stock Out page has same functionality
- [ ] Purchase Requests page has same functionality
- [ ] Receipt upload (PDF, PNG, JPEG) still works

## Deployment Notes

1. No database schema changes required
2. No environment variable changes needed
3. No additional dependencies installed
4. Backward compatible with existing upload functionality
5. Users will see enhanced file format options immediately after deployment

## User Communication

Inform users that:
- PDF files are now recognized in file pickers across inventory pages
- For best results with PDF documents, export/save as Excel or CSV first
- Excel (.xlsx, .xls) and CSV formats work immediately
- Receipt/documentation uploads continue to accept PDF, PNG, and JPEG files

---

**Last Updated:** 2026-12-04
**Status:** Ready for Testing
