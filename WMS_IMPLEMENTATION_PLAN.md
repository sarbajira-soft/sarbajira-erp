# Sarbajira WMS — Implementation Plan

**Client context:** TVS Brake Linings — receives Brake Liners from suppliers, stores in warehouse, picks and dispatches to dealers.

Three tracks run in order:
1. **Whitelabeling** — replace all ERPNext branding with Sarbajira identity
2. **Module Cleanup** — hide every sidebar module not needed for WMS
3. **WMS Feature Build** — configure existing modules + build the one missing doctype (Gate Entry)

---

## The Exact Flow to Implement

```
Supplier (ABC Manufacturing)
        ↓
  Purchase Order  (PO001 — 5000 Brake Liners)
        ↓
  Gate Entry      (truck arrives, vehicle + driver recorded)   ← BUILD THIS
        ↓
  Goods Receipt / GRN  (Purchase Receipt — stock = 5000)
        ↓
  Quality Inspection   (Pass / Fail / Hold)
        ↓
  Putaway              (Rack R1 → Shelf S2 → Bin B5)
        ↓
  Inventory Available  (Stock Ledger — BL001: 5000)
        ↓
  Sales Order          (SO001 — TVS Dealer Chennai — 1000 qty)
        ↓
  Pick List            (FIFO from Bin B5)
        ↓
  Packing Slip         (10 boxes × 100 items)
        ↓
  Delivery Note        (stock drops to 4000)
        ↓
  Sales Invoice        (₹1,00,000 + GST ₹18,000 = ₹1,18,000)
        ↓
  Payment Entry        (status → Paid)
        ↓
  Delivery Confirmation (order → Closed)
        ↓
  Return (if needed)   (50 damaged back → stock = 4050)
```

---

## Track 1 — Whitelabeling

### Step 1 — Prepare Logo Assets

Place these files in `erpnext/public/images/`:

| File | Dimensions | Usage |
|---|---|---|
| `sarbajira-logo.svg` | vector | Top bar, login page (primary) |
| `sarbajira-logo.png` | 200×60 px | Fallback |
| `sarbajira-favicon.svg` | 32×32 px | Browser tab |
| `sarbajira-email-logo.png` | 200×60 px | Outgoing emails |

---

### Step 2 — Update `erpnext/hooks.py`

```python
# BEFORE
app_title = "ERPNext"
app_icon = "fa fa-th"
app_logo_url = "/assets/erpnext/images/erpnext-logo.svg"
email_brand_image = "assets/erpnext/images/erpnext-logo.jpg"

# AFTER
app_title = "Sarbajira WMS"
app_icon = "fa fa-warehouse"
app_logo_url = "/assets/erpnext/images/sarbajira-logo.svg"
email_brand_image = "assets/erpnext/images/sarbajira-email-logo.png"
```

> `app_name = "erpnext"` must stay unchanged — it is the Python package name used in thousands of internal imports.

---

### Step 3 — Remove Old Logo Files

Delete from `erpnext/public/images/`:
- `erpnext-logo.svg`
- `erpnext-logo.png`
- `erpnext-favicon.svg`

---

### Step 4 — Patch Email Templates

```bash
grep -rl "ERPNext" erpnext/templates/ --include="*.html"
```

Open each file found and replace `ERPNext` with `Sarbajira WMS`.

---

### Step 5 — In-App Settings (after deploy)

| Where | What to update |
|---|---|
| `Settings → System Settings` | App Name → `Sarbajira WMS`, upload logo |
| `Settings → Website Settings` | Top-bar logo, footer text, favicon |
| `Settings → Letter Head` | Create Sarbajira letter head with logo |
| `Settings → Print Format` | Remove ERPNext branding from print formats |

---

### Step 6 — Build & Restart

```bash
bench build --app erpnext
bench restart
```

---

## Track 2 — Module Cleanup (Hide Unused Sidebar Items)

ERPNext ships with 20+ modules. For WMS we only need 6. Everything else must be hidden.

### Modules to KEEP

| Module | Why needed |
|---|---|
| **Stock** | GRN, Pick List, Packing, Delivery Note, Putaway, Inventory |
| **Buying** | Purchase Order, Supplier master |
| **Selling** | Sales Order, Customer master |
| **Accounts** | Sales Invoice, Payment Entry |
| **Quality Management** | Quality Inspection |
| **Setup / ERPNext Settings** | Item, Warehouse, User, Role masters |

### Modules to HIDE

