# Sarbajira WMS — Complete Master Data Setup Guide

## What ERPNext Creates Automatically (You Don't Need to Create These)

| Master | Auto-Created Records |
|---|---|
| UOM | Nos, Kg, Box, Meter, Liter, Pair, Set — 60+ units |
| Item Group | All Item Groups → Products, Raw Material, Services, Sub Assemblies, Consumable |
| Supplier Group | All Supplier Groups → Services, Local, Raw Material, Distributor, etc. |
| Customer Group | All Customer Groups → Commercial, Individual, Non Profit, Government |
| Territory | All Territories → India (or your country), Rest Of The World |
| Warehouse | "Stores" (one default warehouse — we will build more on top) |
| Stock Settings | Pre-set: FIFO, Nos, allow_negative_stock = No |

---

## Correct Setup Order (Follow This Exactly)

```
1. Company               ← everything depends on this
2. Stock Settings        ← configure before items/warehouses
3. Warehouse Hierarchy   ← needs Company to exist
4. QC Template           ← needs to exist before Item
5. Item (BL001)          ← needs QC Template, UOM, Item Group
6. Supplier              ← independent
7. Customer              ← independent
8. Putaway Rule          ← needs Item + Warehouse + Company
```

---

## Step 1 — Company

**Path:** `Accounting → Company → New`

> This is the first thing to create. Every other record links back to Company.

| Field | Value | Notes |
|---|---|---|
| Company Name | `Sarbajira WMS` | This is the display name |
| Abbreviation | `SWM` | Auto-suggested, keep it short |
| Default Currency | `INR` | Indian Rupee |
| Country | `India` | |
| Tax ID | *(your GSTIN)* | Format: 22AAAAA0000A1Z5 |
| Phone No | *(office number)* | Optional |
| Email | *(company email)* | Optional |
| Website | *(company website)* | Optional |

**After saving**, ERPNext will automatically create:
- Chart of Accounts for India
- Default Cost Center
- A root Account tree
- Opening Balance Equity account

**Do not touch the accounts** — leave them as generated.

---

## Step 2 — Stock Settings

**Path:** `Stock → Stock Settings`

> This is a single global config record. Set it before creating any warehouses or items.

| Field | Value | Notes |
|---|---|---|
| Item Naming By | `Item Code` | We will enter BL001 manually |
| Default Item Group | `Products` | Already exists (auto-created) |
| Default Stock UOM | `Nos` | Already exists (auto-created) |
| Default Warehouse | *(leave blank for now)* | Will set after creating warehouse |
| Valuation Method | `FIFO` | First In First Out — for WMS |
| Allow Negative Stock | ❌ No | Never allow stock to go below 0 |
| Auto Insert Price List Rate if Missing | ❌ No | |
| Show Barcode Field | ✅ Yes | Needed for scanning |
| Enable Stock Reservation | ✅ Yes | Reserves stock against Sales Orders |
| Pick Serial / Batch Based On | `FIFO` | Pick oldest stock first |
| Automatically Set Serial Nos based on FIFO | ✅ Yes | |

Click **Save**.

---

## Step 3 — Warehouse Hierarchy

**Path:** `Stock → Warehouse → New`

> Create in this exact order: parent first, then children.
> Every warehouse needs a Company selected. Cannot change after saving.

### 3.1 — Main Warehouse (Root / Top Level)

| Field | Value | Notes |
|---|---|---|
| Warehouse Name | `Main Warehouse` | |
| Company | `Sarbajira WMS` | |
| Parent Warehouse | *(leave blank)* | This is the root |
| Warehouse Type | *(leave blank)* | |
| Is Group | ✅ Yes | Makes it a folder, not a leaf |
| Address | *(warehouse address)* | Optional |

Save → note the full name becomes `Main Warehouse - SWM`

---

### 3.2 — Rack R1 (under Main Warehouse)

| Field | Value |
|---|---|
| Warehouse Name | `Rack R1` |
| Company | `Sarbajira WMS` |
| Parent Warehouse | `Main Warehouse - SWM` |
| Is Group | ✅ Yes |

---

### 3.3 — Shelf S1 (under Rack R1)

| Field | Value |
|---|---|
| Warehouse Name | `Shelf S1` |
| Company | `Sarbajira WMS` |
| Parent Warehouse | `Rack R1 - SWM` |
| Is Group | ✅ Yes |

---

### 3.4 — Bins B1 to B5 (under Shelf S1)

Create 5 records, one per bin. **Is Group = No** (these are actual storage locations).

