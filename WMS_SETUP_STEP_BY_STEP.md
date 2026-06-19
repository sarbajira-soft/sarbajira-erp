# Sarbajira WMS — Step by Step Setup Guide

This guide follows the exact UI you see in ERPNext. Every field is listed in the order it appears on screen.

---

## What ERPNext Already Created For You

When you ran the setup wizard, these were auto-created. You do NOT need to create them:

| Already Exists | Where to Verify |
|---|---|
| UOM: Nos, Kg, Box, Meter, Liter, etc. | `Stock → UOM` |
| Item Groups: Products, Raw Material, Services | `Stock → Item Group` |
| Supplier Groups: Local, Distributor, Raw Material | `Buying → Supplier Group` |
| Customer Groups: Commercial, Individual, Government | `Selling → Customer Group` |
| Territories: India, Rest Of The World | `Selling → Territory` |
| Price Lists: Standard Buying, Standard Selling | `Selling → Price List` |
| Warehouse: Stores (one default) | `Stock → Warehouse` |

---

## Setup Order (Must Follow This Sequence)

```
Step 1  → Company
Step 2  → Stock Settings
Step 3  → Warehouses (tree structure)
Step 4  → Quality Inspection Parameters  ← create EACH parameter first
Step 5  → Quality Inspection Template    ← then link parameters here
Step 6  → Item (Brake Liner BL001)
Step 7  → Item Price
Step 8  → Supplier
Step 9  → Supplier Address
Step 10 → Customer
Step 11 → Customer Address
Step 12 → Putaway Rule
```

---

## Step 1 — Company

**Go to:** `Accounting → Company → New`

You will see this form:

| Field on Screen | What to Type | Notes |
|---|---|---|
| Company Name | `Sarbajira WMS` | Main company name |
| Abbreviation | `SWM` | Short code, auto-suggested — you can keep it |
| Default Currency | `INR` | Type INR and select |
| Country | `India` | Type India and select |
| Tax ID | *(your GSTIN number)* | Optional for now |

Leave everything else as is. Click **Save**.

> After saving, ERPNext will auto-create a full Chart of Accounts for India. This is normal — do not delete or change those accounts.

---

## Step 2 — Stock Settings

**Go to:** `Stock → Stock Settings`

Stock Settings has 7 tabs across the top:
`Defaults | Stock Validations | Serial & Batch Item | Stock Reservation | Quality | Stock Planning | Stock Closing`

Go through each tab below and change only the fields listed.

---

### Tab: Defaults

This is the tab you see first when you open Stock Settings.

| Field on Screen | Set To | Notes |
|---|---|---|
| Item Naming By | `Item Code` | We will type BL001 ourselves |
| Default Item Group | `Products` | Already set — leave as is |
| Default Stock UOM | `Nos` | Already set — leave as is |
| Default Warehouse | *(leave blank for now)* | Will fill in after Step 3 |
| Sample Retention Warehouse | *(leave blank)* | Not needed |
| Default Valuation Method | `FIFO` | Already set from screenshot — leave as is |
| Over Delivery/Receipt Allowance (%) | `0` | No over-receiving allowed |
| Action If Quality Inspection Is Not Submitted | `Stop` | Blocks GRN if QC not done |
| Show Barcode Field in Stock Transactions | ✅ Tick | Shows barcode on item forms |
| Auto Insert Item Price If Missing | ❌ Untick | |
| Allow Negative Stock | ❌ Untick | Stock cannot go below 0 |
| Action If Quality Inspection Is Rejected | `Stop` | Blocks transaction if QC fails |

---

### Tab: Stock Reservation

Click the **Stock Reservation** tab at the top.

| Field on Screen | Set To | Notes |
|---|---|---|
| Enable Stock Reservation | ✅ Tick | Reserves stock against Sales Orders |
| Allow Partial Reservation | ✅ Tick | Allows partial qty reservation |
| Pick Serial / Batch Based On | `FIFO` | Oldest stock picked first |
| Auto Reserve Serial and Batch Nos | ✅ Tick | |

Leave all other fields in this tab as default.

---

### Tab: Quality

Click the **Quality** tab at the top.

| Field on Screen | Set To | Notes |
|---|---|---|
| Allow to Make Quality Inspection after Purchase / Delivery | ❌ Untick | QC must happen before GRN is completed |

