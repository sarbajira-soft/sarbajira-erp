================================================================================
  SARBAJIRA WMS — LOGO & BRANDING: COMPLETE FILE-BY-FILE EXPLANATION
================================================================================

This document explains every file involved in showing the Sarbajira logo,
where exactly each file sits, what each line does, and what command to run
when you change something.

--------------------------------------------------------------------------------
  OVERVIEW — HOW THE LOGO REACHES THE BROWSER
--------------------------------------------------------------------------------

When someone opens the app in the browser, Frappe (the underlying framework)
decides what logo to show by checking these places in order:

  Step 1 → Database (Website Settings.app_logo)       — highest priority
  Step 2 → Database (Navbar Settings.app_logo)
  Step 3 → hooks.py (app_logo_url)                    — our current setup uses this
  Step 4 → Frappe default logo                        — last resort fallback

We use Step 3 (hooks.py). This means the logo is hardcoded in the app's config
file, no DB entry is needed, and it just works after a server restart.

For the image file itself to be reachable by the browser:
  - The PNG lives in:  erpnext/public/images/sarbajira-logo.png
  - The browser fetches it from: /assets/erpnext/images/sarbajira-logo.png
  - That URL maps to:  frappe-bench/sites/assets/erpnext/  (which is a symlink
                       pointing back to erpnext/public/ — set up by bench build)

So there is effectively ONE copy of the file. The "assets" path is not a second
copy — it is a symlink that reads through to the same file.

================================================================================
  FILE 1 — THE IMAGE FILE (the actual logo)
================================================================================

  PATH:
    /home/appuser/wms/sarbajira-erp/erpnext/public/images/sarbajira-logo.png

  WHAT IT IS:
    The PNG image file of the Sarbajira logo. This is the only copy that matters.
    Every URL and every reference in code points (directly or through a symlink)
    to this single file.

  HOW IT GETS SERVED:
    Frappe's build system creates a symlink:

      frappe-bench/sites/assets/erpnext/
            └── (symlink) → apps/erpnext/erpnext/public/

    So when the browser requests:
      /assets/erpnext/images/sarbajira-logo.png

    The web server reads:
      frappe-bench/sites/assets/erpnext/images/sarbajira-logo.png
      → which is actually → erpnext/public/images/sarbajira-logo.png

    This symlink is created by running:  bench build --app erpnext

  WHAT HAPPENS IF YOU REPLACE THE IMAGE:
    Just overwrite the file at the path above. The symlink reads through
    automatically. No rebuild needed. Just hard-refresh the browser (Ctrl+Shift+R).

    cp /path/to/new-logo.png \
       /home/appuser/wms/sarbajira-erp/erpnext/public/images/sarbajira-logo.png

  OTHER IMAGE FILES IN THIS FOLDER (not currently used for branding):
    - erpnext-logo.png       original ERPNext logo (kept, not referenced)
    - erpnext-logo.svg       original ERPNext SVG logo (kept, not referenced)
    - erpnext-favicon.svg    original ERPNext favicon (kept, not referenced)

================================================================================
  FILE 2 — hooks.py (the main app configuration file)
