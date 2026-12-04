# E-Procure Feature Testing Guide

**Date**: 2026-12-04  
**Version**: 1.0  
**Status**: Ready for QA Testing

---

## 🎯 Testing Overview

This guide provides step-by-step testing procedures for the three new features:
1. Password Reset for Local Users
2. Category Auto-Assign Tool  
3. Expenditure by Category Percentages

Each test section includes:
- Prerequisites
- Step-by-step instructions
- Expected results
- Pass/Fail criteria
- Notes and edge cases

---

## Test Environment Setup

### Prerequisites
- E-Procure application running locally or deployed
- Browser: Chrome, Firefox, Safari, or Edge (latest version)
- Test data loaded (default inventory items and purchase orders)
- Developer console accessible (F12)

### Test Users
- **Local User**: 
  - Email: `demo@eprocure.local`
  - Password: `Demo123!`
- **API User** (if backend configured):
  - Email: `api@example.com`
  - Password: (as configured)

### Test Data
Default items in system:
- ITM-1: 24-Core Fiber Optic Cable (Fiber Optics)
- ITM-2: 12V Battery (Power & Backup)
- ITM-3: Rack Switch (Networking Hardware)
- ITM-4: Wi-Fi ONT Router (Customer Premises)
- ITM-5: Fiber Splitter (Fiber Optics)

---

## Feature 1: Password Reset Testing

### Test Case 1.1: Access Forgot Password Form

**Objective**: Verify "Forgot Password" link is accessible and functional

