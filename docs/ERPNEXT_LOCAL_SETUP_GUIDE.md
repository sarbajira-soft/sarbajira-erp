# ERPNext (Version 15) Local Setup Guide - Ubuntu/WSL

## Project Details

ERPNext Repository:

```bash
/home/appuser/wms/sarbajira-erp
```

Branch:

```bash
dd/initial-fix
```

(Forked ERPNext Version 15 with white-label changes)

---

# 1. Check Existing Installations First

## Python

```bash
python3 --version
```

Expected:

```bash
Python 3.12.x
```

---

## Pip

```bash
pip3 --version
```

---

## Git

```bash
git --version
```

---

## NodeJS

```bash
node -v
```

Expected:

```bash
v20.x
```

---

## NPM

```bash
npm -v
```

---

## Yarn

```bash
yarn --version
```

Expected:

```bash
1.22.x
```

Install if missing:

```bash
sudo npm install -g yarn
```

---

## MariaDB

```bash
mysql --version
```

Install if missing:

```bash
sudo apt install -y mariadb-server mariadb-client
```

---

## Redis

```bash
redis-server --version
```

Install if missing:

```bash
sudo apt install -y redis-server
```

---

## pipx

```bash
pipx --version
```

Install if missing:

```bash
sudo apt update

sudo apt install -y pipx
```

---

## uv

```bash
uv --version
```

Install if missing:

```bash
curl -LsSf https://astral.sh/uv/install.sh | sh

source ~/.bashrc
```

---

## Bench

```bash
bench --version
```

Install if missing:

```bash
pipx install frappe-bench

pipx ensurepath

source ~/.bashrc
```

---

## Required Packages

```bash
pkg-config --version
```

If missing:

```bash
sudo apt install -y \
pkg-config \
build-essential \
libffi-dev \
libssl-dev \
python3-dev
```

---

# 2. Start Database Services

## MariaDB

```bash
sudo systemctl enable mariadb

sudo systemctl start mariadb
```

Verify:

```bash
sudo systemctl status mariadb
```

---

## Redis

```bash
sudo systemctl enable redis-server

sudo systemctl start redis-server
```

Verify:

```bash
redis-cli ping
```

Expected:

```bash
PONG
```

---

# 3. Configure MariaDB Root Password

Login:

```bash
sudo mysql
```

Check users:

```sql
SELECT User, Host, plugin FROM mysql.user;
```

Set root password:

```sql
ALTER USER 'root'@'localhost'
IDENTIFIED BY 'Root@123';

FLUSH PRIVILEGES;

EXIT;
```

Verify:

```bash
mysql -u root -p
```

Password:

```text
Root@123
```

Must login successfully.

---

# 4. Create Frappe Bench

```bash
mkdir -p ~/erpnext-dev

cd ~/erpnext-dev
```

Create Bench:

```bash
bench init frappe-bench --frappe-branch version-15
```

Wait until:

```text
SUCCESS: Bench frappe-bench initialized
```

---

# 5. Link Existing ERPNext Repository

Go to Bench:

```bash
cd ~/erpnext-dev/frappe-bench
```

Remove ERPNext if present:

```bash
rm -rf apps/erpnext
```

Create soft link:

```bash
ln -s ~/wms/sarbajira-erp apps/erpnext
```

Verify:

```bash
ls -l apps
```

Expected:

```text
frappe
erpnext -> /home/appuser/wms/sarbajira-erp
```

---

# 6. Install Requirements

```bash
bench setup requirements
```

Wait for completion.

---

# 7. Create Site

## Check Existing Site

```bash
bench list-sites
```

If dev.local exists:

```bash
rm -rf sites/dev.local
```

---

## Create Site

```bash
bench new-site dev.local --db-root-password Root@123
```

Provide:

```text
Administrator Password
```

Remember this password.

---

# 8. IMPORTANT - Start Bench Before Installing ERPNext

We faced this issue:

```text
Redis Queue runs @ redis://127.0.0.1:11000
Connection refused
```

Reason:

```text
ERPNext installation requires redis_queue
```

Therefore:

### Terminal 1

```bash
cd ~/erpnext-dev/frappe-bench

bench start
```

Verify:

```text
redis_queue.1
redis_cache.1
web.1
worker.1
schedule.1
socketio.1
```

And:

```text
Ready to accept connections
```

---

# 9. Install ERPNext

Open Terminal 2

```bash
cd ~/erpnext-dev/frappe-bench

bench --site dev.local install-app erpnext
```

---

# 10. Set Default Site

```bash
bench use dev.local
```

Verify:

```bash
bench list-sites
```

Expected:

```text
dev.local
```

---

# 11. Disable DNS Multitenancy

This fixes:

```text
127.0.0.1 does not exist
localhost does not exist
```

Run:

```bash
bench config dns_multitenant off

bench use dev.local
```

---

# 12. Run Migration

```bash
bench --site dev.local migrate
```

---

# 13. Build Assets

```bash
bench build
```

---

# 14. Start ERPNext

```bash
cd ~/erpnext-dev/frappe-bench

bench start
```

Keep terminal open.

---

# 15. Access ERPNext

Since running inside WSL:

Use Windows browser:

```text
http://localhost:8000/app
```

DO NOT use:

```text
http://dev.local:8000
```

DO NOT use:

```text
http://127.0.0.1:8000
```

if DNS issue occurs.

---

# Login

Username:

```text
Administrator
```

Password:

```text
Password entered during bench new-site
```

---

# Daily Startup

## Terminal

```bash
cd ~/erpnext-dev/frappe-bench

bench start
```

## Browser

```text
http://localhost:8000/app
```

---

# Daily Shutdown

Inside terminal running bench:

```text
CTRL + C
```

---

# Common Commands

## Check Apps

```bash
bench list-apps
```

---

## Migrate

```bash
bench --site dev.local migrate
```

---

## Build Assets

```bash
bench build
```

---

## Clear Cache

```bash
bench clear-cache
```

---

## Reset Administrator Password

```bash
bench --site dev.local set-admin-password NewPassword@123
```

---

# Public URL using Ngrok

Install:

```bash
sudo snap install ngrok
```

Configure:

```bash
ngrok config add-authtoken <TOKEN>
```

Run ERP:

```bash
bench start
```

Open another terminal:

```bash
ngrok http 8000
```

Share:

```text
https://xxxx.ngrok-free.app/app
```

with team members.
