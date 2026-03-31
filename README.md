# Jalusi Med

Medical practitioners' patient records and appointments. Built with Django, GeoDjango, and Docker.

## Stack

- **Backend / frontend:** Django (templates + HTMX, Django-Leaflet for maps)
- **Database:** PostgreSQL + PostGIS (Docker) or SQLite (local dev without Docker)
- **Deployment:** Docker Compose

## Quick start (local, SQLite)

1. Create a virtualenv and install dependencies:
   ```bash
   python -m venv .venv
   .venv\Scripts\activate   # Windows (required so "python" uses the venv)
   pip install -r requirements.txt
   ```
2. Run migrations:
   ```bash
   python manage.py migrate
   ```
3. Create demo users (recommended – one login per role). **Use the venv’s Python** (activate the venv first, or run the command below):
   ```bash
   # With venv activated:
   python manage.py create_demo_users

   # Or without activating (Windows):
   .venv\Scripts\python.exe manage.py create_demo_users
   ```
   This creates a **Demo Practice** and users for each role. Log in with:
   - **Username:** `patient@demo.local`, `reception@demo.local`, `nurse@demo.local`, `doctor@demo.local`, `coder@demo.local`, `admin@demo.local`
   - **Password:** `demo123`
   (Or run `python manage.py createsuperuser` for an admin account and assign roles in Django Admin.)
4. Start the server:
   ```bash
   python manage.py runserver
   ```
5. Open **http://127.0.0.1:8000**. Health check: **http://127.0.0.1:8000/health/**

## Quick start (Docker, PostGIS)

1. Copy env and set a secret key:
   ```bash
   copy .env.example .env
   ```
   Edit `.env` and set `SECRET_KEY` and optionally `POSTGRES_PASSWORD`.

2. Start stack:
   ```bash
   docker compose up --build
   ```
   If the build succeeds but you see `failed to execute bake: read |0: file already closed`, the image was still built. Run `docker compose up` again (no `--build`) to start the containers.
3. Run migrations and create demo users (first time) inside the app container:
   ```bash
   docker compose exec app python manage.py migrate
   docker compose exec app python manage.py create_demo_users
   ```
   Log in with e.g. `reception@demo.local` / `demo123`. See step 3 in "Quick start (local)" for all demo accounts.
4. App: **http://localhost:8000**. Health: **http://localhost:8000/health/**

### Can't reach the page (Docker)?

- **Containers must be running.** If `docker compose up --build` exited (e.g. after the "bake" error), run:
  ```bash
  docker compose up
  ```
  Leave this terminal open; you should see "Starting development server at http://0.0.0.0:8000/".

- **Check that the app is up:** In another terminal run:
  ```bash
  docker compose ps
  ```
  Both `db` and `app` should show "Up". If `app` is "Exit", check logs:
  ```bash
  docker compose logs app
  ```

- **Try both URLs:** http://127.0.0.1:8000 and http://localhost:8000

- **First time:** Run migrate and create demo users (see step 3 above). The app still runs without them, but the home page will work.

## User roles

- **Patient** – own records, appointments, documents, payments
- **Reception** – patient list, appointments, reminders, payments
- **Nurse** – vitals, nursing notes, observations
- **Doctor** – full clinical notes, prescriptions, orders
- **Coder** – ICD/CPT codes, claims, reports
- **Admin** – practice users and settings
- **Superuser** – full access, audit, impersonation

Roles are assigned via **User profile** in Django Admin (or later via practice admin).

## Project layout

- `config/` – Django settings, URLs
- `core/` – auth, roles, health, home
- `organisations/` – Practice model
- `templates/` – base and auth templates
- `static/css/` – theme (Jalusi Med UI)

## Licence

Private / internal use.