**Steps**:
1. Navigate to login page (e.g., http://localhost:3000/login)
2. Look for "Forgot Password?" link
3. Click the link
4. Observe form that appears

**Expected Result**:
- ✅ "Forgot Password?" link is visible and clickable
- ✅ Password reset form appears
- ✅ Form shows email input field
- ✅ For local accounts: Verification code field is **NOT visible**
- ✅ No console errors

**Pass Criteria**:
- Form displays correctly
- No JavaScript errors
- Appropriate form fields shown for account type

**Failed Result**:
- ❌ Link not visible
- ❌ Form doesn't appear
- ❌ Unexpected fields shown
- ❌ Console errors present

**Notes**:
- Verification code field visibility depends on `REACT_APP_ALWEN_API_URL` environment variable
- Local deployments should NOT show verification field

---

### Test Case 1.2: Reset Password for Local User

**Objective**: Verify local user can reset password using localStorage

**Setup**:
- Ensure no `REACT_APP_ALWEN_API_URL` is set (local mode)
- Logged out of application

**Steps**:
1. Go to login page
2. Click "Forgot Password?"
3. Enter email: `demo@eprocure.local`
4. Verify verification code field is NOT visible
5. Enter new password: `NewPass123!`
6. Confirm password: `NewPass123!`
7. Click "Reset Password" button
8. Wait for confirmation message
9. Observe redirected to login form
10. Try logging in with:
    - Email: `demo@eprocure.local`
    - Password: `NewPass123!`

**Expected Result**:
- ✅ Verification code field hidden (local account)
- ✅ Success message appears: "Password reset successfully!"
- ✅ Form shows password reset confirmation
- ✅ Redirected to login form
- ✅ Can login with new password
- ✅ Dashboard loads after login
- ✅ No console errors

**Pass Criteria**:
- All expected results match
- Login works with new password
- No errors in console

**Failed Result**:
- ❌ Verification code field visible
- ❌ Error message shown
- ❌ Can't login with new password
- ❌ Errors in console

**Notes**:
- New password stored in browser localStorage
- Clear browser cache will reset password
- Password case-sensitive

---

### Test Case 1.3: Password Reset Error Handling - Empty Fields

**Objective**: Verify validation of password reset form fields

**Steps**:
1. Go to login page
2. Click "Forgot Password?"
3. Leave email field empty
4. Click "Reset Password"
5. Observe validation message
6. Enter email, leave password empty
7. Click "Reset Password"
8. Observe validation message

**Expected Result**:
- ✅ Validation message for empty email: "Enter a valid email address"
- ✅ Validation message for empty password: "Enter a password"
- ✅ Form not submitted
- ✅ User remains on reset form

**Pass Criteria**:
- Proper validation messages shown
- Form prevents submission with empty fields

**Failed Result**:
- ❌ No validation messages
- ❌ Form submitted with empty fields
- ❌ Unexpected error messages

---

### Test Case 1.4: Password Reset Error Handling - Weak Password

**Objective**: Verify password strength validation

**Steps**:
1. Go to login page
2. Click "Forgot Password?"
3. Enter email: `demo@eprocure.local`
4. Enter weak password: `123` (too short)
5. Click "Reset Password"
6. Observe validation message

**Expected Result**:
- ✅ Validation message: "Password must be at least 8 characters"
- ✅ Form not submitted
- ✅ User remains on reset form

**Pass Criteria**:
- Password validation enforced
- Clear error message

**Failed Result**:
- ❌ No validation message
- ❌ Weak password accepted
- ❌ Unexpected errors

---

### Test Case 1.5: Browser Compatibility

**Objective**: Verify password reset works across browsers

**Steps**:
Repeat Test Case 1.2 in each browser:
1. Chrome (latest)
2. Firefox (latest)
3. Safari (latest)
4. Edge (latest)

**Expected Result**:
- ✅ All test cases pass in all browsers
- ✅ Responsive layout on all screen sizes
- ✅ No browser-specific errors

**Pass Criteria**:
- Password reset works identically across browsers

**Failed Result**:
- ❌ Feature broken in any browser
- ❌ Layout issues
- ❌ Browser-specific errors

---

## Feature 2: Category Auto-Assign Tool Testing

### Test Case 2.1: Access Category Auto-Assign Panel

**Objective**: Verify panel is accessible from inventory settings

**Steps**:
1. Login to application
2. Navigate to Settings (gear icon)
3. Go to Inventory section
4. Find Items subsection
5. Look for "Auto-Assign Item Categories" panel
6. Observe panel content

**Expected Result**:
- ✅ Panel visible under Items section
- ✅ Panel shows below "Category Manager" section
- ✅ Panel contains summary statistics
- ✅ Shows list of uncategorized items
- ✅ Shows conflicts if any exist
- ✅ Shows suggested changes
- ✅ No console errors

**Pass Criteria**:
- Panel is accessible and displays correctly
- All sections visible

**Failed Result**:
- ❌ Panel not found
- ❌ Panel doesn't load
- ❌ Missing sections
- ❌ Console errors

---

### Test Case 2.2: View Summary Statistics

**Objective**: Verify summary shows correct item counts

**Steps**:
1. Access Category Auto-Assign panel
2. Observe summary section showing:
   - Items by category (count)
   - Uncategorized items (count)
   - Categories with conflicts (count)
3. Note these numbers
4. Manually verify by:
   - Checking Items section in inventory
   - Counting items without category
   - Counting conflicts

**Expected Result**:
- ✅ Summary numbers match actual inventory state
- ✅ All categories listed with counts
- ✅ Totals add up correctly
- ✅ Numbers update if items added/removed

**Pass Criteria**:
- Summary statistics are accurate
- Numbers match actual data

**Failed Result**:
- ❌ Incorrect counts
- ❌ Outdated numbers
- ❌ Math doesn't add up

---

### Test Case 2.3: View Uncategorized Items

**Objective**: Verify list of uncategorized items displays correctly

**Steps**:
1. Access Category Auto-Assign panel
2. Find "Uncategorized Items" section
3. If uncategorized items exist:
   - Verify item names are listed
   - Verify item SKUs are shown
   - Verify count matches summary
4. If no uncategorized items:
   - Verify message: "No uncategorized items"

**Expected Result**:
- ✅ All uncategorized items listed
- ✅ Item details (name, SKU) visible
- ✅ List matches summary count
- ✅ Or appropriate "no items" message

**Pass Criteria**:
- Uncategorized items listed correctly
- Accurate count

**Failed Result**:
- ❌ Missing items
- ❌ Incorrect count
- ❌ Item details missing

---

### Test Case 2.4: View Category Conflicts

**Objective**: Verify conflict detection works

**Setup**:
- If conflicts don't exist in test data, create by:
  - Adding items with same description but different categories

**Steps**:
1. Access Category Auto-Assign panel
2. Find "Category Conflicts" section
3. For each conflict listed:
   - Verify item name shown
   - Verify current category listed
   - Verify suggested category shown

**Expected Result**:
- ✅ All conflicts detected and listed
- ✅ Current and suggested categories shown
- ✅ Or message if no conflicts exist
- ✅ Conflict details accurate

**Pass Criteria**:
- Conflict detection working
- Accurate conflict information

**Failed Result**:
- ❌ Conflicts not detected
- ❌ Incorrect suggestions
- ❌ Missing details

---

### Test Case 2.5: Apply Auto-Assign Changes

**Objective**: Verify applying suggested changes updates categories

**Setup**:
- Conflicts or uncategorized items exist
- Suggested changes visible

**Steps**:
1. Access Category Auto-Assign panel
2. Review suggested changes
3. Click "Apply Auto-Assign" button
4. Wait for confirmation message
5. Observe: "X items updated successfully"
6. Verify items now have assigned categories
7. Refresh page
8. Verify categories persisted

**Expected Result**:
- ✅ "Apply Auto-Assign" button is clickable
- ✅ Success message appears with count
- ✅ Items updated in real-time
- ✅ Items still have categories after page refresh
- ✅ No console errors
- ✅ Suggested changes list cleared

**Pass Criteria**:
- Changes applied successfully
- Persistence verified
- No errors

**Failed Result**:
- ❌ Button doesn't work
- ❌ Error message shown
- ❌ Categories not updated
- ❌ Changes lost after refresh

---

### Test Case 2.6: Keyword Extraction Accuracy

**Objective**: Verify algorithm correctly identifies similar items

**Setup**:
- Items with similar names but different categories:
  - "Gigabit Switch" (category: Networking)
  - "Switch Gigabit" (category: Hardware)
  - "Network Switch" (category: Uncategorized)

**Steps**:
1. Access Category Auto-Assign panel
2. Check conflicts section
3. Verify all similar switches grouped together
4. Check suggested category

**Expected Result**:
- ✅ All similar items grouped together
- ✅ Conflicts detected between different categories
- ✅ Suggestion shows most common category
- ✅ Algorithm handles name variations

**Pass Criteria**:
- Similarity detection accurate
- Grouping correct

**Failed Result**:
- ❌ Similar items not grouped
- ❌ Missed some conflicts
- ❌ Wrong suggestions

---

### Test Case 2.7: Edge Cases

**Objective**: Verify handling of edge cases

**Test Cases**:

**7a. All items already categorized**
- Steps: Create new inventory with all items categorized
- Expected: "No conflicts found" message
- Result: ✅ Pass / ❌ Fail

**7b. Many items with same description**
- Steps: Create 10+ items with identical descriptions but different categories
- Expected: All grouped and conflicted
- Result: ✅ Pass / ❌ Fail

**7c. Items with special characters**
- Steps: Create items with names like "10x1-KB/s Cable (Fiber)"
- Expected: Keywords extracted correctly, normalized
- Result: ✅ Pass / ❌ Fail

**7d. Very long item names**
- Steps: Create items with 100+ character names
- Expected: Display and analysis works
- Result: ✅ Pass / ❌ Fail

**7e. Items with numbers only**
- Steps: Create items named "1000" or "2026-12"
- Expected: Handled without errors
- Result: ✅ Pass / ❌ Fail

---

## Feature 3: Expenditure by Category Percentages Testing

### Test Case 3.1: Access Expenditure Dashboard

**Objective**: Verify expenditure chart displays with percentages

**Steps**:
1. Login to application
2. Navigate to Dashboard
3. Find "Purchase expenditure by category" section
4. Observe pie chart and detail table

**Expected Result**:
- ✅ Pie chart visible showing categories
- ✅ Chart segments in different colors
- ✅ Detail table below chart
- ✅ Table has columns: Category, Total, Percentage
- ✅ No console errors

**Pass Criteria**:
- Dashboard loads correctly
- All chart elements present
- Table has percentage column

**Failed Result**:
- ❌ Chart not visible
- ❌ Table missing percentage column
- ❌ Console errors

---

### Test Case 3.2: Verify Pie Chart Data

**Objective**: Verify pie chart segments represent correct data

**Setup**:
- Purchase orders with status "Received" exist
- Items have assigned categories

**Steps**:
1. Access expenditure dashboard
2. Note visible pie chart
3. Mentally sum category totals (or calculate)
4. Verify percentages add up to ~100%

**Example**:
- Networking: 45%
- Fiber: 35%
- Power: 15%
- CPE: 5%
- Total: 100% ✓

**Expected Result**:
- ✅ Chart segments proportional to actual spending
- ✅ Percentages total ~100% (±0.1% acceptable)
- ✅ Largest category has largest segment
- ✅ Correct colors used

**Pass Criteria**:
- Chart data accurate
- Visual representation correct

**Failed Result**:
- ❌ Segments don't match data
- ❌ Percentages way off
- ❌ Visuals misleading

---

### Test Case 3.3: Hover Tooltip Test

**Objective**: Verify tooltip shows amount and percentage

**Steps**:
1. Access expenditure dashboard
2. Hover over pie chart segment
3. Observe tooltip that appears
4. Check displayed information:
   - Category name
   - Amount (e.g., "KSh 252,000")
   - Percentage (e.g., "45.5%")
5. Move to different segment
6. Verify tooltip updates

**Expected Result**:
- ✅ Tooltip appears on hover
- ✅ Tooltip shows category name (bold)
- ✅ Tooltip shows formatted amount: "KSh XXX,XXX"
- ✅ Tooltip shows percentage: "XX.X%"
- ✅ Tooltip updates for each segment
- ✅ Tooltip properly positioned

**Example Tooltip**:
```
╔─────────────────────────────╗
║ Networking Hardware         ║
║ Amount: KSh 252,000         ║
║ Percentage: 45.5%           ║
╚─────────────────────────────╝
```

**Pass Criteria**:
- Tooltip displays correctly
- All information accurate
- Proper formatting

**Failed Result**:
- ❌ No tooltip appears
- ❌ Missing information
- ❌ Incorrect values
- ❌ Formatting issues

---

### Test Case 3.4: Detail Table Percentage Column

**Objective**: Verify detail table shows percentages correctly

**Steps**:
1. Access expenditure dashboard
2. Scroll to detail table (Category values)
3. Examine table columns:
   - Column 1: Category name
   - Column 2: Total amount
   - Column 3: Percentage
4. For each row:
   - Verify percentage value
   - Verify formatting (XX.X%)
   - Verify right-alignment
5. Check total row: should show 100.0%

**Expected Table Format**:
```
┌─────────────────────────────────────────┐
│ Category     │ Total        │ Percentage │
├─────────────────────────────────────────┤
│ Networking   │ KSh 252,000  │      45.5% │
│ Fiber Optics │ KSh 196,500  │      35.4% │
│ Power        │ KSh 83,600   │      15.1% │
│ CPE          │ KSh 27,900   │       5.0% │
├─────────────────────────────────────────┤
│ TOTAL        │ KSh 560,000  │     100.0% │
└─────────────────────────────────────────┘
```

**Expected Result**:
- ✅ Percentage column present
- ✅ All percentages calculated correctly
- ✅ Percentages right-aligned
- ✅ Percentages bold/emphasized
- ✅ Total row shows 100.0%
- ✅ Format: XX.X% (1 decimal place)

**Pass Criteria**:
- Table displays correctly
- Percentages accurate
- Proper formatting

**Failed Result**:
- ❌ Percentage column missing
- ❌ Incorrect calculations
- ❌ Formatting issues
- ❌ Total ≠ 100%

---

### Test Case 3.5: Percentage Accuracy Verification

**Objective**: Verify percentage calculations are mathematically correct

**Setup**:
- Known purchase order data with specific amounts

**Example Data**:
- Networking: 252,000
- Fiber: 196,500
- Power: 83,600
- CPE: 27,900
- Annual Total: 560,000

**Calculations** (verify these):
- Networking: (252,000 ÷ 560,000) × 100 = 45.0%
- Fiber: (196,500 ÷ 560,000) × 100 = 35.08% ≈ 35.1%
- Power: (83,600 ÷ 560,000) × 100 = 14.93% ≈ 15.0% (may round differently)
- CPE: (27,900 ÷ 560,000) × 100 = 4.98% ≈ 5.0%

**Steps**:
1. Access expenditure dashboard
2. Note displayed percentages
3. Calculate expected percentages manually
4. Compare

**Expected Result**:
- ✅ Displayed percentages match calculations (±0.1% acceptable)
- ✅ Rounding is consistent
- ✅ Total ≈ 100%

**Pass Criteria**:
- Calculations accurate
- Acceptable rounding

**Failed Result**:
- ❌ Percentages significantly off
- ❌ Inconsistent rounding
- ❌ Total far from 100%

---

### Test Case 3.6: Empty/No Data States

**Objective**: Verify handling when no expenditure data exists

**Setup**:
- Delete all purchase orders with status "Received"
- Or access dashboard for new company with no POs

**Steps**:
1. Access expenditure dashboard
2. Find expenditure section
3. Observe handling

**Expected Result**:
- ✅ Chart shows "No data available" or similar message
- ✅ Table shows no rows
- ✅ Or chart shows empty state gracefully
- ✅ No errors or broken layout

**Pass Criteria**:
- Empty state handled gracefully

**Failed Result**:
- ❌ Chart broken
- ❌ Error messages shown
- ❌ Errors in console

---

### Test Case 3.7: Responsive Design

**Objective**: Verify chart and table work on different screen sizes

**Steps**:
1. Access expenditure dashboard on desktop (1920x1080)
2. Verify chart and table display correctly
3. Resize browser to tablet size (768x1024)
4. Verify responsive layout
5. Resize to mobile size (375x667)
6. Verify mobile layout works

**Expected Result**:
- ✅ Desktop: Full table with all columns visible
- ✅ Tablet: Table stacked, chart adjusted
- ✅ Mobile: Chart stacked vertically
- ✅ All text readable
- ✅ No horizontal scrolling needed
- ✅ Tooltip/interaction still works

**Pass Criteria**:
- Responsive on all screen sizes
- Usable on mobile

**Failed Result**:
- ❌ Layout broken on any size
- ❌ Text unreadable
- ❌ Requires horizontal scroll
- ❌ Unusable on mobile

---

### Test Case 3.8: Browser Compatibility

**Objective**: Verify percentages work across browsers

**Steps**:
Repeat Test Case 3.2-3.5 in each browser:
1. Chrome (latest)
2. Firefox (latest)
3. Safari (latest)
4. Edge (latest)

**Expected Result**:
- ✅ All test cases pass in all browsers
- ✅ Chart renders correctly
- ✅ Tooltip works properly
- ✅ No browser-specific errors

**Pass Criteria**:
- Works identically across browsers

**Failed Result**:
- ❌ Feature broken in any browser
- ❌ Tooltip doesn't work
- ❌ Formatting issues

---

## Integration Testing

### Test Case I.1: All Features Together

**Objective**: Verify features work without interfering with each other

**Steps**:
1. Reset password for local user (Feature 1)
2. Navigate to auto-assign tool (Feature 2)
3. Apply category changes
4. Navigate to dashboard (Feature 3)
5. Verify expenditure percentages updated

**Expected Result**:
- ✅ All features work in sequence
- ✅ Category changes reflected in expenditure
- ✅ No cross-feature issues
- ✅ No console errors

**Pass Criteria**:
- Seamless integration
- No conflicts between features

---

### Test Case I.2: Performance

**Objective**: Verify features don't significantly impact performance

**Setup**:
- Large dataset (500+ items, 100+ POs)

**Steps**:
1. Access auto-assign panel (should load <2 seconds)
2. Click apply changes (should complete <5 seconds)
3. Access expenditure dashboard (should load <3 seconds)
4. Hover over pie chart segments (should respond <200ms)

**Expected Result**:
- ✅ All operations complete within acceptable time
- ✅ No freezing or lag
- ✅ Smooth interaction

**Pass Criteria**:
- Performance acceptable
- No noticeable delays

**Failed Result**:
- ❌ Slow loading
- ❌ Lag or freezing
- ❌ Timeout errors

---

## Regression Testing

### Critical Existing Features to Verify

After testing new features, verify existing functionality still works:

**1. Login Flow**
- [ ] Regular login works
- [ ] Invalid credentials rejected
- [ ] Session persists
- [ ] Logout clears session

**2. Inventory Management**
- [ ] Can add new items
- [ ] Can edit items
- [ ] Can delete items
- [ ] Can view inventory list

**3. Purchase Orders**
- [ ] Can create POs
- [ ] Can edit POs
- [ ] Can receive POs
- [ ] Status transitions work

**4. Dashboard**
- [ ] All charts display
- [ ] Data updates correctly
- [ ] No console errors

**5. Reports**
- [ ] Can generate reports
- [ ] Export works (PDF, CSV)
- [ ] Formatting correct

---

## Test Results Summary

### Test Execution Log

| Test Case | Status | Notes | Date |
|-----------|--------|-------|------|
| 1.1 | ✅ / ❌ | | |
| 1.2 | ✅ / ❌ | | |
| 1.3 | ✅ / ❌ | | |
| 1.4 | ✅ / ❌ | | |
| 1.5 | ✅ / ❌ | | |
| 2.1 | ✅ / ❌ | | |
| 2.2 | ✅ / ❌ | | |
| 2.3 | ✅ / ❌ | | |
| 2.4 | ✅ / ❌ | | |
| 2.5 | ✅ / ❌ | | |
| 2.6 | ✅ / ❌ | | |
| 2.7 | ✅ / ❌ | | |
| 3.1 | ✅ / ❌ | | |
| 3.2 | ✅ / ❌ | | |
| 3.3 | ✅ / ❌ | | |
| 3.4 | ✅ / ❌ | | |
| 3.5 | ✅ / ❌ | | |
| 3.6 | ✅ / ❌ | | |
| 3.7 | ✅ / ❌ | | |
| 3.8 | ✅ / ❌ | | |
| I.1 | ✅ / ❌ | | |
| I.2 | ✅ / ❌ | | |

### Overall Summary

**Total Tests**: 22  
**Passed**: __  
**Failed**: __  
**Blocked**: __  
**Pass Rate**: ___%

**Recommendation**: 
- [ ] ✅ Ready for Production
- [ ] ⚠️ Minor Issues - Deploy with caution
- [ ] ❌ Blocking Issues - Hold deployment

**Notes**:  
_______________________

---

## Troubleshooting During Tests

### Common Issues & Solutions

**Issue**: "TypeError: autoAssignItemCategories is not a function"
- **Cause**: Function not exposed in InventoryContext
- **Solution**: Check InventoryContext.js exports function in value object
- **Verification**: See line ~1690 of InventoryContext.js

**Issue**: Verification code field appears unexpectedly
- **Cause**: REACT_APP_ALWEN_API_URL environment variable set
- **Solution**: Unset variable for local testing or implement backend endpoints
- **Verification**: Check `.env` file, should be blank or not set

**Issue**: Pie chart shows "NaN" or no data
- **Cause**: No purchase orders with status "Received"
- **Solution**: Create and receive purchase orders first
- **Verification**: Go to Inventory > Purchase Orders, ensure some are "Received"

**Issue**: Auto-assign finds no conflicts
- **Cause**: All items properly categorized
- **Solution**: This is normal! Create test data with conflicts if needed
- **Verification**: Check if any items are truly uncategorized

**Issue**: Percentage doesn't add up to 100%
- **Cause**: Floating-point rounding (normal)
- **Solution**: This is acceptable - difference should be <0.1%
- **Verification**: Manual calculation confirms values

---

## Approval Sign-Off

**Tested By**: ___________________  
**Date**: ___________________  
**Result**: ✅ Pass / ⚠️ Conditional Pass / ❌ Fail  

**Approved For Production**: ✅ Yes / ❌ No  

**Comments**:  
_________________________________

---

**Document Version**: 1.0  
**Last Updated**: 2026-12-04  
**Next Review**: After QA testing completion
