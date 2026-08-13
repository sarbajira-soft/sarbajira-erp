# Sarbajira WMS — UI Changes Reference

All UI customisations applied on top of ERPNext v15 / Frappe.  
Design tokens and rules: `docs/WMS_UI_DESIGN_GUIDE.md`

---

## Files Changed / Created

| File | Purpose |
|---|---|
| `erpnext/public/css/wms_theme.css` | All desk (post-login) UI overrides |
| `erpnext/public/css/wms_login.css` | Login page styles |
| `erpnext/public/js/wms_onboarding.js` | Onboarding widget carousel (JS) |
| `erpnext/hooks.py` | Registers CSS/JS files + logo URL |
| `erpnext/public/images/sarbajira-logo-transparent.png` | Logo with white background removed (auto-generated from JPG using PIL) |

---

## `erpnext/hooks.py`

Registers every custom asset so Frappe loads it automatically.

```python
app_logo_url = "/assets/erpnext/images/sarbajira-logo-transparent.png"

# Desk (post-login app)
app_include_css = ["erpnext.bundle.css", "/assets/erpnext/css/wms_theme.css"]
app_include_js  = ["erpnext.bundle.js",  "/assets/erpnext/js/wms_onboarding.js"]

# Public web pages (login, signup, forgot password)
web_include_css = ["erpnext-web.bundle.css", "/assets/erpnext/css/wms_login.css"]
```

> After any `hooks.py` change run `bench restart` (not just `clear-cache`).

---

## `erpnext/public/css/wms_theme.css`

Loaded on every desk page. Sections in order:

### 1. Full-Width Layout
Removes Bootstrap `.container` max-width from page-body and page-head so content spans edge-to-edge.
```
.page-body, .container.page-body, .page-head .container  →  max-width: 100%
```

### 2. Global Base
Sets the Inter font stack and page background `#f4f5f8`.

### 3. Navbar
- Dark navy gradient: `#021d31 → #044068 → #065084`
- Navbar container stretched full width (`max-width: 100%`, `padding: 0 24px`)
- Logo: transparent PNG, `max-height: 36px`, `margin-left: 1.5em`
- Search bar: glass-effect (`rgba(255,255,255,0.12)` bg, white text)
- Nav links: `rgba(255,255,255,0.85)` at rest, `#fff` on hover

### 4. Sidebar
- Sidebar items: hover `rgba(6,80,132,0.08)` background + `#065084` text
- Active item: `rgba(6,80,132,0.13)` background, 600 weight
- Section labels: `10px`, uppercase, `letter-spacing: 0.1em`, gray

### 5. Workspace Canvas
- `[data-page-route="Workspaces"]` layout section: transparent background, no border, no shadow

### 6. Onboarding Widget
- Outer card: `#1a90d4 → #065084` gradient, `18px` radius, deep shadow
- Widget body hidden — replaced by JS carousel (see `wms_onboarding.js`)
- Widget title/subtitle: white

### 7. Shortcuts Widget
- Cards: white, `12px` radius, resting shadow
- Hover: border turns `#065084`, card lifts `translateY(-2px)`, count badge blue

### 8. Links Widget
- Card: white, `14px` radius
- Link row hover: `#deeef7` background, `#065084` text, indent `padding-left +4px`

### 9. Number Cards
- White, `14px` radius, lifts on hover

### 10. Scrollbar
- Thin `4px` track, `#b0d4ea` thumb, transparent track

### 11. Phase 3 — Form View
- Form card: `14px` radius, `1px solid #e5e7eb` border, light shadow, `overflow: visible`
- Section headers: `0.78rem`, uppercase, gray `#9ca3af`
- Field labels (`.control-label`): `0.75rem`, uppercase, gray
- Input / select: `1.5px solid #e2e8f0` border, `8px` radius, `height: 32px`, `font-size: 0.845rem`
- Focus: `#065084` border + `rgba(6,80,132,0.1)` glow
- Textarea: `auto` height, `min-height: 70px`
- Read-only (`.like-disabled-input`): `#f8fafc` background — **no `display` override** (Frappe controls visibility)
- Form tabs: `#065084` active underline, hover color
- Save / primary buttons: `#065084` background
- Cancel / secondary buttons: outlined
- Form sidebar: white card, section headers gray
- Timeline comments: white, `8px` radius

### 12. Phase 4 — Reports & Dashboard
- Report filter bar: white card, border-bottom separator
- Summary KPI row: flex layout, blue numbers
- Datatable: header `#f8fafc`, row hover `#f0f7ff`
- Chart widget: white card, `14px` radius