| Workspace JSON | Path |
|---|---|
| CRM | `erpnext/crm/workspace/crm/crm.json` |
| Projects | `erpnext/projects/workspace/projects/projects.json` |
| Manufacturing | `erpnext/manufacturing/workspace/manufacturing/manufacturing.json` |
| Assets | `erpnext/assets/workspace/assets/assets.json` |
| Support | `erpnext/support/workspace/support/support.json` |
| ERPNext Integrations | `erpnext/erpnext_integrations/workspace/erpnext_integrations/erpnext_integrations.json` |
| Payables | `erpnext/accounts/workspace/payables/payables.json` |
| Receivables | `erpnext/accounts/workspace/receivables/receivables.json` |
| Financial Reports | `erpnext/accounts/workspace/financial_reports/financial_reports.json` |

### How to hide a workspace

In each JSON file listed above, set:

```json
"is_hidden": 1
```

It is already present as `"is_hidden": 0` in every workspace file — just flip it to `1`.

Example diff for CRM:
```diff
- "is_hidden": 0,
+ "is_hidden": 1,
```

Repeat for all 9 workspace files listed above.

### How to trim the Accounts workspace

The Accounts workspace currently shows Chart of Accounts, Journals, Ledgers, Tax reports, etc.
For WMS we only need Sales Invoice and Payment Entry visible.

File: `erpnext/accounts/workspace/accounting/accounting.json`

In the `links` array, set `"hidden": 1` on every entry that is NOT one of:
- Sales Invoice
- Payment Entry
- GST / Tax Report (keep for compliance)

---

## Track 3 — WMS Feature Build

### Part A — Configure Existing Modules

These modules already exist. They need data setup and configuration, not code.

#### Masters (one-time setup)

| What | How |
|---|---|
| Item: Brake Liner (BL001) | Item doctype — enable barcode, batch no, has_serial_no as needed |
| Warehouse: Main Warehouse | Warehouse doctype — tree: WH → Rack → Shelf → Bin |
| Supplier: ABC Manufacturing | Supplier doctype |
| Customer: TVS Dealer Chennai | Customer doctype |
| GST: 18% on Brake Liner | Item Tax Template |

#### Putaway Rules

File: `Stock → Putaway Rule`

Create rule:
- Item: BL001
- Warehouse: Main Warehouse
- Target Location: Rack R1 → Shelf S2 → Bin B5
- Capacity: define max qty per bin

#### Quality Inspection Template

File: `Stock → Quality Inspection Template`

Create template for Brake Liner:
- Parameter: Dimensions — Acceptance Criteria: within spec
- Parameter: Weight — Acceptance Criteria: 0.45–0.55 kg
- Parameter: Visual Check — Acceptance Criteria: No cracks/damage

Attach template to Item BL001 (`Quality Inspection Template` field on Item).

#### Picking Strategy

In `Stock Settings`, set:
- Pick Serial / Batch Based On: `FIFO` (or FEFO if batches have expiry)

---

### Part B — Build Gate Entry (New Doctype)

This is the **only missing doctype** in the entire WMS flow.

#### Purpose

Captures the moment a truck arrives at the warehouse gate — before GRN is created.
Security guard records vehicle details. Warehouse supervisor confirms expected material.
A "Create GRN" button on Gate Entry prefills the Purchase Receipt so operators don't re-enter data.

#### Fields

| Field Name | Fieldtype | Purpose |
|---|---|---|
| `name` | Auto (`GE-YYYY-#####`) | Unique reference |
| `entry_type` | Select: Inward / Outward | Direction |
| `date_time` | Datetime | Arrival timestamp |
| `vehicle_number` | Data | Truck registration |
| `driver_name` | Data | Driver name |
| `driver_license` | Data | Optional |
| `supplier` | Link → Supplier | For inward |
| `customer` | Link → Customer | For outward |
| `purchase_order` | Link → Purchase Order | Inward reference |
| `delivery_note` | Link → Delivery Note | Outward reference |
| `items` | Table → Gate Entry Item | Expected items child table |
| `security_guard` | Data | Guard who approved entry |
| `remarks` | Small Text | Notes |
| `status` | Select: Open / GRN Created / Dispatched / Closed | Lifecycle |

**Child table — Gate Entry Item:**

| Field | Fieldtype |
|---|---|
| `item_code` | Link → Item |
| `item_name` | Data (auto-filled) |
| `expected_qty` | Float |
| `received_qty` | Float (filled during GRN) |
| `uom` | Link → UOM |

#### Files to create

```
erpnext/stock/doctype/gate_entry/
├── __init__.py
├── gate_entry.json          ← doctype schema
├── gate_entry.py            ← Python controller
└── gate_entry.js            ← client-side JS

erpnext/stock/doctype/gate_entry_item/
├── __init__.py
├── gate_entry_item.json     ← child table schema
└── gate_entry_item.py
```