Leave all other fields as default.

---

### Tabs: Stock Validations, Serial & Batch Item, Stock Planning, Stock Closing

Leave everything in these tabs as default. No changes needed.

---

Click **Save** (top right button).

---

## Step 3 — Warehouses

**Go to:** `Stock → Warehouse`

Click the **Tree icon** (top right of the list page) to switch to Tree view.

> IMPORTANT: Create warehouses from top to bottom. Parent must exist before child.

---

### 3A — Main Warehouse

In the Tree view, click **"Add Child"** on the root node (or click New):

| Field on Screen | What to Type |
|---|---|
| Warehouse Name | `Main Warehouse` |
| Is Group Warehouse | ✅ Tick this (it is a folder, not a storage bin) |
| Company | `Sarbajira WMS` |
| Parent Warehouse | *(leave blank — this is the top level)* |
| Is Rejected Warehouse | ❌ Leave unticked |

Click **Save**. The warehouse will appear as `Main Warehouse - SWM`.

---

### 3B — Rack R1

In Tree view, click on **Main Warehouse - SWM**, then **"Add Child"**:

| Field on Screen | What to Type |
|---|---|
| Warehouse Name | `Rack R1` |
| Is Group Warehouse | ✅ Tick this |
| Company | `Sarbajira WMS` |
| Parent Warehouse | `Main Warehouse - SWM` |

Click **Save**. Result: `Rack R1 - SWM`.

---

### 3C — Shelf S1

In Tree view, click on **Rack R1 - SWM**, then **"Add Child"**:

| Field on Screen | What to Type |
|---|---|
| Warehouse Name | `Shelf S1` |
| Is Group Warehouse | ✅ Tick this |
| Company | `Sarbajira WMS` |
| Parent Warehouse | `Rack R1 - SWM` |

Click **Save**. Result: `Shelf S1 - SWM`.

---

### 3D — Bins (B1 to B5)

Create 5 times. In Tree view, click **Shelf S1 - SWM**, then **"Add Child"**:

| Field on Screen | Bin B1 | Bin B2 | Bin B3 | Bin B4 | Bin B5 |
|---|---|---|---|---|---|
| Warehouse Name | `Bin B1` | `Bin B2` | `Bin B3` | `Bin B4` | `Bin B5` |
| Is Group Warehouse | ❌ No | ❌ No | ❌ No | ❌ No | ❌ No |
| Company | `Sarbajira WMS` | same | same | same | same |
| Parent Warehouse | `Shelf S1 - SWM` | same | same | same | same |

Save each one separately.

---

### 3E — Receiving Area

In Tree view, click on **Main Warehouse - SWM**, then **"Add Child"**:

| Field on Screen | What to Type |
|---|---|
| Warehouse Name | `Receiving Area` |
| Is Group Warehouse | ❌ No |
| Company | `Sarbajira WMS` |
| Parent Warehouse | `Main Warehouse - SWM` |

Click **Save**.

---

### 3F — Dispatch Area

| Field on Screen | What to Type |
|---|---|
| Warehouse Name | `Dispatch Area` |
| Is Group Warehouse | ❌ No |
| Company | `Sarbajira WMS` |
| Parent Warehouse | `Main Warehouse - SWM` |

Click **Save**.

---

### 3G — Rejection Area

| Field on Screen | What to Type |
|---|---|
| Warehouse Name | `Rejection Area` |
| Is Group Warehouse | ❌ No |
| Is Rejected Warehouse | ✅ Tick this |
| Company | `Sarbajira WMS` |
| Parent Warehouse | `Main Warehouse - SWM` |

Click **Save**.

---

### 3H — Go back to Stock Settings and set Default Warehouse

**Go to:** `Stock → Stock Settings`

| Field on Screen | Set To |
|---|---|
| Default Warehouse | `Receiving Area - SWM` |

Click **Save**.

---

## Step 4 — Quality Inspection Parameters

> This step is why you got an error earlier. The parameter (e.g. "Weight", "Visual Check") must be created as a separate master record BEFORE you can use it in the QC Template.

**Go to:** `Stock → Quality Inspection Parameter → New`

You will see a simple form with just 2 fields:

| Field on Screen | What to Type |
|---|---|
| Parameter | `Dimensions` |
| Description | `Check part dimensions against engineering drawing` |