| Warehouse Name | Parent Warehouse | Is Group |
|---|---|---|
| `Bin B1` | `Shelf S1 - SWM` | ❌ No |
| `Bin B2` | `Shelf S1 - SWM` | ❌ No |
| `Bin B3` | `Shelf S1 - SWM` | ❌ No |
| `Bin B4` | `Shelf S1 - SWM` | ❌ No |
| `Bin B5` | `Shelf S1 - SWM` | ❌ No |

---

### 3.5 — Special Purpose Areas (under Main Warehouse)

| Warehouse Name | Parent | Is Group | Purpose |
|---|---|---|---|
| `Dispatch Area` | `Main Warehouse - SWM` | ❌ No | Goods ready to ship |
| `Rejection Area` | `Main Warehouse - SWM` | ❌ No | QC-failed goods |
| `Receiving Area` | `Main Warehouse - SWM` | ❌ No | Unloaded goods before GRN |

---

### 3.6 — Go back to Stock Settings

**Path:** `Stock → Stock Settings`

Now set:

| Field | Value |
|---|---|
| Default Warehouse | `Receiving Area - SWM` |

Save.

---

## Step 4 — Quality Inspection Template

**Path:** `Stock → Quality Inspection Template → New`

> Must be created BEFORE the Item so we can attach it during Item creation.

| Field | Value |
|---|---|
| Template Name | `Brake Liner QC` |

**Add these rows in the Parameters table:**

| Sr | Parameter | Acceptance Criteria | Acceptance Criteria (Max) | Description |
|---|---|---|---|---|
| 1 | `Dimensions` | `As per drawing` | | Compare against engineering drawing |
| 2 | `Weight (kg)` | `0.45` | `0.55` | Weigh on digital scale |
| 3 | `Visual Inspection` | `No defects` | | No cracks, chips, discoloration |
| 4 | `Friction Thickness (mm)` | `8` | | Measure with vernier caliper |
| 5 | `Surface Finish` | `Smooth` | | No burrs or rough edges |

Click **Save**.

---

## Step 5 — Item (Brake Liner BL001)

**Path:** `Stock → Item → New`

### 5.1 — Basic Details Tab

| Field | Value | Notes |
|---|---|---|
| Item Code | `BL001` | Unique identifier |
| Item Name | `Brake Liner` | Display name |
| Item Group | `Products` | Already exists |
| Default Unit of Measure | `Nos` | Already exists |
| Is Stock Item | ✅ Yes | Must be checked for warehouse tracking |
| Is Purchase Item | ✅ Yes | We buy it from supplier |
| Is Sales Item | ✅ Yes | We sell it to customer |
| Has Batch No | ✅ Yes | For traceability by batch |
| Has Expiry Date | ❌ No | Brake liners don't expire |
| Has Serial No | ❌ No | Bulk item, no serial tracking |

### 5.2 — Item Barcode Section (scroll down in Basic Details)

Click **Add Row** in the Barcodes table:

| Field | Value |
|---|---|
| Barcode | *(scan or type the barcode printed on the packaging)* |
| Barcode Type | `EAN` |

### 5.3 — Inventory Tab

| Field | Value | Notes |
|---|---|---|
| Default Warehouse | `Bin B5 - SWM` | Where this item is stored |
| Safety Stock | `500` | Alert when stock falls below this |
| Reorder Level | `1000` | Auto-raise Material Request at this level |
| Reorder Qty | `5000` | Qty to order when reorder triggers |
| Valuation Method | `FIFO` | |
| Country of Origin | `India` | |

### 5.4 — Purchasing Tab

| Field | Value |
|---|---|
| Default Supplier | `ABC Manufacturing` | *(set after creating supplier in Step 6)* |
| Lead Time in Days | `7` |
| Minimum Order Qty | `1000` |

### 5.5 — Quality Tab

| Field | Value |
|---|---|
| Quality Inspection Required | ✅ Yes |
| Inspection Required Before Purchase | ✅ Yes |
| Inspection Required Before Delivery | ❌ No |
| Quality Inspection Template | `Brake Liner QC` |

### 5.6 — Accounting Tab

| Field | Value | Notes |
|---|---|---|
| Item Tax | GST 18% | Select from dropdown |
| HSN/SAC | `8708` | HSN code for brake parts — confirm with your CA |

Click **Save**.

---

## Step 6 — Supplier

**Path:** `Buying → Supplier → New`

### 6.1 — Basic Details