#### Python controller logic (`gate_entry.py`)

```python
# On submit: validate linked PO/DN is not already closed
# Custom button "Create GRN":
#   - Create Purchase Receipt pre-filled from Gate Entry fields
#   - Set status = "GRN Created"
# On cancel: revert status to Open
```

#### JS controller logic (`gate_entry.js`)

```javascript
// Toggle supplier/purchase_order fields visible only when entry_type = "Inward"
// Toggle customer/delivery_note fields visible only when entry_type = "Outward"
// On purchase_order link change: fetch items from PO and populate items table
// Add custom button "Create GRN" (visible on submitted Inward entries)
```

#### Register in modules

Add to `erpnext/modules.txt` under Stock:
```
Gate Entry
```

Add to `erpnext/stock/workspace/stock/stock.json` shortcuts:
```json
{"label": "Gate Entry", "link_to": "Gate Entry", "link_type": "DocType", "type": "Link"}
```

#### Role Permissions

| Role | Read | Write | Submit | Cancel |
|---|---|---|---|---|
| System Manager | ✓ | ✓ | ✓ | ✓ |
| Warehouse Manager | ✓ | ✓ | ✓ | ✓ |
| Warehouse User | ✓ | ✓ | ✗ | ✗ |
| Stock User | ✓ | ✗ | ✗ | ✗ |

---

### Part C — WMS Dashboard

Create a new Dashboard in `Desk → Dashboards → New`:

| Card | Source | Filter |
|---|---|---|
| Brake Liner Stock | Stock Balance report | Item = BL001 |
| Inward Today | Purchase Receipt | Date = Today |
| Outward Today | Delivery Note | Date = Today |
| Pending Sales Orders | Sales Order | Status = To Deliver |
| Pending Dispatches | Delivery Note | Status = Draft |
| Revenue This Month | Sales Invoice | Month = Current |
| Quality Rejections | Quality Inspection | Status = Rejected |

---

## User Roles Summary

| Role | Access |
|---|---|
| **Warehouse Manager** | Full access — all WMS documents |
| **Warehouse Operator** | Gate Entry, GRN, Pick List, Packing, Delivery Note |
| **QC Inspector** | Quality Inspection only |
| **Billing User** | Sales Invoice, Payment Entry |
| **Management** | Read-only on all + Dashboard |
| **System Manager** | Everything including settings |

---

## Delivery Phases

| Phase | Work | Effort |
|---|---|---|
| **Phase 1** | Whitelabeling — logo, title, email, print formats | 1–2 days |
| **Phase 2** | Module cleanup — hide 9 workspace files, trim Accounts | 1 day |
| **Phase 3** | Master setup — Item, Warehouse hierarchy, Supplier, Customer, QC template, Putaway rules | 2–3 days |
| **Phase 4** | Gate Entry doctype — build, test, wire to Stock workspace | 3–4 days |
| **Phase 5** | WMS Dashboard — charts and KPI cards | 1–2 days |
| **Phase 6** | Role permissions setup across all modules | 1 day |
| **Phase 7** | UAT — full end-to-end flow: PO → Gate Entry → GRN → QC → Pick → Pack → Dispatch → Invoice → Payment → Return | 2–3 days |

**Total: ~12–16 working days**

---

## Key File Reference

| Task | File |
|---|---|
| App title + logo URL | `erpnext/hooks.py` |
| Logo images | `erpnext/public/images/` |
| Hide CRM sidebar | `erpnext/crm/workspace/crm/crm.json` |
| Hide Projects sidebar | `erpnext/projects/workspace/projects/projects.json` |
| Hide Manufacturing sidebar | `erpnext/manufacturing/workspace/manufacturing/manufacturing.json` |
| Hide Assets sidebar | `erpnext/assets/workspace/assets/assets.json` |
| Hide Support sidebar | `erpnext/support/workspace/support/support.json` |
| Hide Integrations sidebar | `erpnext/erpnext_integrations/workspace/erpnext_integrations/erpnext_integrations.json` |
| Trim Accounts sidebar | `erpnext/accounts/workspace/accounting/accounting.json` |
| Stock workspace (add Gate Entry) | `erpnext/stock/workspace/stock/stock.json` |
| Gate Entry doctype (new) | `erpnext/stock/doctype/gate_entry/` |
| Gate Entry child table (new) | `erpnext/stock/doctype/gate_entry_item/` |
| Module list | `erpnext/modules.txt` |
| Email templates | `erpnext/templates/emails/` |
