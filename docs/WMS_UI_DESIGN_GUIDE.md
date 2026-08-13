# Sarbajira WMS — UI Design Guide

All UI changes must follow this guide to stay visually uniform.
The single source of truth for styles is: `erpnext/public/css/wms_theme.css`

---

## Color Palette

| Token | Hex | Usage |
|---|---|---|
| `--wms-blue` | `#065084` | Primary brand blue — buttons, active states, links |
| `--wms-blue-light` | `#1a90d4` | Lighter accent — onboarding gradient start |
| `--wms-blue-dark` | `#044068` | Darker — pressed/hover on blue elements |
| `--wms-blue-pale` | `#deeef7` | Very light blue — hover backgrounds on white cards |
| `--wms-blue-mid` | `#b0d4ea` | Medium light — pills, tags, count badges |
| `--wms-navy-start` | `#021d31` | Navbar gradient start |
| `--wms-navy-mid` | `#044068` | Navbar gradient mid |
| `--wms-navy-end` | `#065084` | Navbar gradient end — brand blue |
| `--wms-bg` | `#f4f5f8` | Page background |
| `--wms-card-bg` | `#ffffff` | Card and widget background |
| `--wms-border` | `#e5e7eb` | Default border color |
| `--wms-text` | `#111827` | Primary text — headings |
| `--wms-text-sub` | `#374151` | Secondary text — body, links |
| `--wms-text-muted` | `#9ca3af` | Muted — section labels, placeholders |

**Rule:** Never hardcode a hex value in CSS if a token already exists. Always use the token.

---

## Typography

| Use | Font size | Weight | Color token |
|---|---|---|---|
| Page title | `1.25rem` | 700 | `--wms-text` |
| Card/widget title | `0.875rem` | 700 | `--wms-text` |
| Body / link items | `0.845rem` | 400 | `--wms-text-sub` |
| Section labels | `0.7rem` | 700 | `--wms-text-muted` |
| Small / meta | `0.75rem` | 400 | `--wms-text-muted` |

**Font stack:** `'Inter', 'Segoe UI', system-ui, -apple-system, sans-serif`

Section labels must always be: `uppercase`, `letter-spacing: 0.08em`

---

## Border Radius

| Element | Radius |
|---|---|
| Large cards (onboarding, main widgets) | `18px` |
| Standard cards (links, number cards) | `14px` |
| Shortcut chips | `12px` |
| Buttons | `8px` |
| List item hover background | `7–8px` |
| Sidebar items | `8px` |
| Pills / tags | `20px` (fully rounded) |

**Rule:** Never use `border-radius < 6px` on interactive elements.

---

## Shadows

| Level | CSS | When to use |
|---|---|---|
| Resting | `0 1px 4px rgba(0,0,0,0.05)` | All cards at rest |
| Hover — neutral | `0 6px 24px rgba(0,0,0,0.09)` | Cards with no blue accent |
| Hover — blue | `0 6px 20px rgba(26,112,184,0.15)` | Cards that have a blue active state |
| Feature card | `0 12px 40px rgba(26,112,184,0.25)` | Onboarding / hero blocks only |

**Rule:** Shadow on hover only. Never add box-shadow at rest beyond the base level.

---

## Transitions

All interactive elements use: `0.18s ease`
Buttons inside cards: `0.15s ease`

Properties to always animate together:
- Cards: `transform`, `box-shadow`, `border-color`
- Links: `background`, `color`, `padding-left`
- Buttons: `transform`, `box-shadow`

**Rule:** Never use `transition: all` — list only the properties that change.

---

## Hover Behaviour

| Element | What changes on hover |
|---|---|
| Shortcut card | `border-color → --wms-blue`, lifts `translateY(-2px)`, title turns blue |
| Links widget | `box-shadow` deepens with blue tint |
| Link item row | background → `--wms-blue-pale`, text → `--wms-blue`, indent `padding-left +4px` |
| Sidebar item | background → `rgba(26,112,184,0.08)`, text → `--wms-blue` |
| Number card | lifts `translateY(-2px)` |

---

## Navbar

- Always uses the three-stop dark navy gradient (tokens: `--wms-navy-start` → `--wms-navy-mid` → `--wms-navy-end`)
- Text/icons on navbar: `rgba(255,255,255,0.85)` at rest, `#fff` on hover
- Search bar: `rgba(255,255,255,0.12)` background, `rgba(255,255,255,0.2)` border
- Do NOT change navbar colors for individual pages

---

## Onboarding / Feature Banner

- Blue gradient: `--wms-blue-light` → `--wms-blue`
- All text is white or `rgba(255,255,255,0.78–0.92)`
- Step list items: `rgba(255,255,255,0.15)` background, `rgba(255,255,255,0.25)` on hover
- CTA button: white background, `--wms-blue` text (inverted)
- Use this gradient pattern **only** for hero/feature blocks — not for regular cards

---

## Cards (General Rules)

- Background: `--wms-card-bg` (`#ffffff`)
- Border: `1px solid --wms-border`
- No shadow at rest (use `0 1px 4px rgba(0,0,0,0.05)`)
- Rounded corners: `14px` for standard, `18px` for large
- Padding: `16–18px` interior
- Do NOT use colored backgrounds on regular cards — only the onboarding hero block gets a gradient

---

## Do's and Don'ts

| Do | Don't |
|---|---|
| Use CSS tokens (`--wms-blue`) everywhere | Hardcode hex values |
| Add `!important` only when overriding Frappe defaults | Use `!important` on your own new classes |
| Animate only changed properties | Use `transition: all` |
| Keep card backgrounds white | Use colored card backgrounds |
| Test in both light and dark mode | Assume only light mode |
| Add new tokens to the `:root` block at the top of `wms_theme.css` | Add new color values inline |

---

## Adding New Styles

1. Open `erpnext/public/css/wms_theme.css`
2. Check if a token already exists for the color/size — use it
3. If you need a new color, add a token to the `:root` block first, document it in this file
4. Add a comment section header (e.g., `/* ── MY NEW COMPONENT ─── */`) to group the rules
5. After any change, hard refresh the browser (`Ctrl+Shift+R`) to verify

---

## File Locations

| File | Purpose |
|---|---|
| `erpnext/public/css/wms_theme.css` | All custom styles |
| `erpnext/hooks.py` | Registers the CSS file (`app_include_css`) |
| `docs/WMS_UI_DESIGN_GUIDE.md` | This file — design rules |