| Field | Value | Notes |
|---|---|---|
| Supplier Name | `ABC Manufacturing` | |
| Supplier Group | `Raw Material` | Already exists |
| Supplier Type | `Company` | |
| Country | `India` | |
| GST Category | `Registered Regular` | |
| GSTIN | *(supplier's GSTIN)* | |

### 6.2 — Address (click "New Address" button after saving supplier)

| Field | Value |
|---|---|
| Address Title | `ABC Manufacturing - Billing` |
| Address Type | `Billing` |
| Address Line 1 | *(street address)* |
| City | *(city)* |
| State | *(state)* |
| PIN | *(pincode)* |
| Country | `India` |
| GST State | *(GST state code)* |
| Is Primary Address | ✅ Yes |

### 6.3 — Payment Terms (in Supplier form)

| Field | Value |
|---|---|
| Payment Terms | `Net 30` *(create if not exists: Accounts → Payment Terms → New)* |
| Default Currency | `INR` |
| Default Price List | `Standard Buying` |

Click **Save**.

---

## Step 7 — Customer

**Path:** `Selling → Customer → New`

### 7.1 — Basic Details

| Field | Value | Notes |
|---|---|---|
| Customer Name | `TVS Dealer Chennai` | |
| Customer Group | `Commercial` | Already exists |
| Territory | `India` | Already exists |
| Customer Type | `Company` | |
| GST Category | `Registered Regular` | |
| GSTIN | *(dealer's GSTIN)* | |

### 7.2 — Address (click "New Address" after saving)

| Field | Value |
|---|---|
| Address Title | `TVS Dealer Chennai - Billing` |
| Address Type | `Billing` |
| Address Line 1 | *(street address)* |
| City | `Chennai` |
| State | `Tamil Nadu` |
| PIN | *(pincode)* |
| Country | `India` |
| GST State | `Tamil Nadu` |
| Is Primary Address | ✅ Yes |

### 7.3 — Credit Limit (in Customer form)

| Field | Value |
|---|---|
| Credit Limit | `500000` |
| Bypass Credit Limit Check | ❌ No |
| Default Currency | `INR` |
| Default Price List | `Standard Selling` |

Click **Save**.

---

## Step 8 — Price List (if not already set)

> ERPNext needs a selling and buying price for the item.

**Path:** `Selling → Price List`

Check if `Standard Selling` and `Standard Buying` already exist. They usually do.

Then set the item price:

**Path:** `Stock → Item Price → New`

**For Selling:**

| Field | Value |
|---|---|
| Item | `BL001` |
| Price List | `Standard Selling` |
| Selling | ✅ Yes |
| Currency | `INR` |
| Price List Rate | `100` *(₹100 per Nos)* |
| Valid From | *(today's date)* |

**For Buying:**

| Field | Value |
|---|---|
| Item | `BL001` |
| Price List | `Standard Buying` |
| Buying | ✅ Yes |
| Currency | `INR` |
| Price List Rate | `80` *(your cost price)* |
| Valid From | *(today's date)* |

---

## Step 9 — Putaway Rule

**Path:** `Stock → Putaway Rule → New`

> Tells ERPNext where to automatically place stock after GRN.
> Needs Item and Warehouse to exist first.

| Field | Value | Notes |
|---|---|---|
| Item | `BL001` | |
| Warehouse | `Bin B5 - SWM` | Target bin |
| Company | `Sarbajira WMS` | |
| Capacity | `6000` | Max qty this bin holds |
| Stock UOM | `Nos` | |
| Priority | `1` | Lower = higher priority |
| Is Active | ✅ Yes | |

Click **Save**.

---

## Verification Checklist

After completing all steps, verify each one:

```
[ ] Company "Sarbajira WMS" exists under Accounting → Company
[ ] Warehouse tree: Main Warehouse → Rack R1 → Shelf S1 → Bin B1 to B5
[ ] Warehouse tree: Dispatch Area, Rejection Area, Receiving Area exist
[ ] Stock Settings: FIFO, no negative stock, default warehouse = Receiving Area
[ ] QC Template "Brake Liner QC" has 5 parameters
[ ] Item BL001 exists: is_stock_item, has_batch_no, QC template attached
[ ] Item BL001 has Item Price: ₹100 selling, ₹80 buying
[ ] Supplier "ABC Manufacturing" exists with address
[ ] Customer "TVS Dealer Chennai" exists with address
[ ] Putaway Rule for BL001 → Bin B5, capacity 6000
```

---

## What's Next After This

Once all masters are set up, the WMS flow becomes available:

```
Purchase Order (ABC Mfg → 5000 Brake Liners)
      ↓
Gate Entry (truck arrives)         ← we will build this next
      ↓
Purchase Receipt / GRN             ← stock enters system
      ↓
Quality Inspection (Brake Liner QC template auto-loads)
      ↓
Putaway (system suggests Bin B5 automatically)
      ↓
Sales Order (TVS Dealer Chennai → 1000 qty)
      ↓
Pick List (FIFO from Bin B5)
      ↓
Packing Slip
      ↓
Delivery Note (stock reduces)
      ↓
Sales Invoice (₹1,00,000 + GST ₹18,000)
      ↓
Payment Entry
```