Click **Save**.

Now create 4 more. Go to **New** each time:

**Parameter 2:**
| Field | Value |
|---|---|
| Parameter | `Weight` |
| Description | `Weigh each piece on digital scale. Accepted range: 0.45 to 0.55 kg` |

**Parameter 3:**
| Field | Value |
|---|---|
| Parameter | `Visual Inspection` |
| Description | `Check for cracks, chips, or discoloration. Must be defect-free` |

**Parameter 4:**
| Field | Value |
|---|---|
| Parameter | `Friction Thickness` |
| Description | `Measure with vernier caliper. Minimum 8mm required` |

**Parameter 5:**
| Field | Value |
|---|---|
| Parameter | `Surface Finish` |
| Description | `Check for burrs or rough edges. Must be smooth` |

After saving all 5, you will have:
- Dimensions
- Weight
- Visual Inspection
- Friction Thickness
- Surface Finish

---

## Step 5 — Quality Inspection Template

**Go to:** `Stock → Quality Inspection Template → New`

| Field on Screen | What to Type |
|---|---|
| Quality Inspection Template Name | `Brake Liner QC` |

Now add rows in the **Parameters table** at the bottom. Click **"Add Row"** for each:

**Row 1:**
| Column | Value |
|---|---|
| Parameter | `Dimensions` *(select from list)* |
| Numeric | ❌ No |
| Acceptance Criteria Value | `As per drawing` |
| Minimum Value | *(leave blank)* |
| Maximum Value | *(leave blank)* |

**Row 2:**
| Column | Value |
|---|---|
| Parameter | `Weight` *(select from list)* |
| Numeric | ✅ Yes |
| Minimum Value | `0.45` |
| Maximum Value | `0.55` |
| Acceptance Criteria Value | *(leave blank — numeric mode)* |

**Row 3:**
| Column | Value |
|---|---|
| Parameter | `Visual Inspection` *(select from list)* |
| Numeric | ❌ No |
| Acceptance Criteria Value | `No defects` |

**Row 4:**
| Column | Value |
|---|---|
| Parameter | `Friction Thickness` *(select from list)* |
| Numeric | ✅ Yes |
| Minimum Value | `8` |
| Maximum Value | `20` |

**Row 5:**
| Column | Value |
|---|---|
| Parameter | `Surface Finish` *(select from list)* |
| Numeric | ❌ No |
| Acceptance Criteria Value | `Smooth, no burrs` |

Click **Save**.

---

## Step 6 — Item (Brake Liner)

**Go to:** `Stock → Item → New`

The item form has multiple tabs. Fill each tab as follows.

---

### Tab: Details (first tab, visible by default)

| Field on Screen | What to Type | Notes |
|---|---|---|
| Item Code | `BL001` | Unique code, cannot change later |
| Item Name | `Brake Liner` | Display name |
| Item Group | `Products` | Select from dropdown |
| Default Unit of Measure | `Nos` | Select from dropdown |
| Is Stock Item | ✅ Tick | Required for warehouse tracking |
| Has Batch No | ✅ Tick | Enables batch tracking |
| Has Expiry Date | ❌ Leave unticked | Not needed for brake liners |
| Has Serial No | ❌ Leave unticked | Bulk item, no serial tracking |
| Description | `Brake Liner - Automotive brake friction material` | Optional |

---

### Barcodes Section (scroll down in Details tab)

Click **"Add Row"** in the Barcodes table:

| Column | Value |
|---|---|
| Barcode | *(scan the barcode on the packaging, or type it)* |
| Barcode Type | `EAN` |

---

### Tab: Inventory

Click the **Inventory** tab:

| Field on Screen | What to Type | Notes |
|---|---|---|
| Shelf Life In Days | *(leave blank)* | |
| Default Material Request Type | `Purchase` | |
| Valuation Method | `FIFO` | |
| Weight Per Unit | `0.5` | 500 grams |
| Weight UOM | `Kg` | Select from dropdown |
| Allow Negative Stock | ❌ Untick | |

Scroll down to **Reorder Levels** — click **Add Row**:

| Column | Value |
|---|---|
| Warehouse | `Bin B5 - SWM` |
| Warehouse Reorder Level | `1000` |
| Warehouse Reorder Qty | `5000` |
| Material Request Type | `Purchase` |

