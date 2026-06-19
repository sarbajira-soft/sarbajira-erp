# Sarbajira WMS — 4-Day Sprint Plan

---

## Prerequisites (Collect Before Day 1 Starts)

You cannot start coding until these are ready. Get them on Day 0.

### From Designer / Client
| Item | Format | Used For |
|---|---|---|
| Sarbajira logo | SVG + PNG (200×60 px) | Top bar, login page |
| Sarbajira favicon | SVG or ICO (32×32 px) | Browser tab |
| Email logo | PNG (200×60 px) | Outgoing email header |
| Primary brand color | Hex code (e.g. `#1B4F9B`) | Buttons, links, headers |
| Secondary / accent color | Hex code | Hover states, badges |
| Company full name | Text | Letter head, invoices |

### From DevOps / Server
| Item | Why needed |
|---|---|
| SSH / bench access to server | To run `bench build`, `bench restart` |
| Admin login to ERPNext instance | To update System Settings, Website Settings in-app |
| Confirmed Frappe version | v15 assumed — confirm before touching workspace JSONs |

### From Business / Client
| Item | Why needed |
|---|---|
| Warehouse name + address | Warehouse master setup |
| Rack → Shelf → Bin naming convention | Putaway configuration |
| GST rate for Brake Liner | Item tax template |
| Customer list (initial) | Customer master |
| Supplier list (initial) | Supplier master |

---

## Day 1 — Whitelabeling + Module Hiding

**Goal by end of day:** ERPNext shows "Sarbajira WMS" everywhere. Unused sidebar modules are gone.

---

### Task 1.1 — Place Logo Files

Drop these files into `erpnext/public/images/`:
```
sarbajira-logo.svg
sarbajira-logo.png
sarbajira-favicon.svg
sarbajira-email-logo.png
```

Delete the old ERPNext logos from the same folder:
```
erpnext-logo.svg
erpnext-logo.png
erpnext-favicon.svg
```

---

### Task 1.2 — Update `erpnext/hooks.py`

```python
# Change these 4 lines
app_title = "Sarbajira WMS"
app_icon = "fa fa-warehouse"
app_logo_url = "/assets/erpnext/images/sarbajira-logo.svg"
email_brand_image = "assets/erpnext/images/sarbajira-email-logo.png"

# Leave this unchanged — Python package name, DO NOT rename
app_name = "erpnext"
```

---

### Task 1.3 — Patch Email Templates

Run this to find files that still say "ERPNext":
```bash
grep -rl "ERPNext" erpnext/templates/ --include="*.html"
```

In each file found, replace `ERPNext` with `Sarbajira WMS`.

---

### Task 1.4 — Hide Unused Sidebar Modules

In each file below, find the line `"is_hidden": 0` and change it to `"is_hidden": 1`.

| # | File |
|---|---|
| 1 | `erpnext/crm/workspace/crm/crm.json` |
| 2 | `erpnext/projects/workspace/projects/projects.json` |
| 3 | `erpnext/manufacturing/workspace/manufacturing/manufacturing.json` |
| 4 | `erpnext/assets/workspace/assets/assets.json` |
| 5 | `erpnext/support/workspace/support/support.json` |
| 6 | `erpnext/erpnext_integrations/workspace/erpnext_integrations/erpnext_integrations.json` |
| 7 | `erpnext/accounts/workspace/payables/payables.json` |
| 8 | `erpnext/accounts/workspace/receivables/receivables.json` |
| 9 | `erpnext/accounts/workspace/financial_reports/financial_reports.json` |

---

### Task 1.5 — Clean Up Home Workspace Shortcuts

File: `erpnext/setup/workspace/home/home.json`

Replace the `shortcuts` array with only WMS-relevant shortcuts:
```json
"shortcuts": [
  { "label": "Gate Entry",       "link_to": "Gate Entry",       "type": "DocType" },
  { "label": "Purchase Receipt", "link_to": "Purchase Receipt", "type": "DocType" },
  { "label": "Sales Order",      "link_to": "Sales Order",      "type": "DocType" },
  { "label": "Pick List",        "link_to": "Pick List",        "type": "DocType" },
  { "label": "Delivery Note",    "link_to": "Delivery Note",    "type": "DocType" },
  { "label": "Stock Balance",    "link_to": "Stock Balance",    "type": "Report"  }
]
```