================================================================================

  PATH:
    /home/appuser/wms/sarbajira-erp/erpnext/hooks.py

  WHAT IT IS:
    The central config file for the ERPNext app. Frappe reads this file at
    startup to learn the app's identity, what assets to load, and which URLs
    to use for branding. It is a plain Python file — just key = value pairs.

  ── SECTION 1: App identity (lines 1–10) ──────────────────────────────────────

    app_name      = "erpnext"
    app_title     = "Sarbajira WMS"
    app_publisher = "Sarbajira"
    app_icon      = "fa fa-warehouse"
    app_color     = "#1a70b8"
    app_logo_url  = "/assets/erpnext/images/sarbajira-logo.png"

    app_name      — Internal Python module name. Do NOT change this. Frappe uses
                    it to locate files on disk. Changing it would break imports.

    app_title     — Human-readable name shown in page titles, emails, and the
                    setup wizard. This is what users see as the app's name.

    app_publisher — Shown in the About page and app metadata.

    app_icon      — Font Awesome icon class. Used in older Frappe v13 desk views.
                    "fa fa-warehouse" shows a warehouse icon.

    app_color     — Accent color for the app tile on the Frappe app launcher screen.
                    "#1a70b8" is the Sarbajira blue.

    app_logo_url  — THE PRIMARY LOGO URL used by Frappe's get_app_logo() function.
                    This is what appears in the top-left of the navbar.
                    It is the Step 3 fallback in the priority chain (see overview).
                    The URL must start with /assets/ and the file must exist at
                    erpnext/public/images/sarbajira-logo.png.

  ── SECTION 2: App launcher tile (lines 13–21) ────────────────────────────────

    add_to_apps_screen = [
        {
            "name":           "erpnext",
            "logo":           "/assets/erpnext/images/sarbajira-logo.png",
            "title":          "Sarbajira WMS",
            "route":          "/app/home",
            "has_permission": "erpnext.check_app_permission",
        }
    ]

    This controls the tile that appears on the Frappe app launcher screen
    (the grid of apps you see at frappe-bench/app). Each field:

    name           — Must match app_name exactly.
    logo           — Logo shown on the tile. Points to the same PNG.
    title          — Text shown below the logo on the tile.
    route          — Where clicking the tile takes you (/app/home = the desk).
    has_permission — Python function called to decide if this user sees the tile.

  ── SECTION 3: CSS and JS bundles (lines 25–29) ───────────────────────────────

    app_include_js  = "erpnext.bundle.js"
    app_include_css = "erpnext.bundle.css"

    These are the compiled JS and CSS files that Frappe injects into every
    desk page. The CSS bundle includes erpnext.scss (see File 3) which has
    the navbar color and logo styling. These bundles are built by bench build.

  ── SECTION 4: Login page and website context (line 111–114) ──────────────────

    website_context = {
        "favicon":      "/assets/erpnext/images/sarbajira-logo.png",
        "splash_image": "/assets/erpnext/images/sarbajira-logo.png",
    }

    website_context is a dictionary that Frappe merges into the page context
    for ALL website pages (login page, portal pages, public pages).

    favicon      — The icon shown in the browser tab (16×16 or 32×32).
                   Ideally this should be a .ico or small .svg, but PNG works.
                   Currently set to the logo PNG as a placeholder.

    splash_image — The loading screen image shown while the desk is booting.
                   Appears centered on a white background while JS loads.

    IMPORTANT: The Database (Website Settings.favicon and .splash_image) overrides
    these values if set. If they are NULL in the DB, hooks.py values are used.
    Use hooks.py as the source of truth — set DB values only if you need a
    per-site override without changing code.

  ── SECTION 5: Email logo (line 477) ──────────────────────────────────────────

    email_brand_image = "assets/erpnext/images/sarbajira-logo.png"

    Note: this path does NOT start with a slash. That is intentional.
    Frappe embeds this image inline in outgoing email HTML by reading the file
    from disk and converting it to a base64 data URI, so a relative path is used.

    This logo appears at the top of system-generated emails:
    - Payment reminders
    - Order confirmations
    - Stock alerts
    - Any email sent via the ERPNext notification system

  AFTER CHANGING hooks.py:
    Run these two commands:
      bench --site dev.local clear-cache
      (then Ctrl+C and restart bench start in the other terminal)

    No build needed for hooks.py changes. Clear-cache + restart is enough.

================================================================================
  FILE 3 — erpnext.scss (navbar color and logo display CSS)