---

### Tab: Purchasing

Click the **Purchasing** tab:

| Field on Screen | What to Type |
|---|---|
| Default Purchase UOM | `Nos` |
| Minimum Order Qty | `1000` |
| Safety Stock | `500` |
| Lead Time in Days | `7` |

---

### Tab: Sales

Click the **Sales** tab:

| Field on Screen | What to Type |
|---|---|
| Default Sales UOM | `Nos` |
| Is Sales Item | ✅ Tick |
| Is Purchase Item | ✅ Tick |

---

### Tab: Quality

Click the **Quality** tab:

| Field on Screen | What to Type |
|---|---|
| Inspection Required Before Purchase | ✅ Tick |
| Inspection Required Before Delivery | ❌ Untick |
| Quality Inspection Template | `Brake Liner QC` *(select from dropdown)* |

---

### Tab: Accounting

Click the **Accounting** tab:

Scroll to **Item Defaults** table — click **Add Row**:

| Column | Value |
|---|---|
| Company | `Sarbajira WMS` |
| Default Warehouse | `Bin B5 - SWM` |
| Default Buying Cost Center | *(auto-filled)* |
| Default Selling Cost Center | *(auto-filled)* |

Scroll to **Item Tax** table — click **Add Row**:

| Column | Value |
|---|---|
| Item Tax Template | `GST 18%` *(if this doesn't exist, skip for now — create it later)* |

---

Click **Save** on the Item form.

---

## Step 7 — Item Price

You need two prices: one for buying (what you pay supplier) and one for selling (what you charge customer).

**Go to:** `Stock → Item Price → New`

**Price 1 — Buying:**

| Field on Screen | What to Type |
|---|---|
| Item Code | `BL001` *(select from dropdown)* |
| UOM | `Nos` *(auto-filled from item)* |
| Price List | `Standard Buying` |
| Buying | ✅ *(auto-ticked when you select Standard Buying)* |
| Price List Rate | `80` *(₹80 per piece — your cost)* |
| Valid From | *(today's date)* |
| Currency | `INR` *(auto-filled)* |

Click **Save**.

**Price 2 — Selling:**

Go to **Stock → Item Price → New** again:

| Field on Screen | What to Type |
|---|---|
| Item Code | `BL001` |
| UOM | `Nos` |
| Price List | `Standard Selling` |
| Selling | ✅ *(auto-ticked)* |
| Price List Rate | `100` *(₹100 per piece — your selling price)* |
| Valid From | *(today's date)* |
| Currency | `INR` |

Click **Save**.

---

## Step 8 — Supplier

**Go to:** `Buying → Supplier → New`

| Field on Screen | What to Type | Notes |
|---|---|---|
| Naming Series | `SUP-.YYYY.-` | Leave as default |
| Supplier Name | `ABC Manufacturing` | |
| Supplier Type | `Company` | Select from dropdown |
| Supplier Group | `Raw Material` | Select from dropdown — already exists |
| Country | `India` | |
| Tax ID (GSTIN) | *(supplier's GSTIN number)* | Format: 22XXXXX |
| Payment Terms | `Net 30` | Type and create if not exists |
| Default Currency | `INR` | |
| Default Price List | `Standard Buying` | |

Leave all other fields as default.

Click **Save**.

---

## Step 9 — Supplier Address

After saving the Supplier, scroll down to the **Address and Contact** section.

Click **"New Address"** button:

| Field on Screen | What to Type |
|---|---|
| Address Title | `ABC Manufacturing - Main` |
| Address Type | `Billing` |
| Address Line 1 | *(street address of supplier)* |
| Address Line 2 | *(area/locality — optional)* |
| City | *(supplier's city)* |
| State | *(supplier's state)* |
| Country | `India` |
| Pincode | *(6-digit PIN)* |
| Is Primary Address | ✅ Tick |
| Is Shipping Address | ✅ Tick |

Click **Save**.

---

## Step 10 — Customer

**Go to:** `Selling → Customer → New`

| Field on Screen | What to Type | Notes |
|---|---|---|
| Naming Series | `CUST-.YYYY.-` | Leave as default |
| Customer Name | `TVS Dealer Chennai` | |
| Customer Type | `Company` | Select from dropdown |
| Customer Group | `Commercial` | Select from dropdown — already exists |
| Territory | `India` | Select from dropdown — already exists |
| Tax ID (GSTIN) | *(dealer's GSTIN)* | |
| Default Currency | `INR` | |
| Default Price List | `Standard Selling` | |
| Payment Terms | `Net 30` | |

Scroll down to **Credit Limits** table — click **Add Row**:

| Column | Value |
|---|---|
| Company | `Sarbajira WMS` |
| Credit Limit | `500000` |
| Bypass Credit Limit Check at | *(leave blank)* |

Click **Save**.

---

## Step 11 — Customer Address

After saving Customer, scroll down to **Address and Contact** section.

Click **"New Address"**:

| Field on Screen | What to Type |
|---|---|
| Address Title | `TVS Dealer Chennai - Billing` |
| Address Type | `Billing` |
| Address Line 1 | *(street address of dealer)* |
| Address Line 2 | *(area — optional)* |
| City | `Chennai` |
| State | `Tamil Nadu` |
| Country | `India` |
| Pincode | *(6-digit PIN)* |
| Is Primary Address | ✅ Tick |
| Is Shipping Address | ✅ Tick |

Click **Save**.

---

## Step 12 — Putaway Rule

**Go to:** `Stock → Putaway Rule → New`

| Field on Screen | What to Type | Notes |
|---|---|---|
| Item | `BL001` *(select from dropdown)* | |
| Item Name | *(auto-filled as Brake Liner)* | Read-only |
| Warehouse | `Bin B5 - SWM` *(select from dropdown)* | Target storage bin |
| Priority | `1` | Lower number = higher priority |
| Capacity | `6000` | Max pieces this bin can hold |
| Stock UOM | *(auto-filled as Nos)* | Read-only |
| Company | `Sarbajira WMS` | *(auto-filled)* |
| Disable | ❌ Leave unticked | |

Click **Save**.

---

## Final Verification Checklist

Go through each item and confirm it exists:

```
Company
[ ] Sarbajira WMS exists → Accounting → Company

Stock Settings
[ ] Valuation Method = FIFO
[ ] Allow Negative Stock = No
[ ] Default Warehouse = Receiving Area - SWM
[ ] QC Action = Stop

Warehouses (Stock → Warehouse → Tree View)
[ ] Main Warehouse - SWM (Group)
    └── Rack R1 - SWM (Group)
        └── Shelf S1 - SWM (Group)
            ├── Bin B1 - SWM
            ├── Bin B2 - SWM
            ├── Bin B3 - SWM
            ├── Bin B4 - SWM
            └── Bin B5 - SWM
    ├── Receiving Area - SWM
    ├── Dispatch Area - SWM
    └── Rejection Area - SWM (Is Rejected Warehouse = Yes)

Quality Inspection Parameters (Stock → Quality Inspection Parameter)
[ ] Dimensions
[ ] Weight
[ ] Visual Inspection
[ ] Friction Thickness
[ ] Surface Finish

Quality Inspection Template (Stock → Quality Inspection Template)
[ ] Brake Liner QC (with all 5 parameters)

Item (Stock → Item)
[ ] BL001 - Brake Liner
    [ ] Is Stock Item = Yes
    [ ] Has Batch No = Yes
    [ ] Stock UOM = Nos
    [ ] QC Template = Brake Liner QC
    [ ] Default Warehouse = Bin B5 - SWM

Item Price (Stock → Item Price)
[ ] BL001 / Standard Buying / ₹80
[ ] BL001 / Standard Selling / ₹100

Supplier (Buying → Supplier)
[ ] ABC Manufacturing
[ ] Address added

Customer (Selling → Customer)
[ ] TVS Dealer Chennai
[ ] Address added

Putaway Rule (Stock → Putaway Rule)
[ ] BL001 → Bin B5 → Capacity 6000
```

---

## What Comes Next

Once all checkboxes above are ticked, the full WMS flow is ready to use:

```
Purchase Order  →  Gate Entry  →  GRN  →  Quality Inspection
      →  Putaway (auto suggests Bin B5)  →  Sales Order
      →  Pick List  →  Packing Slip  →  Delivery Note
      →  Sales Invoice  →  Payment
```

The next task after this is **building the Gate Entry doctype** (code work).