---

### Task 1.6 — Build and Restart

```bash
bench build --app erpnext
bench restart
```

### Task 1.7 — In-App Settings (do in browser after restart)

| Location | What to update |
|---|---|
| `Settings → System Settings` | App Name = `Sarbajira WMS`, upload logo |
| `Settings → Website Settings` | Top bar logo, favicon, footer text |
| `Settings → Letter Head` | Create new letter head with Sarbajira logo + address |

---

**Day 1 Done:** Logo shows correctly, sidebar shows only Stock / Buying / Selling / Accounts / Quality / Setup.

---

## Day 2 — UI Changes

**Goal by end of day:** Sarbajira brand colors applied, login page customized, Stock workspace rebuilt for WMS operators.

---

### Task 2.1 — Brand Color Theme

File: `erpnext/public/scss/erpnext.scss`

Add at the top of the file:

```scss
/* Sarbajira WMS — Brand Theme */
:root {
  --primary: #1B4F9B;          /* replace with actual brand hex */
  --primary-color: #1B4F9B;
  --btn-primary: #1B4F9B;
  --btn-primary-hover: #163d7a;
  --sidebar-select-color: #e8f0fb;
  --text-on-primary: #ffffff;
}

.navbar {
  background-color: var(--primary) !important;
}

.navbar .navbar-brand img {
  max-height: 36px;
}

.sidebar-item.selected,
.sidebar-item:hover {
  background-color: var(--sidebar-select-color);
  border-left: 3px solid var(--primary);
}

.btn-primary {
  background-color: var(--primary);
  border-color: var(--primary);
}

.btn-primary:hover {
  background-color: var(--btn-primary-hover);
  border-color: var(--btn-primary-hover);
}

/* Login page */
.login-content .page-card {
  border-top: 4px solid var(--primary);
}
```

> Replace `#1B4F9B` with the actual Sarbajira brand hex provided by the designer.

---

### Task 2.2 — Rebuild Stock Workspace for WMS Operators

File: `erpnext/stock/workspace/stock/stock.json`

Replace the `shortcuts` array with the WMS operator flow — in order:

```json
"shortcuts": [
  {
    "label": "Gate Entry",
    "link_to": "Gate Entry",
    "type": "DocType",
    "color": "Blue"
  },
  {
    "label": "Purchase Receipt",
    "link_to": "Purchase Receipt",
    "type": "DocType",
    "color": "Green",
    "format": "{} To Bill",
    "stats_filter": "{\"status\": \"To Bill\"}"
  },
  {
    "label": "Quality Inspection",
    "link_to": "Quality Inspection",
    "type": "DocType",
    "color": "Orange"
  },
  {
    "label": "Pick List",
    "link_to": "Pick List",
    "type": "DocType",
    "color": "Blue"
  },
  {
    "label": "Packing Slip",
    "link_to": "Packing Slip",
    "type": "DocType",
    "color": "Grey"
  },
  {
    "label": "Delivery Note",
    "link_to": "Delivery Note",
    "type": "DocType",
    "color": "Yellow",
    "format": "{} To Bill",
    "stats_filter": "{\"status\": \"To Bill\"}"
  },
  {
    "label": "Stock Balance",
    "link_to": "Stock Balance",
    "type": "Report"
  },
  {
    "label": "Stock Ledger",
    "link_to": "Stock Ledger",
    "type": "Report"
  }
]
```

---

### Task 2.3 — Trim Accounts Workspace

File: `erpnext/accounts/workspace/accounting/accounting.json`

In the `shortcuts` array, remove:
- `Learn Accounting` (tutorial link, not needed)
- `Chart of Accounts`
- `Journal Entry`
- `Accounts Receivable`
- `General Ledger`
- `Trial Balance`

Keep only:
- `Sales Invoice`
- `Payment Entry`
- `Purchase Invoice`
- `Dashboard`

