import json
import frappe


def debug_workspace():
    from frappe.desk.desktop import Workspace
    home_doc = frappe.db.get_value("Workspace", "Home", ["name","title","public","for_user"], as_dict=True)
    ws = Workspace(home_doc)
    shortcuts = ws.get_shortcuts()
    print("Shortcuts:", [(s.get("label"), s.get("link_to")) for s in shortcuts])
    nc = ws.get_number_cards()
    print("Number cards:", [n.get("number_card_name") for n in nc])


def setup_home_workspace():
    _create_number_cards()
    _rebuild_home_workspace()
    frappe.db.commit()
    print("Done.")


def _create_number_cards():
    # Number Card uses autoname=field:label, so name == label
    cards = [
        {"label": "Pending Purchase Orders", "document_type": "Purchase Order",     "function": "Count", "color": "#1a73e8", "filters_json": json.dumps([["Purchase Order",     "status", "in", ["To Receive and Bill", "To Bill"]]])},
        {"label": "Open Sales Orders",       "document_type": "Sales Order",        "function": "Count", "color": "#f4841a", "filters_json": json.dumps([["Sales Order",        "status", "in", ["To Deliver and Bill", "To Deliver"]]])},
        {"label": "Open Pick Lists",         "document_type": "Pick List",          "function": "Count", "color": "#9c27b0", "filters_json": json.dumps([["Pick List",          "status", "=", "Open"]])},
        {"label": "Pending QC",              "document_type": "Quality Inspection", "function": "Count", "color": "#e53935", "filters_json": json.dumps([["Quality Inspection", "docstatus", "=", 0]])},
        {"label": "Total Stock Value",        "document_type": "Bin",               "function": "Sum",   "color": "#065084", "aggregate_function_based_on": "stock_value",  "filters_json": json.dumps([])},
        {"label": "Total Active Items",       "document_type": "Item",              "function": "Count", "color": "#2e7d32", "filters_json": json.dumps([["Item", "disabled", "=", 0]])},
        {"label": "Total Warehouses",         "document_type": "Warehouse",         "function": "Count", "color": "#6a1b9a", "filters_json": json.dumps([["Warehouse", "is_group", "=", 0]])},
    ]
    for c in cards:
        card_name = c["label"]  # autoname uses label
        if frappe.db.exists("Number Card", card_name):
            frappe.delete_doc("Number Card", card_name, force=True, ignore_permissions=True)
            frappe.db.commit()
        doc = frappe.get_doc({"doctype": "Number Card", "is_public": 1, **c})
        doc.insert(ignore_permissions=True)
        frappe.db.commit()
        print(f"  Card: {card_name}")


def _rebuild_home_workspace():
    home = frappe.get_doc("Workspace", "Home")

    # ── 1. Shortcuts (WMS daily ops — all roles covered)
    home.set("shortcuts", [])
    for s in [
        {"label": "Purchase Order",     "type": "DocType", "link_to": "Purchase Order",     "color": "Blue"},
        {"label": "Purchase Receipt",   "type": "DocType", "link_to": "Purchase Receipt",   "color": "Green"},
        {"label": "Quality Inspection", "type": "DocType", "link_to": "Quality Inspection", "color": "Red"},
        {"label": "Sales Order",        "type": "DocType", "link_to": "Sales Order",        "color": "Blue"},
        {"label": "Pick List",          "type": "DocType", "link_to": "Pick List",          "color": "Purple"},
        {"label": "Delivery Note",      "type": "DocType", "link_to": "Delivery Note",      "color": "Yellow"},
        {"label": "Packing Slip",       "type": "DocType", "link_to": "Packing Slip",       "color": "Green"},
        {"label": "Purchase Invoice",   "type": "DocType", "link_to": "Purchase Invoice",   "color": "Orange"},
        {"label": "Sales Invoice",      "type": "DocType", "link_to": "Sales Invoice",      "color": "Orange"},
        {"label": "Payment Entry",      "type": "DocType", "link_to": "Payment Entry",      "color": "Grey"},
        {"label": "Stock Balance",      "type": "Report",  "link_to": "Stock Balance"},
        {"label": "Stock Ledger",       "type": "Report",  "link_to": "Stock Ledger"},
    ]:
        home.append("shortcuts", s)

    # ── 2. Number card child table (required for API to return card metadata)
    home.set("number_cards", [])
    for nc_name in [
        "Pending Purchase Orders",
        "Open Sales Orders",
        "Open Pick Lists",
        "Pending QC",
        "Total Stock Value",
        "Total Active Items",
        "Total Warehouses",
    ]:
        home.append("number_cards", {"number_card_name": nc_name})

    # ── 3. Content layout (number_card_name must match name = label of the Number Card doc)
    content = [
        {"id": "nc1", "type": "number_card", "data": {"number_card_name": "Pending Purchase Orders", "col": 3}},
        {"id": "nc2", "type": "number_card", "data": {"number_card_name": "Open Sales Orders",       "col": 3}},
        {"id": "nc3", "type": "number_card", "data": {"number_card_name": "Open Pick Lists",         "col": 3}},
        {"id": "nc4", "type": "number_card", "data": {"number_card_name": "Pending QC",              "col": 3}},
        {"id": "nc5", "type": "number_card", "data": {"number_card_name": "Total Stock Value",       "col": 4}},
        {"id": "nc6", "type": "number_card", "data": {"number_card_name": "Total Active Items",      "col": 4}},
        {"id": "nc7", "type": "number_card", "data": {"number_card_name": "Total Warehouses",        "col": 4}},
        {"id": "sp1", "type": "spacer",   "data": {"col": 12}},
        {"id": "h1",  "type": "header",   "data": {"text": "<span class=\"h4\"><b>Quick Actions</b></span>", "col": 12}},
        {"id": "s1",  "type": "shortcut", "data": {"shortcut_name": "Purchase Order",     "col": 3}},
        {"id": "s2",  "type": "shortcut", "data": {"shortcut_name": "Purchase Receipt",   "col": 3}},
        {"id": "s3",  "type": "shortcut", "data": {"shortcut_name": "Quality Inspection", "col": 3}},
        {"id": "s4",  "type": "shortcut", "data": {"shortcut_name": "Sales Order",        "col": 3}},
        {"id": "s5",  "type": "shortcut", "data": {"shortcut_name": "Pick List",          "col": 3}},
        {"id": "s6",  "type": "shortcut", "data": {"shortcut_name": "Delivery Note",      "col": 3}},
        {"id": "s7",  "type": "shortcut", "data": {"shortcut_name": "Packing Slip",       "col": 3}},
        {"id": "s8",  "type": "shortcut", "data": {"shortcut_name": "Purchase Invoice",   "col": 3}},
        {"id": "s9",  "type": "shortcut", "data": {"shortcut_name": "Sales Invoice",      "col": 3}},
        {"id": "s10", "type": "shortcut", "data": {"shortcut_name": "Payment Entry",      "col": 3}},
        {"id": "s11", "type": "shortcut", "data": {"shortcut_name": "Stock Balance",      "col": 3}},
        {"id": "s12", "type": "shortcut", "data": {"shortcut_name": "Stock Ledger",       "col": 3}},
    ]

    home.content = json.dumps(content)
    home.save(ignore_permissions=True)
    frappe.db.commit()
    print("  Home workspace rebuilt")