================================================================================

  PATH:
    /home/appuser/wms/sarbajira-erp/erpnext/public/scss/erpnext.scss

  WHAT IT IS:
    The main SCSS stylesheet for the ERPNext desk (the logged-in UI).
    It is imported by erpnext.bundle.scss, which is compiled by bench build
    into erpnext.bundle.css, which is then loaded on every desk page.

  WHAT IS CURRENTLY IN IT (Sarbajira-specific sections):

  ── CSS variables (lines 12–21) ───────────────────────────────────────────────

    :root {
        --primary:              #1a70b8;   /* Sarbajira blue — used by buttons,
                                              links, active states everywhere */
        --primary-dark:         #075083;   /* Hover/focus state for blue elements */
        --sidebar-select-color: #e8f2fb;   /* Light blue highlight for active
                                              sidebar item */
        --navbar-bg:            #1a70b8;   /* Navbar background color */
    }

  ── Navbar background (lines 35–39) ───────────────────────────────────────────

    .navbar {
        background-color: #1a70b8 !important;
        border-bottom: 1px solid rgba(255, 255, 255, 0.15) !important;
    }

    Forces the top navigation bar to be Sarbajira blue with a subtle white
    bottom border. The !important overrides Frappe's own navbar CSS.

  ── Logo white pill container (lines 41–53) ───────────────────────────────────

    .navbar .navbar-brand,
    .navbar-home {
        background-color: #ffffff;
        border-radius: 6px;
        padding: 4px 10px;
    }

    Because the navbar is blue and the logo PNG may also be blue, this creates
    a small white rounded rectangle behind the logo so it is always visible
    regardless of the logo's colors. If you switch to a white logo, remove this.

    .navbar .navbar-brand img,
    .navbar .app-logo {
        max-height: 28px;
        filter: none;
        display: block;
    }

    Constrains the logo image height to 28px so it fits neatly in the navbar.
    filter: none prevents any color inversion or grayscale that Frappe might apply.

  ── White text and icons on blue navbar (lines 55–80) ─────────────────────────

    .navbar .nav-link,
    .navbar .btn-reset,
    #navbar-breadcrumbs a { color: #ffffff !important; }

    .navbar svg,
    .navbar .es-icon { stroke: #ffffff !important; }

    All navbar links, breadcrumbs, and SVG icons are forced to white so they
    are readable on the blue background.

  ── Dropdown menus stay dark text on white (lines 63–73) ──────────────────────

    .navbar .dropdown-menu .dropdown-item { color: var(--text-color) !important; }

    When a dropdown opens from the navbar (e.g. user menu, notifications), it
    appears with white background and dark text. This overrides the white text
    rule above so dropdown items remain readable.

  AFTER CHANGING erpnext.scss:
    Run: bench build --app erpnext
    This recompiles SCSS → CSS and updates the bundle. Then hard-refresh browser.

================================================================================
  FILE 4 — erpnext.bundle.scss (SCSS entry point — do not edit directly)
================================================================================

  PATH:
    /home/appuser/wms/sarbajira-erp/erpnext/public/scss/erpnext.bundle.scss

  WHAT IT IS:
    The entry point SCSS file that esbuild/webpack processes during bench build.
    It simply imports other SCSS files:

      @import "./erpnext";       ← imports erpnext.scss (File 3 above)
      @import "./call_popup";
      @import "./point-of-sale";

    You never edit this file directly. Add new SCSS files to erpnext.scss.
    The compiled output of this bundle becomes erpnext.bundle.css.

================================================================================
  FILE 5 — website.scss (login page styling)
================================================================================

  PATH:
    /home/appuser/wms/sarbajira-erp/erpnext/public/scss/website.scss

  WHAT IT IS:
    CSS for public-facing pages — the login screen, signup page, and portal pages.
    This is separate from erpnext.scss which only applies to the logged-in desk.

  TO CUSTOMIZE THE LOGIN PAGE:
    Edit this file to change login page colors, button styles, or layout.
    After editing: bench build --app erpnext

================================================================================
  THE SYMLINK — HOW assets/erpnext/ CONNECTS TO public/
================================================================================

  This is a one-time setup done by bench build. Understanding it prevents
  confusion about "where do I put the file."

  BEFORE bench build (current broken state):
    frappe-bench/sites/assets/erpnext/    ← real directory, only has dist/
                                             NO images/ folder
                                             logo returns 404

  AFTER bench build (correct state):
    frappe-bench/sites/assets/erpnext     ← SYMLINK pointing to:
        → apps/erpnext/erpnext/public/    ← which is a symlink to:
            → /home/appuser/wms/sarbajira-erp/erpnext/public/

  So the URL path /assets/erpnext/images/sarbajira-logo.png resolves to:
    frappe-bench/sites/assets/erpnext/images/sarbajira-logo.png
    → erpnext/public/images/sarbajira-logo.png   (the actual file)

  Compare: sites/assets/frappe/ IS already a symlink (frappe's own assets work).
           sites/assets/erpnext/ is NOT yet a symlink (our logo doesn't work yet).

  FIX: cd /home/appuser/erpnext-dev/frappe-bench && bench build --app erpnext

================================================================================
  DATABASE ENTRIES (what lives in the DB and why)
================================================================================

  Frappe stores some settings in the database (MariaDB) in a table called
  tabSingles. These are "singleton" records — one row per doctype per field.

  CURRENT STATE of logo-related DB fields:

    tabSingles where doctype='System Settings'
      app_name = "Frappe"          ← WRONG. Should be "Sarbajira WMS"

    tabSingles where doctype='Website Settings'
      app_name      = "Frappe"     ← WRONG. Should be "Sarbajira WMS"
      app_logo      = NULL         ← OK. We use hooks.py fallback instead
      favicon       = NULL         ← OK. hooks.py website_context is used
      splash_image  = NULL         ← OK. hooks.py website_context is used

    tabSingles where doctype='Navbar Settings'
      app_logo      = NULL         ← OK. We use hooks.py fallback instead

  The app_name fields being "Frappe" is a problem — it shows "Frappe" in
  browser tab titles and emails instead of "Sarbajira WMS". Fix with:

    mysql -u _fed5001535b3eff3 -pIPgoHchikJHJuzGB _fed5001535b3eff3 -e "
      UPDATE tabSingles
        SET value='Sarbajira WMS'
        WHERE doctype='System Settings' AND field='app_name';
      UPDATE tabSingles
        SET value='Sarbajira WMS'
        WHERE doctype='Website Settings' AND field='app_name';
    "

  Then run: bench --site dev.local clear-cache

  WHY NOT SET app_logo IN THE DB:
    The DB approach stores the image in sites/dev.local/private/files/ and
    saves a path like /private/files/sarbajira-logo.png in the DB.
    The hooks.py approach uses the file directly from the app's public/ folder.
    hooks.py is better for whitelabeling because it is version-controlled (git)
    and survives DB resets. DB-stored logos are lost if the DB is recreated.

================================================================================
  COMPLETE REBUILD SEQUENCE (run in this exact order)
================================================================================

  Run all commands from: /home/appuser/erpnext-dev/frappe-bench

  STEP 1 — Fix the assets symlink and rebuild JS/CSS bundles:
    bench build --app erpnext

    What it does:
      - Deletes sites/assets/erpnext/ (the broken real directory)
      - Creates sites/assets/erpnext/ as a symlink → erpnext/public/
      - Compiles all SCSS files → erpnext.bundle.css
      - Compiles all JS files  → erpnext.bundle.js
      - Places compiled bundles in erpnext/public/dist/

  STEP 2 — Fix the DB app_name values:
    mysql -u _fed5001535b3eff3 -pIPgoHchikJHJuzGB _fed5001535b3eff3 -e "
      UPDATE tabSingles SET value='Sarbajira WMS'
        WHERE doctype='System Settings' AND field='app_name';
      UPDATE tabSingles SET value='Sarbajira WMS'
        WHERE doctype='Website Settings' AND field='app_name';
    "

  STEP 3 — Clear Redis cache:
    bench --site dev.local clear-cache

    What it does:
      - Flushes all cached Python objects from Redis
      - Forces Frappe to re-read hooks.py on next request
      - Forces Frappe to re-read DB values on next request

  STEP 4 — Restart the web server:
    Go to the terminal where "bench start" is running.
    Press Ctrl+C to stop.
    Run: bench start

    What it does:
      - Restarts the Frappe web server (frappe serve on port 8000)
      - Restarts the background workers
      - Python is reloaded, so hooks.py changes take effect

  STEP 5 — Hard refresh the browser:
    Press Ctrl+Shift+R in the browser.
    This clears the browser's cached CSS/JS and fetches the new bundle.

================================================================================
  QUICK REFERENCE — WHAT TO RUN WHEN YOU CHANGE SOMETHING
================================================================================

  Changed file                    |  Command needed
  --------------------------------|------------------------------------------
  sarbajira-logo.png              |  No build needed. Just hard-refresh browser.
  hooks.py                        |  clear-cache + restart bench start
  erpnext.scss or any .scss file  |  bench build --app erpnext + hard-refresh
  DB value via mysql or bench     |  clear-cache (no restart needed)
  New doctype (.json / .py)       |  bench migrate + restart bench start
  Python controller (.py)         |  restart bench start (werkzeug auto-reloads
                                  |  in dev mode, but restart is safer)

================================================================================
  FILES NOT INVOLVED IN LOGO (listed to avoid confusion)
================================================================================

  erpnext/hooks.py → website_route_rules  — URL routing, unrelated to logo
  erpnext/setup/install.py                — Runs on first install only
  erpnext/config/                         — Module sidebar definitions, no logo
  erpnext/public/js/                      — JavaScript for form behavior, no logo
  frappe/public/scss/                     — Frappe framework CSS, do not edit
  frappe/hooks.py                         — Framework hooks, do not edit

================================================================================
  END OF DOCUMENT
================================================================================