In the `links` array, set `"hidden": 1` on all accounting/ledger/reporting links not related to invoicing.

---

### Task 2.4 — Custom Login Page Background

File: `erpnext/public/scss/erpnext.scss`

Add:
```scss
/* Login page background */
.login-content {
  background: linear-gradient(135deg, #1B4F9B 0%, #0d2d5e 100%);
  min-height: 100vh;
}

.login-content .page-card {
  box-shadow: 0 8px 32px rgba(0,0,0,0.18);
  border-radius: 12px;
}

.login-content .page-card .login-logo img {
  max-width: 180px;
  margin-bottom: 16px;
}
```

---

### Task 2.5 — Build and Restart

```bash
bench build --app erpnext
bench restart
```

Verify in browser:
- [ ] Navbar shows Sarbajira color
- [ ] Login page shows branded background + logo
- [ ] Stock sidebar shows Gate Entry, GRN, Pick List, Packing, Delivery Note
- [ ] Accounts sidebar shows only Invoice + Payment

---

**Day 2 Done:** App looks like Sarbajira's product, not ERPNext.

---

## Day 3 — Master Data Setup + Gate Entry Build (Part 1)

**Goal by end of day:** All business masters created in the system. Gate Entry doctype schema and files ready.

---

### Task 3.1 — Company Setup (in browser)

`Accounting → Company → New`

