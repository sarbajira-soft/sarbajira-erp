# Sarbajira WMS — Complete Setup & Operations Guide

Every field listed here is a real field that exists on the screen. No invented fields.

**Scope:** Part 1 (Masters Setup) is written as the production master-data reference for this WMS — follow it as-is to stand up a real company's Item/Warehouse/Supplier/Customer masters, not just a demo dataset. The specific names used throughout (`ABC Manufacturing`, `TVS Dealer Chennai`, `BL001`, etc.) are a worked example covering three item types — Finished Goods, Raw Material, and Packing Material — so the same pattern applies whichever item you're onboarding next. Substitute your own company's real supplier/customer/item details when using this for an actual production rollout; keep the field-by-field structure and tab order identical.

---

## What ERPNext Creates For You Automatically

When you ran the setup wizard, these already exist. Do NOT recreate them.

| Already Exists | Where to Verify |
|---|---|
| UOM: Nos, Kg, Box, Meter, Liter | `Stock → UOM` |
| Supplier Groups: Local, Distributor, Raw Material | `Buying → Supplier Group` |
| Customer Groups: Commercial, Individual, Government | `Selling → Customer Group` |
| Territories: India, Rest Of The World | `Selling → Territory` |
| Price Lists: Standard Buying, Standard Selling | `Selling → Price List` |
| Warehouse: Stores (one default) | `Stock → Warehouse` |

> **Item Groups are NOT auto-created.** You must create all item groups in Step 3 before creating any item.

---

## Setup Sequence (Do Not Skip or Reorder)

```
Step 1  → Company
Step 2  → Stock Settings
Step 3  → Item Groups (FG / CP)
Step 4  → Warehouse Types
Step 5  → Warehouses (Zone / Rack / Shelf / Bin structure)
Step 6  → Quality Inspection Parameters
Step 7  → Quality Inspection Template
Step 8  → Supplier Master         ← must exist before Item
Step 9  → Customer Master         ← must exist before Item
Step 10 → GST Account + Item Tax Template  ← must exist before Item Tax tab
Step 11 → Item (Part Master)      ← links supplier & customer inside item
Step 12 → Item Price
Step 13 → Putaway Rules
Step 14 → User Roles & Permissions
Step 15 → Party Specific Items (Supplier-Part / Customer-Part restriction)
```

Then the operational flow:

```
Step 16 → Purchase Order
Step 17 → Purchase Receipt (Inbound / GRN)
Step 18 → Quality Inspection (QC)
Step 19 → Submit Purchase Receipt (Binning via Putaway)
Step 20 → Sales Order
Step 21 → Pick List
Step 22 → Delivery Note + Packing Slip (Consolidation)
Step 23 → Dispatch (Vehicle Details on Delivery Note)
Step 24 → Purchase Invoice + Supplier Payment
Step 25 → Sales Invoice + Customer Payment
Step 26 → Reports
```

---

---

# PART 1 — MASTERS SETUP

---

## Step 1 — Company

> The company is created during the **Setup Wizard** (the first screen after installation). If you already completed the wizard, skip this step and verify your company exists at `Accounting → Company`.

**Go to:** `Accounting → Company → New` (only if not already created by wizard)

| Field on Screen | What to Type | Notes |
|---|---|---|
| Company Name | `Sarbajira WMS` | |
| Abbr | `SS` | **This becomes the suffix on all warehouse names** — e.g. `Bin B1 - SS`. Whatever abbreviation you use here will appear at the end of every warehouse name throughout the guide. |
| Default Currency | `INR` | |
| Country | `India` | |
| Tax ID | *(your GSTIN)* | Optional at this stage |
| Default Payment Terms Template | `Net 30` | Type and create if it doesn't exist |

Leave everything else. Click **Save**.

> ERPNext auto-creates a Chart of Accounts after saving. Leave those accounts as-is.

---

### 1A — Create Payment Terms (prerequisite for Company, Supplier, Customer)

> "Net 30" is used in Company, Supplier, and Customer forms. Create it now before saving the Company.

**Go to:** `Accounting → Payment Term → New`

| Field on Screen | What to Type | Notes |
|---|---|---|
| Payment Term Name | `Net 30` | |
| Due Date Based On | `Day(s) after invoice date` | Select from dropdown |
| Credit Days | `30` | |
| Invoice Portion (%) | `100` | 100 = full invoice amount due on this term |
| Description | `Payment due within 30 days of invoice date` | Optional |

Click **Save**.

Now create the template that wraps this term:

**Go to:** `Accounting → Payment Terms Template → New`

| Field on Screen | What to Type |
|---|---|
| Template Name | `Net 30` |

In the **Payment Terms** table, click **Add Row**:

| Column | Value |
|---|---|
| Payment Term | `Net 30` |
| Invoice Portion (%) | `100` |

Click **Save**.

> You can now select `Net 30` in the Company, Supplier, and Customer forms wherever **Default Payment Terms Template** appears.

---

## Step 2 — Stock Settings

**Go to:** `Stock → Stock Settings`

The form has tabs: Defaults, Stock Validations, Serial & Batch Item, Stock Reservation, Quality, Stock Planning, Stock Closing.

---

### Tab: Defaults

#### Section: Item Defaults (top of the tab)

| Field on Screen | Set To | Notes |
|---|---|---|
| Item Naming By | `Item Code` | We type the code ourselves |
| Default Valuation Method | `FIFO` | |
| Default Item Group | `Finished Goods` | Create this in Step 3 first, then come back and set it here |
| Default Warehouse | *(leave blank — fill after Step 5)* | It may show `Stores - SS`, clear it for now |
| Default Stock UOM | `Nos` | |

#### Section: Stock Transactions Settings (scroll down)

| Field on Screen | Set To |
|---|---|
| Over Delivery/Receipt Allowance (%) | `0` |
| Allow Negative Stock | ❌ Untick |
| Show Barcode Field in Stock Transactions | ✅ Tick |
| Auto Insert Item Price If Missing | ❌ Untick |

#### Section: Serial & Batch Item Settings (scroll down further)

| Field on Screen | Set To | Notes |
|---|---|---|
| Auto Create Serial and Batch Bundle For Outward | ✅ Tick | **Tick this first** |
| Pick Serial / Batch Based On | `Expiry` | Appears after ticking the above — **this is FEFO** |

---

### Tab: Stock Reservation

| Field on Screen | Set To | Notes |
|---|---|---|
| Enable Stock Reservation | ✅ Tick | |
| Allow Partial Reservation | ✅ Tick | |
| Auto Reserve Serial and Batch Nos | ✅ Tick | In the Serial and Batch Reservation section |

---

### Tab: Quality

#### Section: Quality Inspection Settings

| Field on Screen | Set To |
|---|---|
| Action If Quality Inspection Is Not Submitted | `Stop` |
| Action If Quality Inspection Is Rejected | `Stop` |
| Allow to Make Quality Inspection after Purchase / Delivery | ❌ Untick |

---

Leave all other tabs (Stock Validations, Serial & Batch Item, Stock Planning, Stock Closing) as default.

Click **Save**.

---

## Step 3 — Item Groups

> You must create ALL item groups here before creating any item. The Item form will not save without an Item Group selected.

**Go to:** `Stock → Item Group → New`

Create each group one by one. The fields are the same for all:

| Field on Screen | What to Type |
|---|---|
| Item Group Name | *(see table below)* |
| Parent Item Group | `All Item Groups` |
| Is Group | ❌ No |

Click **Save** after each one.

---

Create all of the following groups:

| # | Item Group Name | Used For |
|---|---|---|
| 1 | `Finished Goods` | FG — ready-to-sell products |
| 2 | `Components and Parts` | CP — sub-parts and assemblies |
| 3 | `Raw Material` | Input materials for production |
| 4 | `Packing Material` | Boxes, tape, wrapping, labels |
| 5 | `Consumables` | Items consumed in operations (gloves, tools) |
| 6 | `Spare Parts` | Maintenance and repair parts |

After saving all 6, verify by going to `Stock → Item Group`. You should see all 6 listed under All Item Groups.

> Add more groups now if your business has other categories. It is easier to create them here before items are created than to change them later.

---

## Step 4 — Warehouse Types

**Go to:** `Stock → Warehouse Type → New`

Create two types:

**Type 1:**

| Field on Screen | What to Type |
|---|---|
| *(Name field at top)* | `Good Stock` |
| Description | `Unrestricted stock — available for sale and production` |

Click **Save**.

**Type 2:**

| Field on Screen | What to Type |
|---|---|
| *(Name field at top)* | `Rejected / Damage Stock` |
| Description | `Restricted stock — rejected or damaged goods, not available for sale` |

Click **Save**.

---

## Step 5 — Warehouses

**Go to:** `Stock → Warehouse`

Click the **Tree icon** (top right of list page) to switch to Tree view.

Create warehouses from top to bottom. Parent must exist before child.

### 5A — Main Warehouse (Group / Zone Level)

In Tree view, click **Add Child** on the root:

| Field on Screen | What to Type |
|---|---|
| Warehouse Name | `Main Warehouse` |
| Is Group Warehouse | ✅ Tick — this is a zone/folder |
| Company | `Sarbajira WMS` |
| Warehouse Type | `Good Stock` |
| Is Rejected Warehouse | ❌ No |

Click **Save** → becomes `Main Warehouse - SS`.

### 5B — Receiving Area

Click on **Main Warehouse - SS** → **Add Child**:

| Field on Screen | What to Type |
|---|---|
| Warehouse Name | `Receiving Area` |
| Is Group Warehouse | ❌ No |
| Company | `Sarbajira WMS` |
| Warehouse Type | `Good Stock` |
| Is Rejected Warehouse | ❌ No |

Click **Save** → `Receiving Area - SS`.

### 5C — Dispatch Area

Click on **Main Warehouse - SS** → **Add Child**:

| Field on Screen | What to Type |
|---|---|
| Warehouse Name | `Dispatch Area` |
| Is Group Warehouse | ❌ No |
| Company | `Sarbajira WMS` |
| Warehouse Type | `Good Stock` |
| Is Rejected Warehouse | ❌ No |

Click **Save** → `Dispatch Area - SS`.

### 5D — Rejection Area (Restricted / Damage Zone)

Click on **Main Warehouse - SS** → **Add Child**:

| Field on Screen | What to Type |
|---|---|
| Warehouse Name | `Rejection Area` |
| Is Group Warehouse | ❌ No |
| Company | `Sarbajira WMS` |
| Warehouse Type | `Rejected / Damage Stock` |
| Is Rejected Warehouse | ✅ Tick — marks this as restricted stock zone |

Click **Save** → `Rejection Area - SS`.

> Stock in this warehouse is **restricted** — it will NOT appear in sales order reservations or pick lists.

### 5E — Rack R1 (Storage Zone)

Click on **Main Warehouse - SS** → **Add Child**:

| Field on Screen | What to Type |
|---|---|
| Warehouse Name | `Rack R1` |
| Is Group Warehouse | ✅ Tick |
| Company | `Sarbajira WMS` |
| Warehouse Type | `Good Stock` |

Click **Save** → `Rack R1 - SS`.

### 5F — Shelf S1

Click on **Rack R1 - SS** → **Add Child**:

| Field on Screen | What to Type |
|---|---|
| Warehouse Name | `Shelf S1` |
| Is Group Warehouse | ✅ Tick |
| Company | `Sarbajira WMS` |
| Warehouse Type | `Good Stock` |

Click **Save** → `Shelf S1 - SS`.

### 5G — Bins B1 to B5 (Storage Locations)

Create 5 bins under **Shelf S1 - SS**:

| Field on Screen | Bin B1 | Bin B2 | Bin B3 | Bin B4 | Bin B5 |
|---|---|---|---|---|---|
| Warehouse Name | `Bin B1` | `Bin B2` | `Bin B3` | `Bin B4` | `Bin B5` |
| Is Group Warehouse | ❌ No | ❌ No | ❌ No | ❌ No | ❌ No |
| Company | `Sarbajira WMS` | same | same | same | same |
| Warehouse Type | `Good Stock` | same | same | same | same |
| Is Rejected Warehouse | ❌ No | same | same | same | same |

Save each separately.

### Final Warehouse Tree

```
Main Warehouse - SS  (Group)
├── Receiving Area - SS
├── Dispatch Area - SS
├── Rejection Area - SS  ← Is Rejected Warehouse = Yes (Restricted / Damage)
└── Rack R1 - SS  (Group)
    └── Shelf S1 - SS  (Group)
        ├── Bin B1 - SS
        ├── Bin B2 - SS
        ├── Bin B3 - SS
        ├── Bin B4 - SS
        └── Bin B5 - SS
```

### 5H — Set Default Warehouse in Stock Settings

**Go to:** `Stock → Stock Settings → Tab: Defaults`

| Field on Screen | Set To |
|---|---|
| Default Warehouse | `Receiving Area - SS` |

Click **Save**.

---

## Step 6 — Quality Inspection Parameters

> Each parameter (Weight, Dimensions, etc.) must be created as a separate record before you can add it to a QC Template.

**Go to:** `Stock → Quality Inspection Parameter → New`

Create each one:

**Parameter 1:**

| Field on Screen | What to Type |
|---|---|
| Parameter | `Dimensions` |
| Description | `Check part dimensions against engineering drawing` |

**Parameter 2:**

| Field on Screen | What to Type |
|---|---|
| Parameter | `Weight` |
| Description | `Weigh each piece on digital scale` |

**Parameter 3:**

| Field on Screen | What to Type |
|---|---|
| Parameter | `Visual Inspection` |
| Description | `Check for cracks, chips, discoloration — must be defect-free` |

**Parameter 4:**

| Field on Screen | What to Type |
|---|---|
| Parameter | `Friction Thickness` |
| Description | `Measure with vernier caliper — minimum 8mm required` |

**Parameter 5:**

| Field on Screen | What to Type |
|---|---|
| Parameter | `Surface Finish` |
| Description | `Check for burrs or rough edges — must be smooth` |

Click **Save** after each one.

---

## Step 7 — Quality Inspection Template

**Go to:** `Stock → Quality Inspection Template → New`

| Field on Screen | What to Type |
|---|---|
| Quality Inspection Template Name | `Brake Liner QC` |

In the **Parameters table**, click **Add Row** for each:

| Parameter | Numeric | Min Value | Max Value | Acceptance Criteria Value |
|---|---|---|---|---|
| `Dimensions` | ❌ No | — | — | `As per drawing` |
| `Weight` | ✅ Yes | `0.45` | `0.55` | — |
| `Visual Inspection` | ❌ No | — | — | `No defects` |
| `Friction Thickness` | ✅ Yes | `8` | `20` | — |
| `Surface Finish` | ❌ No | — | — | `Smooth, no burrs` |

Click **Save**.

---

## Step 8 — Supplier Master

**Go to:** `Buying → Supplier → New`

The form has tabs: Details, Tax, Address & Contact, Accounting, Settings, Portal Users.

---

### Tab: Details

#### Top fields

| Field on Screen | What to Type |
|---|---|
| Supplier Name | `ABC Manufacturing` |
| Country | `India` |
| Supplier Group | `Raw Material` |
| Supplier Type | `Company` |
| Is Transporter | ❌ Untick |

#### Defaults section

| Field on Screen | What to Type | Notes |
|---|---|---|
| Billing Currency | `INR` | |
| Price List | `Standard Buying` | |
| Default Payment Terms Template | `Net 30` | Type and create if not exists |
| Is Internal Supplier | ❌ Untick | |

Click **Save**.

---

### Tab: Tax