### 13. Phase 5 — Dialogs & Notifications
- Modal: `18px` radius, shadow `0 20px 60px rgba(0,0,0,0.15)`
- Modal header: white, `#065084` title
- Dropdown menus: `8px` radius, hover `#deeef7`
- Awesomplete results: `8px` radius
- Toast alerts: `8px` radius, colored left border

### 14. Phase 6 — Print Format
- Print preview wrapper: white, `18px` radius
- `@media print`: removes shadows, sets black text, standard margins

### 15. Global Table Styles
All table surfaces covered:
- Bootstrap `.table tbody tr:hover` → `#f0f7ff`
- `.form-grid .grid-body .rows .grid-row:hover` → `#f0f7ff`
- `.datatable .dt-row:hover .dt-cell__content` → `#f0f7ff`
- Tree nodes (`.tree-node:hover`, `.tree-link:hover`) → `#f0f7ff` / `#065084`

### 16. Phase 2 — List View
- Page head: white, border-bottom
- Breadcrumb: `#065084` links
- Action buttons: `#065084` primary, outlined secondary
- Filter bar: white card
- List rows: hover `#f0f7ff`, `7px` radius
- Status pills: green/blue/red/orange semantic colors
- Empty state: centered illustration + blue button

---

## `erpnext/public/js/wms_onboarding.js`

Replaces Frappe's default onboarding widget with a custom horizontal carousel.

**How it works:**
1. A `MutationObserver` watches for `.onboarding-widget-box` to appear in the DOM
2. When found, hides Frappe's `.widget-body` entirely
3. Builds a new split layout appended directly to the widget box:
   - **Left panel (42%):** progress bar + sliding track of step cards + ← dots → nav
   - **Right panel (flex:1):** mirrors content from Frappe's hidden `.onboarding-step-preview` via `cloneNode`
4. Another `MutationObserver` watches Frappe's hidden preview for content changes and syncs the right panel
5. Step card clicks forward the click to Frappe's original step element so Frappe's own logic still runs

**Key variables / styles:**
- `BTN` — circular arrow button style (inline)
- `DOT_OFF / DOT_ON / DOT_DONE` — dot indicator styles
- Cards slide using `track.style.transform = 'translateX(-N%)'`

---

## `erpnext/public/css/wms_login.css`

Loaded on all public web pages (login, forgot password, signup).

| Element | Style |
|---|---|
| `body` | `background: #ffffff` |
| `.for-login` | `display: flex; min-height: 100vh; justify-content: center` |
| Other sections (`.for-forgot`, etc.) | Same flex layout only when Frappe JS makes them visible (no forced `display`) |
| `.page-card-head img` | `max-height: 90px`, no box, no filter |
| `.page-card-head h4` | `#021d31`, `700` weight |
| `.page-card` | `max-width: 440px`, `18px` radius, blue shadow |
| `input[type="text/email/password"]` | `8px` radius, `#e5e7eb` border, blue focus glow |
| `.field-icon`, `.toggle-password` | `top: 50%; transform: translateY(-50%)` (vertically centered) |
| `.btn-login` | `#065084` background, hover lifts |
| `.sign-up-message a` | `#065084` |

---

## Logo Setup

The navbar logo is served from `frappe.boot.app_logo_url` (set in `hooks.py`).

**Original problem:** the JPG has a white background that shows as a white box on the dark navbar.

**Fix:** Used Python PIL to strip white pixels (R,G,B > 230 → alpha = 0) and saved as `sarbajira-logo-transparent.png`.

```python
from PIL import Image
import numpy as np
img = Image.open("sarbajira-logo.jpg").convert("RGBA")
data = np.array(img)
white = (data[:,:,0]>230) & (data[:,:,1]>230) & (data[:,:,2]>230)
data[white, 3] = 0
Image.fromarray(data).save("sarbajira-logo-transparent.png")
```

The logo in the login page uses a white card container so the white JPG background blends in — no transparency needed there.

---

## Cache / Restart Reference

| Change type | Command needed |
|---|---|
| CSS / JS file content changed | `bench --site dev.local clear-cache` + browser hard refresh (`Ctrl+Shift+R`) |
| `hooks.py` changed | `bench restart` + `bench --site dev.local clear-cache` |
| New file added to `public/` | `bench --site dev.local clear-cache` (symlink already live) |
| System Settings logo change | Save in UI → hard refresh |