| Field | Value |
|---|---|
| Company Name | Sarbajira WMS (or client legal name) |
| Default Currency | INR |
| Country | India |
| GST Number | (client's GSTIN) |

---

### Task 3.2 — Warehouse Hierarchy (in browser)

`Stock → Warehouse → New`

Create this tree:
```
Main Warehouse (parent)
  └── Raw Material Store
        └── Rack R1
              └── Shelf S1
                    ├── Bin B1
                    ├── Bin B2
              └── Shelf S2
                    ├── Bin B3
                    ├── Bin B4
                    └── Bin B5   ← Brake Liner goes here
  └── Dispatch Area
  └── Rejection Area
```

---

### Task 3.3 — Item Master (in browser)

`Stock → Item → New`

| Field | Value |
|---|---|
| Item Code | BL001 |
| Item Name | Brake Liner |
| Item Group | Automotive Parts |
| Default UOM | Nos |
| Has Batch No | Yes (if needed for traceability) |
| Has Serial No | No (bulk commodity) |
| GST HSN Code | (correct HSN for brake liner) |
| Item Tax Template | GST 18% |

Attach barcode if barcode scanner will be used.

---

### Task 3.4 — Supplier + Customer (in browser)

`Buying → Supplier → New`:
- ABC Manufacturing — add address, GSTIN, payment terms

`Selling → Customer → New`:
- TVS Dealer Chennai — add address, GSTIN, credit limit

---

### Task 3.5 — Quality Inspection Template (in browser)

`Stock → Quality Inspection Template → New`

Template name: Brake Liner QC

| Parameter | Acceptance Criteria |
|---|---|
| Dimensions | Within spec (per drawing) |
| Weight | 0.45 – 0.55 kg |
| Visual Check | No cracks, chips, or discoloration |
| Friction Material Thickness | Min 8mm |

Attach to Item BL001: `Item → Quality Inspection Template = Brake Liner QC`

---

### Task 3.6 — Putaway Rules (in browser)

`Stock → Putaway Rule → New`

| Field | Value |
|---|---|
| Item | BL001 – Brake Liner |
| Warehouse | Main Warehouse → Rack R1 → Shelf S2 → Bin B5 |
| Capacity | 6000 Nos |
| Priority | 1 |

---

### Task 3.7 — Stock Settings

`Stock → Stock Settings`

| Setting | Value |
|---|---|
| Pick Serial/Batch Based On | FIFO |
| Allow Negative Stock | No |
| Automatically Set Serial Nos based on FIFO | Yes |

---

### Task 3.8 — Gate Entry: Create Files (code)

Create these files:

#### `erpnext/stock/doctype/gate_entry/__init__.py`
```python
# empty
```

#### `erpnext/stock/doctype/gate_entry_item/__init__.py`
```python
# empty
```

Build the two doctype JSON files and Python controllers (detailed in Day 4).

---

**Day 3 Done:** All business data configured. Gate Entry files scaffolded and ready to fill in on Day 4.

---

## Day 4 — Gate Entry Build (Part 2) + Dashboard + Roles + UAT

**Goal by end of day:** Gate Entry works end-to-end. Dashboard live. Roles set. Full WMS flow tested.

---

### Task 4.1 — Gate Entry Doctype JSON

File: `erpnext/stock/doctype/gate_entry/gate_entry.json`

Key sections to define:
- `name_series`: `GE-.YYYY.-#####`
- `is_submittable`: `1`
- `track_changes`: `1`
- All fields from the field list (vehicle number, driver, supplier, PO link, items table, status)
- `permissions`: Warehouse Manager (full), Warehouse User (read/write), Stock User (read)

---

### Task 4.2 — Gate Entry Python Controller

File: `erpnext/stock/doctype/gate_entry/gate_entry.py`

```python
import frappe
from frappe.model.document import Document

class GateEntry(Document):

    def validate(self):
        if self.entry_type == "Inward" and not self.purchase_order:
            frappe.throw("Purchase Order is required for Inward entry")
        if self.entry_type == "Outward" and not self.delivery_note:
            frappe.throw("Delivery Note is required for Outward entry")

    def on_submit(self):
        self.status = "Open"

    @frappe.whitelist()
    def create_grn(self):
        if self.entry_type != "Inward":
            frappe.throw("GRN can only be created for Inward entries")
        if self.status == "GRN Created":
            frappe.throw("GRN already created for this Gate Entry")

        pr = frappe.new_doc("Purchase Receipt")
        pr.supplier = self.supplier
        pr.purchase_order = self.purchase_order
        pr.gate_entry = self.name

        for item in self.items:
            pr.append("items", {
                "item_code": item.item_code,
                "qty": item.expected_qty,
                "uom": item.uom,
            })

        pr.insert()
        self.db_set("status", "GRN Created")
        frappe.msgprint(f"Purchase Receipt {pr.name} created", alert=True)
        return pr.name
```

---

### Task 4.3 — Gate Entry JS Controller

File: `erpnext/stock/doctype/gate_entry/gate_entry.js`

```javascript
frappe.ui.form.on("Gate Entry", {
    refresh(frm) {
        frm.trigger("toggle_fields");

        if (frm.doc.docstatus === 1 && frm.doc.entry_type === "Inward"
                && frm.doc.status !== "GRN Created") {
            frm.add_custom_button("Create GRN", () => {
                frm.call("create_grn").then(r => {
                    if (r.message) {
                        frappe.set_route("Form", "Purchase Receipt", r.message);
                    }
                });
            }, "Actions");
        }
    },

    entry_type(frm) {
        frm.trigger("toggle_fields");
    },

    toggle_fields(frm) {
        const is_inward  = frm.doc.entry_type === "Inward";
        const is_outward = frm.doc.entry_type === "Outward";

        frm.toggle_display("supplier",       is_inward);
        frm.toggle_display("purchase_order", is_inward);
        frm.toggle_display("customer",       is_outward);
        frm.toggle_display("delivery_note",  is_outward);
    },

    purchase_order(frm) {
        if (!frm.doc.purchase_order) return;
        frappe.call({
            method: "frappe.client.get",
            args: { doctype: "Purchase Order", name: frm.doc.purchase_order },
            callback(r) {
                if (!r.message) return;
                frm.clear_table("items");
                (r.message.items || []).forEach(item => {
                    frm.add_child("items", {
                        item_code:    item.item_code,
                        item_name:    item.item_name,
                        expected_qty: item.qty,
                        uom:          item.uom,
                    });
                });
                frm.refresh_field("items");
            }
        });
    }
});
```

---

### Task 4.4 — Register Gate Entry in Stock Workspace

File: `erpnext/stock/workspace/stock/stock.json`

In the `shortcuts` array (already edited on Day 2), confirm Gate Entry is first:
```json
{ "label": "Gate Entry", "link_to": "Gate Entry", "type": "DocType", "color": "Blue" }
```

---

### Task 4.5 — WMS Dashboard (in browser)

`Desk → Dashboards → New`

Dashboard name: `WMS Overview`

Add these number cards (create each under `Desk → Number Card`):

| Card Name | Document | Filter | Aggregate |
|---|---|---|---|
| Brake Liner Stock | Bin | item_code = BL001 | Sum: actual_qty |
| Inward Today | Purchase Receipt | posting_date = Today | Count |
| Outward Today | Delivery Note | posting_date = Today | Count |
| Pending Sales Orders | Sales Order | status = To Deliver | Count |
| Pending QC | Quality Inspection | status = In Progress | Count |
| Revenue This Month | Sales Invoice | posting_date = This Month | Sum: grand_total |

Then go to Dashboard → add all 6 cards.

---

### Task 4.6 — Role Permissions

`Settings → Role Permission Manager`

Set up these roles if not already present:

| Role | Doctypes allowed |
|---|---|
| Warehouse Manager | Gate Entry, Purchase Receipt, Quality Inspection, Putaway Rule, Pick List, Packing Slip, Delivery Note, Stock Entry, Stock Reconciliation |
| Warehouse Operator | Gate Entry (write), Purchase Receipt (write), Pick List (write), Packing Slip (write), Delivery Note (write) |
| QC Inspector | Quality Inspection only |
| Billing User | Sales Invoice, Payment Entry |
| Management | Read-only on all + Dashboard |

---

### Task 4.7 — End-to-End UAT Walkthrough

Run this exact test flow in the browser. Tick each step only when it works cleanly:

```
[ ] 1.  Create Purchase Order  — Supplier: ABC Mfg, Item: BL001, Qty: 5000
[ ] 2.  Create Gate Entry       — Link PO, enter vehicle/driver, verify items auto-fill
[ ] 3.  Submit Gate Entry       — Click "Create GRN" button
[ ] 4.  Purchase Receipt opens  — Verify supplier + items pre-filled, submit
[ ] 5.  Quality Inspection      — Create from Purchase Receipt, mark Pass
[ ] 6.  Putaway                 — Stock should land in Bin B5
[ ] 7.  Check Stock Balance     — BL001 shows 5000 in Bin B5
[ ] 8.  Create Sales Order      — Customer: TVS Dealer Chennai, Qty: 1000
[ ] 9.  Create Pick List        — From Sales Order, verify Bin B5 suggested
[ ] 10. Create Packing Slip     — From Pick List
[ ] 11. Create Delivery Note    — Submit, verify stock drops to 4000
[ ] 12. Create Sales Invoice    — From Delivery Note, verify ₹1,18,000
[ ] 13. Create Payment Entry    — Mark as Paid
[ ] 14. Return flow             — Return 50 units, verify stock = 4050
[ ] 15. Check Dashboard         — All 6 KPI cards reflect correct numbers
```

---

## Day-by-Day Summary

| Day | Focus | Output |
|---|---|---|
| **Day 1** | Whitelabeling + sidebar cleanup | Sarbajira logo + title live. 9 modules hidden. |
| **Day 2** | Brand theme + UI + workspace rebuild | Branded colors, login page, clean WMS navigation |
| **Day 3** | Master data + Gate Entry scaffold | Company, Warehouse, Item, QC template, Putaway rules configured |
| **Day 4** | Gate Entry code + Dashboard + UAT | Full WMS flow working end-to-end |

---

## What Could Slip (Risks)

| Risk | Impact | Mitigation |
|---|---|---|
| Logo files not ready from designer | Day 1 blocked | Use a placeholder SVG on Day 1, swap on Day 2 |
| Brand hex colors not decided | Day 2 partial | Use a neutral dark blue as placeholder |
| `bench build` takes long on server | 30–60 min loss | Run it overnight after Day 1 commits |
| Gate Entry `create_grn` needs Purchase Receipt field `gate_entry` | Day 4 | Add custom field `gate_entry` to Purchase Receipt doctype |
| UAT reveals missing fields in Gate Entry | Day 4 slip | Keep 2 hours buffer at end of Day 4 for fixes |