| Field on Screen | What to Type | Notes |
|---|---|---|
| Tax ID | *(supplier's GSTIN)* | Your supplier's GST number |
| Tax Category | *(leave blank)* | Optional |
| Tax Withholding Category | *(leave blank)* | Optional — for TDS |

Click **Save**.

---

### Tab: Settings

| Field on Screen | Set To | Notes |
|---|---|---|
| Allow Purchase Invoice Creation Without Purchase Order | ❌ Untick | Enforces PO-first flow |
| Allow Purchase Invoice Creation Without Purchase Receipt | ❌ Untick | Enforces GRN-first flow |
| Is Frozen | ❌ Untick | |
| Disabled | ❌ Untick | |

Click **Save**.

---

### Tab: Address & Contact

The **Supplier Primary Address** and **Supplier Primary Contact** fields on this tab auto-fill once you create an address and contact record below.

### Supplier Address

On the **Address & Contact** tab, click **New Address**:

| Field on Screen | What to Type |
|---|---|
| Address Title | `ABC Manufacturing - Main` |
| Address Type | `Billing` |
| Address Line 1 | *(supplier's street address)* |
| Address Line 2 | *(area / locality)* |
| City | *(supplier's city)* |
| State | *(supplier's state)* |
| Country | `India` |
| Pincode | *(6-digit PIN)* |
| Is Primary Address | ✅ Tick |
| Is Shipping Address | ✅ Tick |

Click **Save**. You will be returned to the Supplier form — the **Supplier Primary Address** field now auto-fills.

### Supplier Contact

Still on the **Address & Contact** tab, click **New Contact**:

| Field on Screen | What to Type | Notes |
|---|---|---|
| First Name | *(contact person's first name)* | |
| Last Name | *(contact person's last name)* | |
| Salutation | `Mr.` or `Ms.` | Optional |
| Designation | `Purchase Manager` | Person's role at supplier |
| Department | *(department name)* | Optional |

Scroll to **Contact Details** section (phone and email):

| Field on Screen | What to Type |
|---|---|
| Mobile No | *(mobile number)* |
| Phone | *(office landline)* |
| Email Address | *(supplier contact's email)* |

Scroll to **Reference** section:

| Field on Screen | Set To |
|---|---|
| Is Primary Contact | ✅ Tick |

Scroll to **Links** table — click **Add Row**. This links the contact to the supplier:

| Column | Value |
|---|---|
| Link Document Type | `Supplier` |
| Link Name | `ABC Manufacturing` |

Click **Save**. The **Supplier Primary Contact** field on the Address & Contact tab now auto-fills. If it doesn't, click the field and select manually.

---

## Step 9 — Customer Master

**Go to:** `Selling → Customer → New`

The form has tabs: Details, Address & Contact, Tax, Accounting, Sales Team, Settings, Portal Users. Almost all fields are on the **Details** tab — it is one long scrollable page.

---

#### Top fields (no section header)

| Field on Screen | What to Type |
|---|---|
| Customer Name | `TVS Dealer Chennai` |
| Customer Type | `Company` |
| Customer Group | `Commercial` |
| Territory | `India` |
| Disabled | ❌ Untick |
| Is Internal Customer | ❌ Untick |
| Billing Currency | `INR` |
| Default Price List | `Standard Selling` |

---

#### Section: Primary Address and Contact

Leave Customer Primary Address and Customer Primary Contact blank for now — these auto-fill after you create the address and contact below.

---

#### Section: Default Accounts

Leave the Accounts table blank unless you need a non-standard receivable account.

---

#### Section: Credit Limit and Payment Terms

| Field on Screen | What to Type |
|---|---|
| Default Payment Terms Template | `Net 30` |

---

#### Section: More Information (scroll down)

| Field on Screen | What to Type | Notes |
|---|---|---|
| Is Frozen | ❌ Untick | |
| Allow Sales Invoice Creation Without Sales Order | ❌ Untick | Enforces SO-first flow |
| Allow Sales Invoice Creation Without Delivery Note | ❌ Untick | Enforces DN-first flow |

In the **Credit Limit** table (also in this section), click **Add Row**:

| Column | Value |
|---|---|
| Company | `Sarbajira WMS` |
| Credit Limit | `500000` |
| Bypass Credit Limit Check at Sales Order | ❌ Untick |

Leave Sales Team table, Loyalty Program, Sales Partner, Commission Rate blank.

Click **Save**.

---

### Tab: Tax

| Field on Screen | What to Type | Notes |
|---|---|---|
| Tax ID | *(dealer's GSTIN)* | |
| Tax Category | *(leave blank)* | Optional — for GST-specific rules |
| Tax Withholding Category | *(leave blank)* | Optional — for TDS |

Click **Save**.

---

### Customer Address

Click the **Address & Contact** tab → **New Address**:

| Field on Screen | What to Type |
|---|---|
| Address Title | `TVS Dealer Chennai - Billing` |
| Address Type | `Billing` |
| Address Line 1 | *(street address)* |
| Address Line 2 | *(area)* |
| City | `Chennai` |
| State | `Tamil Nadu` |
| Country | `India` |
| Pincode | *(6-digit PIN)* |
| Is Primary Address | ✅ Tick |
| Is Shipping Address | ✅ Tick |

Click **Save**.

### Customer Contact

Still on the **Address & Contact** tab, click **New Contact**:

| Field on Screen | What to Type |
|---|---|
| First Name | *(contact person's first name)* |
| Last Name | *(contact person's last name)* |
| Designation | `Sales Manager` |
| Mobile No | *(mobile number)* |
| Email Address | *(contact email)* |
| Is Primary Contact | ✅ Tick |

In the **Links** table, click **Add Row**:

| Column | Value |
|---|---|
| Link Document Type | `Customer` |
| Link Name | `TVS Dealer Chennai` |

Click **Save**.

> After saving address and contact, go back to Customer → Details tab. In **Primary Address and Contact** section the **Customer Primary Address** and **Customer Primary Contact** fields auto-fill. If they don't, select manually.

> **Known gap — address/contact "linked" to the Customer but not selectable elsewhere:** The Customer's own `Customer Primary Address` / `Customer Primary Contact` fields are just a shortcut reference — they can auto-fill correctly even when the Address/Contact record's own **Links** table (the same table you just added a row to above) never actually got saved. If later, on a *different* form (e.g. a Delivery Trip's Delivery Stop row, or anywhere else that searches "addresses/contacts linked to this Customer"), your existing address/contact don't show up and only "Create New" is offered — the fix is to open that Address/Contact record directly, check its **Links** table, and confirm it has a row with `Link Document Type: Customer, Link Name: <this customer>`. Add it manually if missing. Same applies to Suppliers and their addresses/contacts.

---

## Step 10 — GST Account + Item Tax Template

> The Standard India chart of accounts auto-creates a `Duties and Taxes - SS` group account. You need to create `Output GST - SS` as a leaf account under it — this is a one-time step done via the Account form.

### 10A — Create the Output GST Account

**Go to:** `Accounting → Account → New`

| Field on Screen | What to Type | Notes |
|---|---|---|
| Account Name | `Output GST` | ERPNext appends ` - SS` automatically |
| Parent Account | `Duties and Taxes - SS` | Already exists — select it from the dropdown |
| Is Group | ❌ No | This is a leaf account, not a folder |
| Account Type | `Tax` | Select from dropdown |
| Account Currency | `INR` | |

Click **Save** → the account is created as `Output GST - SS`.

> To verify: `Accounting → Account` → search `Output GST`. You should see `Output GST - SS` with Account Type = Tax and parent = `Duties and Taxes - SS`.

### 10B — Create the Item Tax Template

**Go to:** `Accounting → Item Tax Template → New`

| Field on Screen | What to Type |
|---|---|
| Title | `GST 18%` |
| Company | *(your company — auto-filled)* |
| Disabled | ❌ No |

In the **Tax Rates** table, click **Add Row**:

| Column | Value |
|---|---|
| Tax | `Output GST - SS` |
| Tax Rate | `18` |

Click **Save**.

---

## Step 11 — Item (Part Master)

**Go to:** `Stock → Item → New`

The Item form has tabs: Details, Inventory, Accounting, Purchasing, Sales, Tax, Quality, Manufacturing. Fill each tab below.

---

### Tab: Details

| Field on Screen | What to Type | Notes |
|---|---|---|
| Item Code | `BL001` | Your **internal part code** — unique, cannot change later |
| Item Name | `Brake Liner` | Display name |
| Item Group | `Finished Goods` | Select from dropdown (created in Step 3) |
| Default Unit of Measure | `Nos` | |
| Maintain Stock | ✅ Tick | Enables warehouse tracking |
| Description | `Brake Liner - Automotive brake friction material` | |

Leave all other fields at their defaults:

| Field | Leave As |
|---|---|
| Disabled | ❌ |
| Allow Alternative Item | ❌ |
| Has Variants | ❌ — BL001 has no variants |
| Variant Based On | *(hidden — only appears when Has Variants is ticked)* |
| Variant Attributes table | *(hidden — only appears when Has Variants is ticked)* |
| Opening Stock | *(blank)* |
| Valuation Rate | *(blank)* |
| Standard Selling Rate | *(blank)* |
| Is Fixed Asset | ❌ |
| Brand | *(blank)* |
| Units of Measure table | *(leave default Nos row as-is)* |

---

### Tab: Inventory

#### Inventory Settings section (top of tab)

| Field on Screen | What to Type | Notes |
|---|---|---|
| Default Material Request Type | `Purchase` | |
| Valuation Method | *(leave blank)* | Inherits FIFO from Stock Settings |
| Weight Per Unit | `0.5` | In Kg |
| Weight UOM | `Kg` | |

Leave Shelf Life In Days blank for now — it will be filled after ticking Has Expiry Date below.

#### Barcodes table — click **Add Row**:

| Column | Value |
|---|---|
| Barcode | *(scan or type the barcode)* |
| Barcode Type | `EAN` |

#### Auto re-order section — Reorder level based on Warehouse table, click **Add Row**:

| Column | Value | Notes |
|---|---|---|
| Check in (group) | `Main Warehouse - SS` | Checks total stock across all bins under this group |
| Request for | `Bin B5 - SS` | Which bin to restock when triggered |
| Re-order Level | `1000` | Trigger reorder when stock falls below this |
| Re-order Qty | `5000` | Units to request |
| Material Request Type | `Purchase` | |

#### Serial Nos and Batches section

| Field on Screen | Set To | Notes |
|---|---|---|
| Has Batch No | ✅ Tick | Enables batch tracking — required for traceability and FEFO |
| Has Expiry Date | ✅ Tick | Required for FEFO picking |
| Shelf Life In Days | `365` | Appears after ticking Has Expiry Date |
| Has Serial No | ❌ No | Only tick for individually serialised parts |

---

### Tab: Accounting

#### Item Defaults table — click **Add Row**:

| Column | Value |
|---|---|
| Company | `Sarbajira WMS` |
| Default Warehouse | `Bin B5 - SS` |

Leave Deferred Accounting section (Enable Deferred Expense, Enable Deferred Revenue) unticked.

---

### Tab: Purchasing

| Field on Screen | What to Type | Notes |
|---|---|---|
| Default Purchase Unit of Measure | `Nos` | |
| Minimum Order Qty | `1000` | |
| Safety Stock | `500` | |
| Allow Purchase | ✅ Tick | |
| Lead Time in days | `7` | Average days supplier takes to deliver |

#### Supplier Details section — Supplier Items table, click **Add Row**:

| Column | Value |
|---|---|
| Supplier | `ABC Manufacturing` |
| Supplier Part Number | `ABC-BL-100` |

#### Foreign Trade Details section

| Field on Screen | What to Type | Notes |
|---|---|---|
| Country of Origin | `India` | |
| Customs Tariff Number | *(your HSN code, e.g. 8708)* | This is the HSN field |

---

### Tab: Sales

| Field on Screen | What to Type | Notes |
|---|---|---|
| Default Sales Unit of Measure | `Nos` | |
| Allow Sales | ✅ Tick | |
| Max Discount (%) | `5` | |

#### Customer Details section — Customer Items table, click **Add Row**:

| Column | Value |
|---|---|
| Customer Name | `TVS Dealer Chennai` |
| Customer Group | `Commercial` |
| Ref Code | `TVS-BL001` |

---

### Tab: Tax

#### Taxes table — click **Add Row**:

| Column | Value | Notes |
|---|---|---|
| Item Tax Template | `GST 18%` | Required — sets the tax rate for this item |
| Tax Category | *(leave blank)* | Optional |
| Valid From | *(leave blank)* | Leave blank = always applicable |
| Minimum Net Rate | `0` | Leave 0 = no restriction |
| Maximum Net Rate | `0` | Leave 0 = no restriction |

---

### Tab: Quality

| Field on Screen | Set To | Notes |
|---|---|---|
| Inspection Required before Purchase | ✅ Tick | QC must be done on every inbound receipt |
| Quality Inspection Template | `Brake Liner QC` | Select from dropdown (created in Step 7) |
| Inspection Required before Delivery | ❌ No | |

---

### Tab: Manufacturing

Leave all fields at their defaults (Include Item In Manufacturing, Supply Raw Materials for Purchase). No changes needed for this item.

---

Click **Save**.

---

### Item 2 — Raw Material Example (`RM001`)

> Repeat the full `Stock → Item → New` process for this item. Shown here as a shorter reference — same tabs, only the fields that differ from BL001 are called out. Anything not listed below (e.g. Tax tab, Barcodes) follows the same pattern as BL001.

**Go to:** `Stock → Item → New`

#### Tab: Details

| Field on Screen | What to Type | Notes |
|---|---|---|
| Item Code | `RM001` | |
| Item Name | `Rubber Compound Sheet` | |
| Item Group | `Raw Material` | Created in Step 3 |
| Default Unit of Measure | `Kg` | Sold/bought by weight, not piece count |
| Maintain Stock | ✅ Tick | |
| Description | `Rubber compound sheet — input material for brake liner production` | |

#### Tab: Inventory

| Field on Screen | What to Type | Notes |
|---|---|---|
| Default Material Request Type | `Purchase` | |
| Weight Per Unit | `1` | 1 Kg per Kg — UOM is already weight-based |
| Weight UOM | `Kg` | |
| Has Batch No | ✅ Tick | Rubber compound is batch-tracked for traceability |
| Has Expiry Date | ✅ Tick | |
| Shelf Life In Days | `730` | Compound degrades slower than the finished part |
| Has Serial No | ❌ No | |

Auto re-order (Reorder level based on Warehouse table), click **Add Row**:

| Column | Value |
|---|---|
| Check in (group) | `Main Warehouse - SS` |
| Request for | `Bin B1 - SS` |
| Re-order Level | `500` |
| Re-order Qty | `2000` |
| Material Request Type | `Purchase` |

#### Tab: Accounting

Item Defaults table — click **Add Row**:

| Column | Value |
|---|---|
| Company | `Sarbajira WMS` |
| Default Warehouse | `Bin B1 - SS` |

#### Tab: Purchasing

| Field on Screen | What to Type | Notes |
|---|---|---|
| Default Purchase Unit of Measure | `Kg` | |
| Minimum Order Qty | `500` | |
| Safety Stock | `200` | |
| Allow Purchase | ✅ Tick | |
| Lead Time in days | `10` | |

Supplier Details section — Supplier Items table, click **Add Row**:

| Column | Value |
|---|---|
| Supplier | `ABC Manufacturing` |
| Supplier Part Number | `ABC-RM-200` |

Foreign Trade Details:

| Field on Screen | What to Type |
|---|---|
| Country of Origin | `India` |
| Customs Tariff Number | `4005` |

#### Tab: Sales

| Field on Screen | Set To | Notes |
|---|---|---|
| Allow Sales | ❌ No | Raw material is consumed internally, not sold to customers — leave the whole Sales tab and Customer Items table blank |

#### Tab: Tax

Same pattern as BL001 — Taxes table, **Add Row**: `Item Tax Template = GST 18%`.

#### Tab: Quality

| Field on Screen | Set To | Notes |
|---|---|---|
| Inspection Required before Purchase | ❌ No | Shows the guide also supports items that skip QC — not every item needs the Step 6/7 template |
| Inspection Required before Delivery | ❌ No | |

#### Tab: Manufacturing

Leave defaults.

Click **Save**.

---

### Item 3 — Packing Material Example (`PM001`)

> Same process again — the simplest of the three, showing the minimum viable item entry.

**Go to:** `Stock → Item → New`

#### Tab: Details

| Field on Screen | What to Type | Notes |
|---|---|---|
| Item Code | `PM001` | |
| Item Name | `Corrugated Box 12x12` | |
| Item Group | `Packing Material` | Created in Step 3 |
| Default Unit of Measure | `Nos` | |
| Maintain Stock | ✅ Tick | |
| Description | `Corrugated shipping box, 12"x12", for packing finished goods` | |

#### Tab: Inventory

| Field on Screen | What to Type | Notes |
|---|---|---|
| Default Material Request Type | `Purchase` | |
| Weight Per Unit | `0.05` | |
| Weight UOM | `Kg` | |
| Has Batch No | ❌ No | Packing material doesn't need batch/expiry tracking |
| Has Expiry Date | ❌ No | |
| Has Serial No | ❌ No | |

Default Warehouse (Accounting tab → Item Defaults table, **Add Row**):

| Column | Value |
|---|---|
| Company | `Sarbajira WMS` |
| Default Warehouse | `Bin B2 - SS` |

#### Tab: Purchasing

| Field on Screen | What to Type | Notes |
|---|---|---|
| Default Purchase Unit of Measure | `Nos` | |
| Minimum Order Qty | `2000` | |
| Safety Stock | `1000` | |
| Allow Purchase | ✅ Tick | |
| Lead Time in days | `5` | |

Supplier Details — Supplier Items table, click **Add Row**:

| Column | Value |
|---|---|
| Supplier | `ABC Manufacturing` |
| Supplier Part Number | `ABC-PM-050` |

Foreign Trade Details:

| Field on Screen | What to Type |
|---|---|
| Country of Origin | `India` |
| Customs Tariff Number | `4819` |

#### Tab: Sales

| Field on Screen | Set To |
|---|---|
| Allow Sales | ❌ No |

#### Tab: Tax

Taxes table — **Add Row**: `Item Tax Template = GST 18%`.

#### Tab: Quality

Both Inspection Required fields — leave unticked (❌ No).

#### Tab: Manufacturing

Leave defaults.

Click **Save**.

---

## Step 12 — Item Price

**Go to:** `Stock → Item Price → New`

Create a buying price:

| Field on Screen | What to Type |
|---|---|
| Item Code | `BL001` |
| Price List | `Standard Buying` |
| Rate | `80` |
| Currency | `INR` |
| Valid From | *(today's date)* |

Click **Save**.

Create a selling price — go to **Stock → Item Price → New** again:

| Field on Screen | What to Type |
|---|---|
| Item Code | `BL001` |
| Price List | `Standard Selling` |
| Rate | `100` |
| Currency | `INR` |
| Valid From | *(today's date)* |

Click **Save**.

---

### Prices for RM001 and PM001

Both are purchased-only items (Allow Sales was left unticked on both), so create a **buying price only** for each — no selling price needed.

**RM001:**

| Field on Screen | What to Type |
|---|---|
| Item Code | `RM001` |
| Price List | `Standard Buying` |
| Rate | `220` |
| Currency | `INR` |
| Valid From | *(today's date)* |

Click **Save**.

**PM001:**

| Field on Screen | What to Type |
|---|---|
| Item Code | `PM001` |
| Price List | `Standard Buying` |
| Rate | `15` |
| Currency | `INR` |
| Valid From | *(today's date)* |

Click **Save**.

---

## Step 13 — Putaway Rules (Auto-Binning)

> Putaway Rules tell the system where to automatically place goods when they arrive. This is the "auto allocation" for binning.

**Go to:** `Stock → Putaway Rule → New`

| Field on Screen | What to Type | Notes |
|---|---|---|
| Item | `BL001` | |
| Item Name | *(auto-filled: Brake Liner)* | Read-only |
| Warehouse | `Bin B5 - SS` | Target bin where this item should go |
| Priority | `1` | Lower number = tried first |
| Capacity | `6000` | Max pieces this bin can hold |
| Stock UOM | *(auto-filled: Nos)* | |
| Company | `Sarbajira WMS` | |
| Disable | ❌ No | |

Click **Save**.

> When goods arrive and you tick **Apply Putaway Rule** on the Purchase Receipt, the system automatically assigns items to the bin defined here — **but only on receipts with zero Rejected Quantity** (see the callout in Step 17). For any receipt that has a rejection, this Putaway Rule record still defines *where the item belongs*, but getting it there is done manually via Stock Entry (Step 19B) instead of the checkbox.

Repeat for the other two items, same form (`Stock → Putaway Rule → New`):

**RM001:**

| Field on Screen | What to Type |
|---|---|
| Item | `RM001` |
| Warehouse | `Bin B1 - SS` |
| Priority | `1` |
| Capacity | `3000` |
| Company | `Sarbajira WMS` |

Click **Save**.

**PM001:**

| Field on Screen | What to Type |
|---|---|
| Item | `PM001` |
| Warehouse | `Bin B2 - SS` |
| Priority | `1` |
| Capacity | `10000` |
| Company | `Sarbajira WMS` |

Click **Save**.

---

## Step 14 — User Roles & Permissions

> ERPNext ships with all the roles needed for WMS. You do not need to create new roles. The process is: **create a user first, then assign roles to that user.**

---

### Part A — Create a User

**Go to:** `Setup → User → New`

Fill the following fields:

| Field on Screen | What to Type | Notes |
|---|---|---|
| Email | *(user's email, e.g. `ramesh@sarbajira.com`)* | This is the login ID |
| First Name | *(first name)* | |
| Last Name | *(last name)* | |
| Username | *(short login name, e.g. `ramesh`)* | Optional — email is used if blank |
| Send Welcome Email | ✅ Tick | Sends a link to the user to set their own password |

If you do not want to send email, untick **Send Welcome Email** and set the password manually:

Scroll to **Change Password** section:

| Field | Value |
|---|---|
| Set New Password | *(type a temporary password)* |

Click **Save**. The user is created.

---

### Part B — Assign Roles to the User

After saving, scroll down on the same User form to the **Roles** section. It shows a list of all available roles with tick boxes. Tick the roles the user needs.

Use this table to decide which roles to assign based on the person's job:

| Job in Your Warehouse | Roles to Tick |
|---|---|
| **Receiver** — creates GRN / Purchase Receipt | `Purchase User` + `Stock User` |
| **QC Inspector** — creates Quality Inspections | `Quality Manager` + `Stock User` |
| **Picker** — works with Pick Lists | `Stock User` + `Delivery User` |
| **Packer** — creates Packing Slips | `Stock User` + `Delivery User` |
| **Dispatcher** — submits Delivery Notes | `Delivery Manager` + `Stock User` |
| **Purchase Officer** — creates Purchase Orders | `Purchase Manager` + `Stock User` |
| **Sales Officer** — creates Sales Orders | `Sales Manager` + `Sales User` |
| **Finance Staff** — invoices and payments | `Accounts User` |
| **Finance Manager** — full accounts access | `Accounts Manager` + `Accounts User` |
| **Warehouse Manager** — full stock control | `Stock Manager` + `Stock User` |
| **Admin / IT** — full system access | `System Manager` |

> Tick only what the person actually needs. Giving everyone System Manager bypasses all restrictions.

Click **Save**.

---

### Part C — What each role actually controls

| Role | Can Do |
|---|---|
| `Stock User` | View and create Stock Entries, Purchase Receipts, Pick Lists, Delivery Notes |
| `Stock Manager` | Everything Stock User can do + submit/cancel + configure Stock Settings |
| `Purchase User` | Create Purchase Orders and Purchase Receipts |
| `Purchase Manager` | Approve and submit Purchase Orders + Purchase Invoices |
| `Delivery User` | Create Pick Lists, Packing Slips, Delivery Notes |
| `Delivery Manager` | Submit and cancel Delivery Notes |
| `Quality Manager` | Create, submit, reject Quality Inspections |
| `Sales User` | Create Sales Orders |
| `Sales Manager` | Approve and submit Sales Orders + Delivery Notes |
| `Accounts User` | Create Purchase Invoices, Sales Invoices, Payment Entries |
| `Accounts Manager` | Submit and cancel accounting documents |
| `System Manager` | Full access — setup, users, permissions, everything |

---

### Part D — Users to create for this WMS flow

These are the users you need for the complete flow in this guide. Create each one via Part A, then assign the roles via Part B.

---

**User 1 — Purchase Officer**
> Creates Purchase Orders (Step 16)

| Field | Value |
|---|---|
| Email | `purchase@sarbajira.com` |
| First Name | *(your purchase officer's name)* |
| Roles | `Purchase Manager` + `Purchase User` + `Stock User` |

---

**User 2 — Receiver (GRN / Inbound)**
> Saves Purchase Receipts, fills Supplier Delivery Note, creates batch bundles, and does the manual putaway Stock Entry (Steps 17, 19)

| Field | Value |
|---|---|
| Email | `receiver@sarbajira.com` |
| First Name | *(receiver's name)* |
| Roles | `Purchase User` + `Stock User` |

---

**User 3 — QC Inspector**
> Creates and submits Quality Inspections (Step 18)

| Field | Value |
|---|---|
| Email | `qc@sarbajira.com` |
| First Name | *(QC person's name)* |
| Roles | `Quality Manager` + `Stock User` |

---

**User 4 — Sales Officer**
> Creates Sales Orders (Step 20)

| Field | Value |
|---|---|
| Email | `sales@sarbajira.com` |
| First Name | *(sales officer's name)* |
| Roles | `Sales Manager` + `Sales User` + `Stock User` |

---

**User 5 — Picker + Packer**
> Works Pick Lists and creates Packing Slips (Steps 21, 22)

| Field | Value |
|---|---|
| Email | `picker@sarbajira.com` |
| First Name | *(picker's name)* |
| Roles | `Stock User` + `Delivery User` |

---

**User 6 — Dispatcher**
> Submits Delivery Notes, fills vehicle details (Steps 22, 23)

| Field | Value |
|---|---|
| Email | `dispatch@sarbajira.com` |
| First Name | *(dispatcher's name)* |
| Roles | `Delivery Manager` + `Stock User` |

---

**User 7 — Finance**
> Creates Purchase Invoices, Sales Invoices, Payment Entries (Steps 24, 25)

| Field | Value |
|---|---|
| Email | `finance@sarbajira.com` |
| First Name | *(finance person's name)* |
| Roles | `Accounts Manager` + `Accounts User` + `Purchase Manager` + `Sales Manager` |

---

**User 8 — Admin (you)**
> Full access — setup, masters, all corrections

| Field | Value |
|---|---|
| Email | *(your email — already exists from setup wizard)* |
| Roles | `System Manager` *(already assigned)* |

---

> **If one person does multiple jobs** — just assign all the roles for both jobs to that one user. Example: if the Receiver also does QC, assign `Purchase User` + `Stock User` + `Quality Manager` to one user.

---

### Part E — Fine-tune permissions (optional)

If you need to restrict a role further (e.g., Stock User can create but not submit):

**Go to:** `Setup → Role Permission Manager`

- Select the **Role** (e.g., `Stock User`)
- Select the **Document Type** (e.g., `Purchase Receipt`)
- Adjust the checkboxes: Read, Write, Create, Submit, Cancel, Delete

This gives per-role, per-DocType control.

---

## Step 15 — Party Specific Items (Supplier-Part / Customer-Part Restriction)

> Use this to pre-define which items a specific supplier can supply, or which items a specific customer can order. If a restricted item is used in a transaction with a non-linked party, the system warns.

**Go to:** `Selling → Party Specific Item → New`

**For Supplier restriction:**

| Field on Screen | What to Type |
|---|---|
| Party Type | `Supplier` |
| Party Name | `ABC Manufacturing` |
| Restrict Items Based On | `Item` |
| Based On Value | `BL001` |

Click **Save**.

**For Customer restriction:**

| Field on Screen | What to Type |
|---|---|
| Party Type | `Customer` |
| Party Name | `TVS Dealer Chennai` |
| Restrict Items Based On | `Item` |
| Based On Value | `BL001` |

Click **Save**.

---

---

# PART 2 — INWARD FLOW (Stock Coming In)

---

## Step 16 — Purchase Order

**Go to:** `Buying → Purchase Order → New`

### Tab: Details

| Field on Screen | What to Type | Notes |
|---|---|---|
| Series | `PO-.YYYY.-` | Leave default — this is your **unique PO reference** |
| Supplier | `ABC Manufacturing` | |
| Supplier Name | *(auto-filled)* | |
| Date | *(today)* | Auto-filled |
| Required By | *(expected delivery date)* | |
| Order Confirmation No | *(supplier's order acknowledgement no)* | Optional |
| Currency | `INR` | Auto-filled from supplier |
| Price List | `Standard Buying` | Auto-filled |
| Set Target Warehouse | `Receiving Area - SS` | Where goods will land |

### Items Table — click Add Row

| Column | Value | Notes |
|---|---|---|
| Item Code | `BL001` | |
| Item Name | *(auto-filled: Brake Liner)* | |
| Quantity | `5000` | |
| UOM | `Nos` | Auto-filled |
| Rate | `80` | Auto-filled from Item Price |
| Amount | *(auto: ₹4,00,000)* | |
| Supplier Part Number | `ABC-BL-100` | Auto-filled if set on Item |
| Target Warehouse | `Receiving Area - SS` | |

### Tab: Taxes and Charges

In the **Purchase Taxes and Charges Template** field, select `GST 18%`.

Or add manually in the **Taxes** table:

| Column | Value | Notes |
|---|---|---|
| Type | `On Net Total` | |
| Account Head | `Output GST - SS` | The actual ledger account from Step 10A — **not** `GST 18%` (that's the Item Tax Template name from Step 10B, a different doctype, not selectable here) |
| Rate | `18` | |

Click **Save**, then **Submit**.

> PO status becomes **To Receive and Bill**. The PO series number (e.g. `PO-2024-00001`) is the unique PO reference used in all subsequent steps.

---

## Step 17 — Purchase Receipt (Inbound / GRN)

> Always create from the Purchase Order — never create standalone.

**Go to:** `Buying → Purchase Order → open PO-2024-00001`

Click **Create → Purchase Receipt**.

### Tab: Details

| Field on Screen | Verify / Fill | Notes |
|---|---|---|
| Series | `MAT-GRN-.YYYY.-` | This is your **unique Inbound / IBD reference** — auto-generated |
| Supplier | `ABC Manufacturing` | Auto-filled |
| Supplier Delivery Note | *(enter supplier's invoice or challan number)* | **Supplier Invoice Reference** — type it here |
| Date | *(today)* | Auto-filled |
| Is Return | ❌ No | |
| Accepted Warehouse | `Receiving Area - SS` | Auto-filled from PO — stock lands here first as staging |
| Rejected Warehouse | `Rejection Area - SS` | Set this — rejected qty goes here |
| Apply Putaway Rule | ❌ **Untick** | **Do NOT tick this whenever the item has a Rejected Quantity.** See the callout below — this is a confirmed ERPNext core limitation, not optional. |
| Vehicle Number | *(truck/vehicle plate number)* | Optional |
| Transporter Name | *(transport company name)* | Optional |

> **Why "Apply Putaway Rule" stays unticked here:** In `erpnext/stock/doctype/purchase_receipt/purchase_receipt.py`, `before_validate()` re-runs the Putaway Rule engine on **every single Save**, for as long as the checkbox is ticked. The engine (`add_row()` in `putaway_rule.py`) unconditionally resets `rejected_qty` to `0` and clears the accepted batch bundle every time it runs — but it never touches `rejected_serial_and_batch_bundle`, so that field is left pointing at a bundle whose quantity no longer matches the (now-zeroed) row. Result: "Total quantity X in the Serial and Batch Bundle ... does not match with the quantity 0" on every save, with no way around it while the checkbox stays on. This only happens when Rejected Qty > 0 — a receipt with zero rejections can use Apply Putaway Rule freely and it works exactly as designed. Binning is instead done manually in Step 19 via a Stock Entry, right after this receipt is submitted.

### Items Table — verify each row

| Column | What to Check / Fill |
|---|---|
| Item Code | `BL001` |
| Received Quantity | `5000` *(total received from truck)* |
| Accepted Quantity | `4980` *(pieces that passed visual check on dock)* |
| Rejected Quantity | `20` *(pieces visibly damaged on arrival)* |
| UOM | `Nos` |
| Accepted Warehouse | `Receiving Area - SS` |
| Rejected Warehouse | `Rejection Area - SS` |
| Rate | `80` |
| Purchase Order | *(auto-filled — links this receipt to the PO)* |
| Quality Inspection | *(leave blank — will be linked after QC in Step 18)* |

After filling the items table, assign the batch — on the BL001 row click **"Add Serial / Batch No"** button (Accepted Qty):

| Field | Value |
|---|---|
| Batch No | `BL001-2026-001` *(new batch — create it)* |
| Qty | `4980` *(accepted qty — must exactly match the Accepted Quantity field)* |
| Expiry Date | *(365 days from today — required because Has Expiry Date = Yes)* |

Save the dialog. Then click **"Add Serial / Batch No (Rejected Qty)"** on the same row:

| Field | Value |
|---|---|
| Batch No | `BL001-2026-001-REJ` *(a distinct batch — do NOT reuse the accepted batch name, it causes the two bundles to overwrite each other instead of being created independently)* |
| Qty | `20` |

Save the dialog.

> **Do NOT submit yet.** QC must be completed first.

Click **Save** (not Submit).

---

## Step 18 — Quality Inspection (QC)

> Inspect the received goods before accepting them into stock.

**From the Purchase Receipt**, in the Items table, click the **Quality Inspection** link icon on the item row.

Or go to: `Stock → Quality Inspection → New`

| Field on Screen | What to Type | Notes |
|---|---|---|
| Inspection Type | `Incoming` | |
| Reference Type | `Purchase Receipt` | Select from dropdown |
| Reference Name | *(select your saved Purchase Receipt)* | Links QC to the GRN |
| Item Code | `BL001` | Auto-filled |
| Batch No | `BL001-2026-001` | Select the accepted batch created in Step 17 — inspect the accepted lot, not the rejected sub-batch |
| Sample Size | `50` | No. of pieces inspected |
| Inspected By | *(select QC user)* | |
| Quality Inspection Template | `Brake Liner QC` | Auto-loaded from Item |

### Before filling readings — tick Manual Inspection

Find the **Manual Inspection** checkbox on the QI form and **tick it**.

> This is critical. Without it, ERPNext auto-calculates each row's Status by comparing Reading Value against the acceptance criteria text. If they don't match exactly, it forces Status = Rejected regardless of what you set. Ticking Manual Inspection means the inspector decides the status.

### Readings Table — fill actual measured values

The table columns on screen are: **No. / Parameter / Status / Numeric / Reading Value / Reading 1**

| Parameter | Reading 1 | Status |
|---|---|---|
| Dimensions | `As per drawing` | `Accepted` |
| Weight | `0.50` | `Accepted` *(within 0.45–0.55)* |
| Visual Inspection | `No defects` | `Accepted` |
| Friction Thickness | `9` | `Accepted` *(above 8mm min)* |
| Surface Finish | `Smooth, no burrs` | `Accepted` |

> All rows default to **Rejected** when loaded. Change each row's Status to `Accepted` after filling Reading 1.
> **Numeric** is auto-filled from the template — do not change it.

After all rows are `Accepted`, set the **Status** field at the **top of the form** to `Accepted`.

Click **Save**, then **Submit**.

If any parameter genuinely fails: leave that row as `Rejected` — the top Status will automatically become `Rejected`.

Click **Save**, then **Submit**.

> **QC Rejection flow:** If Status = Rejected, go back to the Purchase Receipt, reduce the Accepted Qty and move the rejected qty into Rejected Warehouse. That stock becomes restricted (not available for sales or picking).

---

## Step 19 — Submit Purchase Receipt + Manual Putaway (Binning)

**Go back to the Purchase Receipt.**

You will see the Quality Inspection status shows as Accepted on the item row.

Click **Submit**.

> Since **Apply Putaway Rule** was left unticked (Step 17), ERPNext does **not** auto-route anything here. Both quantities land exactly where the item row said:
> - **Accepted Qty (4980)** → `Receiving Area - SS` (staging — not yet in its home bin)
> - **Rejected Qty (20)** → `Rejection Area - SS` (restricted — not available for orders, correct final location, nothing more to do for this portion)

### 19A — Verify staged stock

**Go to:** `Stock → Stock Balance`, filter Item = `BL001`. You should see:
- `Receiving Area - SS` → Qty: **4980**
- `Rejection Area - SS` → Qty: **20**

### 19B — Manually put away the accepted stock into its bin

> This replaces the auto-binning that "Apply Putaway Rule" would normally do. Since that checkbox can't be used on a receipt with a rejected quantity (see the callout in Step 17), the move into `Bin B5 - SS` is done as its own explicit Stock Entry — the same pattern the guide already uses elsewhere for manual stock movement (see Part 3 below, moving rejected stock back after rework).

**Go to:** `Stock → Stock Entry → New`

| Field on Screen | What to Type |
|---|---|
| Stock Entry Type | `Material Transfer` |
| Source Warehouse | `Receiving Area - SS` |
| Target Warehouse | `Bin B5 - SS` |

**Items Table** — click **Add Row**:

| Column | Value |
|---|---|
| Item Code | `BL001` |
| Qty | `4980` |
| Batch No | `BL001-2026-001` *(the accepted batch from Step 17)* |
| Source Warehouse | `Receiving Area - SS` |
| Target Warehouse | `Bin B5 - SS` |

Click **Save**, then **Submit**.

### Verify Final Stock

**Go to:** `Stock → Stock Balance`, filter Item = `BL001`. You should now see:
- `Bin B5 - SS` → Qty: **4980** (unrestricted good stock, in its home bin)
- `Rejection Area - SS` → Qty: **20** (restricted damage stock)
- `Receiving Area - SS` → Qty: **0** (fully cleared out by the transfer)

---

---

# PART 3 — INVENTORY STATUS

---

After the Purchase Receipt is submitted, inventory is split into:

| Stock Type | Warehouse | Available For |
|---|---|---|
| **Unrestricted (Good)** | `Bin B5 - SS` (or any non-rejected warehouse) | Sales orders, pick lists, production |
| **Restricted (Rejected / Damage)** | `Rejection Area - SS` (`Is Rejected Warehouse = Yes`) | NOT available for orders or picking |

To view all inventory with warehouse-wise breakdown:

**Go to:** `Stock → Reports → Warehouse-wise Stock Balance`

To view batch-wise with expiry dates (FEFO):

**Go to:** `Stock → Reports → Batch-Wise Balance History`

To manually transfer rejected stock back after rework:

**Go to:** `Stock → Stock Entry → New` → Purpose: `Material Transfer`

---

---

# PART 4 — OUTWARD FLOW (Stock Going Out)

---

## Step 20 — Sales Order

**Go to:** `Selling → Sales Order → New`

### Tab: Details

| Field on Screen | What to Type | Notes |
|---|---|---|
| Series | `SAL-ORD-.YYYY.-` | Leave default — this is your **unique SO reference** |
| Customer | `TVS Dealer Chennai` | |
| Customer Name | *(auto-filled)* | |
| Order Type | `Sales` | |
| Date | *(today)* | Auto-filled |
| Delivery Date | *(when customer wants it)* | |
| Customer's Purchase Order | `TVS-PO-5512` | **Customer's reference number** — their PO number to you |
| Customer's Purchase Order Date | *(their PO date)* | |
| Currency | `INR` | Auto-filled |
| Price List | `Standard Selling` | Auto-filled |
| Set Source Warehouse | `Bin B5 - SS` | Default warehouse to pull stock from |
| Reserve Stock | ✅ Tick | Reserves qty against this SO immediately |

### Items Table — click Add Row

| Column | Value |
|---|---|
| Item Code | `BL001` |
| Item Name | *(auto-filled)* |
| Quantity | `1000` |
| UOM | `Nos` |
| Rate | `100` |
| Amount | *(auto: ₹1,00,000)* |
| Source Warehouse | `Bin B5 - SS` |
| Customer's Item Code | `TVS-BL001` *(auto-filled if set on Item)* |

### Tab: Taxes and Charges

Select `GST 18%` in the **Sales Taxes and Charges Template** field to auto-fill the row below.

Or add manually in the **Sales Taxes and Charges** table:

| Field on Screen | What to Fill | Notes |
|---|---|---|
| Type | `On Net Total` | |
| Account Head | `Output GST - SS` | The same GST ledger account from Step 10A — used for both Purchase and Sales side, since only one GST account was created |
| Description | *(leave as auto-filled, or blank)* | Optional |
| Is this Tax included in Basic Rate? | ❌ Leave unticked | Tax is additional on top of the rate, not baked into it |
| Cost Center | `Main - SS` | Leave as auto-filled default |
| Project | *(leave blank)* | Optional |
| Tax Rate | `18` | |
| Account Currency | `INR` | Leave as auto-filled |

Click **Save**, then **Submit**.

> SO status becomes **To Deliver and Bill**.

---

## Step 21 — Pick List

> Tells the warehouse worker which bin to pick from and exactly how many.

> **Note:** The Pick List Create button on the Sales Order may not appear (hidden when Stock Reservation is enabled or due to role conditions). Always create the Pick List directly via **Stock → Pick List → New**.

### Header fields

| Field | Value |
|---|---|
| Series | *(auto)* |
| Purpose | `Delivery` |
| Company | `Sarbajira Software` |
| Warehouse | *(leave blank — filled per row)* |
| Customer | `TVS Dealer Chennai` |
| Customer Name | *(auto-filled)* |

### Item Locations table — add a row manually

> **Note:** The Sales Order field in each row is only auto-populated when the Pick List is created via the Sales Order's Create button. When creating manually, it cannot be set through the UI. This is fine — the Delivery Note is created from the Sales Order directly (Step 22), not from the Pick List.

The visible columns in the table are: **Item, Qty, Picked Qty, Warehouse, Qty (in Stock UOM)**.

Click **Add Row**. Fill:

| Column | Value |
|---|---|
| Item | `BL001` |
| Qty | `1000` |
| Warehouse | *(leave blank)* |

Then click the **Get Item Locations** button at the top of the form.  
The system auto-fills **Warehouse = Bin B5 - SS** and **Batch No = BL001-2026-001** based on available stock (FEFO — picks the batch closest to expiry first).

Click **Save**, then **Submit**.

> **Note on Picker Allocation:** ERPNext Pick List does not have a "Picker" assignment field. Use the Remarks field or manage it outside the system.

> **Note on Pick List status staying "Open":** Because this Pick List was created manually (`Stock → Pick List → New`) rather than via the Sales Order's own "Create Pick List" button, the Delivery Note you create in Step 22 (from the Sales Order) has no way to link back to this Pick List's item row. As a result, this Pick List will **permanently show status "Open" / delivery_status "Not Delivered" / 0% delivered**, even after the Delivery Note is fully submitted and stock has genuinely moved out of the bin. This is a cosmetic side effect only — verify the real outcome via `Stock → Stock Balance`, not the Pick List's own status field. Do not try to "fix" this by resubmitting the Pick List; it's already submitted, and submitting an already-submitted document throws "Cannot submit."

---

## Step 22 — Delivery Note + Packing Slip (Consolidation)

### 22A — Delivery Note

**From the Sales Order** (or from the Pick List), click **Create → Delivery Note**.

| Field on Screen | Verify / Fill | Notes |
|---|---|---|
| Customer | `TVS Dealer Chennai` | Auto-filled |
| Customer Name | *(auto-filled)* | |
| Date | *(today)* | |
| Is Return | ❌ No | |
| Customer's Purchase Order No | `TVS-PO-5512` | Auto-filled from SO — **customer's reference** |
| Set Source Warehouse | `Bin B5 - SS` | |

### Items Table — verify

| Column | Value |
|---|---|
| Item Code | `BL001` |
| Item Name | `Brake Liner` |
| Quantity | `1000` |
| Rate | `100` |
| Warehouse | `Bin B5 - SS` |
| Against Sales Order | `SAL-ORD-2024-00001` *(auto-filled)* |
| Batch No | *(auto-filled from Pick List — `BL001-2026-001`)* |

> Do NOT submit yet — create Packing Slip first.

Click **Save**.

---

### 22B — Packing Slip (Consolidation / Box Details)

**From the Delivery Note**, click **Create → Packing Slip**.

| Field on Screen | What to Type | Notes |
|---|---|---|
| Delivery Note | *(auto-filled)* | Links to the DN |
| From Package No. | `1` | |
| To Package No. | `10` | 10 boxes total |
| Net Weight | `500` | 1000 pieces × 0.5 kg = 500 kg |
| Net Weight UOM | `Kg` | |
| Gross Weight | `520` | Including packaging |
| Gross Weight UOM | `Kg` | |

### Items Table — verify

| Column | Value |
|---|---|
| Item Code | `BL001` |
| Item Name | `Brake Liner` |
| Quantity | `100` *(per box — 10 boxes × 100 = 1000 total)* |
| Net Weight | `50` *(100 pieces × 0.5 kg)* |
| UOM | `Nos` |

Click **Save**, then **Submit**.

---

### 22C — Submit Delivery Note

**Go back to the Delivery Note.**

Click **Submit**.

> Stock in `Bin B5 - SS` reduces by 1000. Balance: 4980 − 1000 = **3980**.

---

## Step 23 — Dispatch (Vehicle Details)

> Vehicle details are recorded directly on the Delivery Note before submission. If you are dispatching multiple delivery notes in one vehicle, use Delivery Trip.

**On the Delivery Note (before or at submit time):**

| Field on Screen | What to Fill | Notes |
|---|---|---|
| Transporter | *(select transporter if registered as supplier)* | |
| Transporter Name | `XYZ Transport Co.` | |
| Transport Receipt No | `LR-20240101` | LR number / docket number |
| Vehicle No | `TN09AB1234` | Truck plate number |
| Transport Receipt Date | *(date of LR)* | |
| Driver | *(select if driver is in system)* | |
| Driver Name | `Ravi Kumar` | |

**For multi-stop dispatch (Delivery Trip):**

**Go to:** `Stock → Delivery Trip → New`

| Field on Screen | What to Type |
|---|---|
| Series | *(auto)* |
| Driver | *(select driver)* |
| Driver Name | *(auto-filled)* |
| Vehicle | *(select vehicle)* |
| Departure Time | *(datetime of dispatch)* |

In **Delivery Stop** table, click **Add Row** for each delivery:

| Column | Value |
|---|---|
| *(Delivery Note)* | `MAT-DN-2024-00001` |

Click **Save**, then **Submit**.

---

---

# PART 5 — FINANCE

---

## Step 24 — Supplier Payment (Purchase Invoice + Payment Entry)

### 23A — Purchase Invoice

> Always create from Purchase Receipt — not standalone.

**Go to:** `Buying → Purchase Receipt → open the receipt`

Click **Create → Purchase Invoice**.

| Field on Screen | Verify / Fill | Notes |
|---|---|---|
| Series | `ACC-PINV-.YYYY.-` | Auto-generated **unique invoice reference** |
| Supplier | `ABC Manufacturing` | Auto-filled |
| Supplier Invoice No | `ABC-INV-9902` | **Supplier's own invoice number** — type it here |
| Supplier Invoice Date | *(date on supplier's invoice)* | |
| Posting Date | *(today)* | |
| Is Return (Debit Note) | ❌ No | Only tick if this is a debit note against a rejection |
| Payment Terms Template | `Net 30` | Auto-filled from supplier |

### Items Table — verify

| Column | Value |
|---|---|
| Item | `BL001` |
| Accepted Qty | `4980` |
| Rate | `80` |
| Amount | `₹3,98,400` |
| Purchase Order | *(auto-filled — links PI to PO)* |
| Purchase Receipt | *(auto-filled — links PI to GRN)* |

### Taxes Table

GST 18% auto-filled from Purchase Taxes template.

Click **Save**, then **Submit**.

> Invoice status: **Unpaid**. Outstanding Amount shows what you owe the supplier.

---

### 23B — Debit Note for Rejected Goods (Supplier Rejection Ref)

If rejected goods need to be deducted from payment:

**Go to:** `Accounts → Purchase Invoice → open the original PI`

Click **Create → Return / Debit Note**.

| Field on Screen | Verify / Fill |
|---|---|
| Is Return (Debit Note) | ✅ Tick — auto-set |
| Return Against Purchase Invoice | *(auto-filled — links to original PI)* |
| Supplier Invoice No | `ABC-RET-01` *(rejection reference number)* |
| Posting Date | *(today)* |

In Items table, enter only the **rejected qty** and its amount.

Click **Save**, then **Submit**.

> This debit note reduces the amount payable to the supplier.

---

### 23C — Payment Entry to Supplier

**From the Purchase Invoice**, click **Create → Payment Entry**.

| Field on Screen | What to Fill | Notes |
|---|---|---|
| Payment Type | `Pay` | You are paying the supplier |
| Party Type | `Supplier` | Auto-filled |
| Party | `ABC Manufacturing` | Auto-filled |
| Paid Amount | `3,70,000` | Amount after deducting rejection if any |
| Mode of Payment | `Bank` or `Cash` | |
| Cheque/Reference No | *(bank transfer UTR / cheque no)* | |
| Cheque/Reference Date | *(payment date)* | |
| Account Paid From | *(your bank account)* | |

### Payment References Table

The outstanding Purchase Invoice appears automatically:

| Column | Value |
|---|---|
| Type | `Purchase Invoice` |
| Name | `ACC-PINV-2024-00001` |
| Outstanding | *(auto-filled)* |
| Allocated | *(enter amount to allocate)* |

Click **Save**, then **Submit**.

> PI status changes to **Paid** or **Partly Paid** depending on allocation.

---

## Step 25 — Customer Payment (Sales Invoice + Payment Entry)

### 24A — Sales Invoice

**From the Delivery Note**, click **Create → Sales Invoice**.

| Field on Screen | Verify | Notes |
|---|---|---|
| Customer | `TVS Dealer Chennai` | Auto-filled |
| Posting Date | *(today)* | |
| Payment Terms Template | `Net 30` | Auto-filled from customer |

All item, qty, rate, tax fields auto-filled from Delivery Note.

| Total Check | Expected |
|---|---|
| Net Total | `₹1,00,000` |
| GST 18% | `₹18,000` |
| Grand Total | `₹1,18,000` |
| Outstanding Amount | `₹1,18,000` |

Click **Save**, then **Submit**.

---

### 24B — Credit Note (Return from Customer)

If customer returns goods:

**Go to:** `Stock → Delivery Note → New`

| Field on Screen | What to Fill |
|---|---|
| Is Return | ✅ Tick |
| Return Against Delivery Note | *(select original DN)* |
| Issue Credit Note | ✅ Tick — auto-creates a credit note against the Sales Invoice |
| Customer | `TVS Dealer Chennai` |

Fill returned items in the Items table. Submit.

> A credit note (Sales Invoice with Is Return = Yes) is automatically created and linked to the original invoice.

---

### 24C — Payment Entry from Customer

**From the Sales Invoice**, click **Create → Payment Entry**.

| Field on Screen | What to Fill | Notes |
|---|---|---|
| Payment Type | `Receive` | Customer is paying you |
| Party Type | `Customer` | Auto-filled |
| Party | `TVS Dealer Chennai` | Auto-filled |
| Paid Amount | `118000` | |
| Mode of Payment | `Bank` or `Cash` | |
| Cheque/Reference No | *(customer's bank transfer ref)* | |
| Cheque/Reference Date | *(date customer paid)* | |
| Account Paid To | *(your bank account)* | |

### Payment References Table

| Column | Value |
|---|---|
| Type | `Sales Invoice` |
| Name | `ACC-SINV-2024-00001` |
| Outstanding | `₹1,18,000` |
| Allocated | `₹1,18,000` |

Click **Save**, then **Submit**.

> SI status changes to **Paid**.

To view all outstanding customer payments:

**Go to:** `Accounts → Reports → Accounts Receivable`

To view all outstanding supplier payments:

**Go to:** `Accounts → Reports → Accounts Payable`

---

---

# PART 6 — REPORTS

---

## Step 26 — Reports

### Stock Reports

| Report | Where |
|---|---|
| Stock Balance (qty per warehouse) | `Stock → Reports → Stock Balance` |
| Stock Ledger (every movement) | `Stock → Reports → Stock Ledger` |
| Batch-wise Stock with Expiry | `Stock → Reports → Batch-Wise Balance History` |
| Stock Ageing (FIFO age analysis) | `Stock → Reports → Stock Ageing` |
| Warehouse-wise Stock | `Stock → Reports → Warehouse-wise Stock Balance` |

### Purchase Reports

| Report | Where |
|---|---|
| POs pending receipt | `Buying → Reports → Purchase Order Items to Receive` |
| GRN summary | `Buying → Reports → Purchase Receipt Trends` |
| Supplier payments due | `Accounts → Reports → Accounts Payable` |

### Sales Reports

| Report | Where |
|---|---|
| SOs pending delivery | `Selling → Reports → Sales Order Trends` |
| Pick List status | `Stock → Pick List → list view, filter by Status` |
| Delivery performance | `Stock → Reports → Delivery Note Trends` |
| Customer payments due | `Accounts → Reports → Accounts Receivable` |

### GST Reports (India)

| Report | Where |
|---|---|
| GSTR-1 (outward supplies) | `Accounts → Reports → GSTR-1` |
| GSTR-2 (inward supplies) | `Accounts → Reports → GSTR-2` |
| GST Sales Register | `Accounts → Reports → GST Sales Register` |
| GST Purchase Register | `Accounts → Reports → GST Purchase Register` |

---

---

# VERIFICATION CHECKLIST

Use this to confirm everything is set up before going live.

```
MASTERS
[ ] Company: Sarbajira WMS → Accounting → Company
[ ] Stock Settings → Default Valuation = FIFO, Pick Batch By = Expiry, QC Action = Stop
[ ] Item Groups: Finished Goods, Components and Parts, Raw Material, Packing Material, Consumables, Spare Parts
[ ] Warehouse Types: Good Stock, Rejected / Damage Stock

WAREHOUSES (Stock → Warehouse → Tree View)
[ ] Main Warehouse - SS (Group)
    ├── Receiving Area - SS
    ├── Dispatch Area - SS
    ├── Rejection Area - SS (Is Rejected Warehouse = Yes)
    └── Rack R1 - SS (Group)
        └── Shelf S1 - SS (Group)
            ├── Bin B1 - SS
            ├── Bin B2 - SS
            ├── Bin B3 - SS
            ├── Bin B4 - SS
            └── Bin B5 - SS

QC PARAMETERS (Stock → Quality Inspection Parameter)
[ ] Dimensions
[ ] Weight
[ ] Visual Inspection
[ ] Friction Thickness
[ ] Surface Finish

QC TEMPLATE (Stock → Quality Inspection Template)
[ ] Brake Liner QC — with all 5 parameters

ITEM (Stock → Item)
[ ] BL001 - Brake Liner
    [ ] Item Group = Finished Goods
    [ ] Maintain Stock = Yes
    [ ] Has Batch No = Yes
    [ ] Has Expiry Date = Yes, Shelf Life = 365 days
    [ ] Valuation Method = FIFO
    [ ] Customs Tariff Number = (HSN code set)
    [ ] Item Tax Template = GST 18%
    [ ] Inspection Required before Purchase = Yes
    [ ] Quality Inspection Template = Brake Liner QC
    [ ] Default Warehouse = Bin B5 - SS
    [ ] Supplier Items: ABC Manufacturing / ABC-BL-100
    [ ] Customer Items: TVS Dealer Chennai / TVS-BL001

ITEM PRICE (Stock → Item Price)
[ ] BL001 / Standard Buying / ₹80
[ ] BL001 / Standard Selling / ₹100

PUTAWAY RULE (Stock → Putaway Rule)
[ ] BL001 → Bin B5 - SS → Priority 1 → Capacity 6000

SUPPLIER (Buying → Supplier)
[ ] ABC Manufacturing
    [ ] Payment Terms = Net 30
    [ ] Address added

CUSTOMER (Selling → Customer)
[ ] TVS Dealer Chennai
    [ ] Payment Terms = Net 30
    [ ] Credit Limit = ₹5,00,000
    [ ] Address added

PARTY SPECIFIC ITEMS
[ ] Supplier: ABC Manufacturing → Item: BL001
[ ] Customer: TVS Dealer Chennai → Item: BL001

INWARD TEST
[ ] PO created — Supplier: ABC Mfg, Qty: 5000
[ ] Purchase Receipt saved (not submitted) — Supplier Delivery Note filled, Apply Putaway Rule LEFT UNTICKED
[ ] Batch bundles created — Accepted (BL001-2026-001 / 4980), Rejected (BL001-2026-001-REJ / 20)
[ ] QC submitted — Status: Accepted, against batch BL001-2026-001
[ ] Purchase Receipt submitted — stock lands in Receiving Area (4980) + Rejection Area (20)
[ ] Stock Entry (Material Transfer) submitted — Receiving Area → Bin B5, Qty 4980
[ ] Stock Balance: Bin B5 = 4980, Rejection Area = 20, Receiving Area = 0

OUTWARD TEST
[ ] SO created — Customer: TVS Dealer, Customer PO: TVS-PO-5512
[ ] Pick List submitted — Qty 1000 from Bin B5
[ ] Delivery Note saved
[ ] Packing Slip submitted — 10 boxes × 100 qty
[ ] Delivery Note submitted — Stock Balance Bin B5 = 3980
[ ] Vehicle details filled on Delivery Note

FINANCE TEST
[ ] Purchase Invoice — Supplier Invoice No: ABC-INV-9902
[ ] Payment Entry (Pay) — ₹ allocated to PI
[ ] Sales Invoice — Grand Total ₹1,18,000
[ ] Payment Entry (Receive) — ₹1,18,000 allocated to SI
```

---

---

# KNOWN LIMITATIONS IN STANDARD ERPNEXT

These features from your requirements are NOT available as standard fields and would need custom development:

| What You Wanted | What ERPNext Has | Gap |
|---|---|---|
| FMFO (First Manufactured First Out) | FIFO and Expiry-based picking only | No manufacturing-date-based picking rule |
| Zone field on Item | Zone is the Warehouse hierarchy itself | Cannot tag an item to a fixed zone on the item record |
| Binner name / assignment field | Putaway Rules auto-assign bin location | No person assignment to a binning task |
| Picker name / assignment field on Pick List | Pick List has no picker field | No person assignment to picking task |
| Debit Note as separate DocType | Debit note = Purchase Invoice with Is Return ticked | Same form, not a separate document |
| Formal rejection tracking linked to supplier payment | Return Purchase Invoice links back to original | No standalone "Rejection Document" |
| "Apply Putaway Rule" + a Rejected Quantity on the same Purchase Receipt | Auto-binning works fine with zero rejections | Confirmed core bug: `before_validate()` re-runs the putaway engine on every save, which unconditionally zeroes `rejected_qty` and clears the accepted batch bundle each time, but never touches the rejected batch bundle — causing a permanent "quantity does not match" error for as long as the checkbox stays ticked. Workaround used throughout this guide: leave the checkbox unticked whenever a rejection is involved, and move accepted stock into its bin with a manual Stock Entry (Material Transfer) instead — see Step 19B. |
