# Student Task Tracker

A small full-stack CRUD project built with **React + TypeScript (Vite)**, **Django + Django REST Framework**, and **MySQL**. It lets a user create, view, update, complete, and delete student tasks.

## Technology mapping

| Requirement | Implementation |
|---|---|
| React | Responsive frontend UI |
| Django + Python | REST API and business logic |
| MySQL | Persistent task storage |
| GitHub | Source-code repository |
| Render | Django backend hosting |
| Vercel | React frontend hosting |
| WhatsApp | Share the deployed public frontend URL |

> I can prepare the project and deployment configuration, but I cannot publish it into your Render/Vercel/GitHub accounts without you signing in and authorizing those services. Follow the deployment steps below to publish it.

## 1. Project structure

```text
student-task-tracker/
├── backend/
│   ├── config/
│   ├── tasks/
│   ├── manage.py
│   ├── requirements.txt
│   ├── build.sh
│   ├── Procfile
│   └── .env.example
├── frontend/
│   ├── src/
│   ├── package.json
│   ├── vite.config.ts
│   ├── vercel.json
│   └── .env.example
├── .gitignore
└── README.md
```

## 2. Run locally (Windows)

### Prerequisites
- Python 3.11 or 3.12
- Node.js 20 or later
- MySQL Server 8.x and MySQL Workbench (or another MySQL client)
- Git (optional for local execution; required for GitHub deployment)

### A. Create the database

Open MySQL Workbench or a MySQL terminal and run:

```sql
CREATE DATABASE student_task_tracker
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

CREATE USER 'taskuser'@'localhost' IDENTIFIED BY 'ChangeThisPassword!';
GRANT ALL PRIVILEGES ON student_task_tracker.* TO 'taskuser'@'localhost';
FLUSH PRIVILEGES;
```

If you already have a MySQL user, you can use that instead and skip `CREATE USER` and `GRANT`.

### B. Start the Django backend

Open PowerShell:

```powershell
cd student-task-tracker\backend
py -3.11 -m venv venv
.\venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
Copy-Item .env.example .env
```

Edit `backend/.env` and set your local MySQL username/password. Example:

```env
DJANGO_SECRET_KEY=local-development-key-change-me
DEBUG=True
ALLOWED_HOSTS=127.0.0.1,localhost
CORS_ALLOWED_ORIGINS=http://localhost:5173
DB_NAME=student_task_tracker
DB_USER=taskuser
DB_PASSWORD=ChangeThisPassword!
DB_HOST=127.0.0.1
DB_PORT=3306
```

Then run:

```powershell
python manage.py migrate
python manage.py runserver
```

Backend API: `http://127.0.0.1:8000/api/tasks/`  
Admin: `http://127.0.0.1:8000/admin/`

Optional admin account:

```powershell
python manage.py createsuperuser
```

### C. Start the React frontend

Open a **second** PowerShell window:

```powershell
cd student-task-tracker\frontend
npm install
Copy-Item .env.example .env
npm run dev
```

Open `http://localhost:5173`.

The frontend calls the Django API at `http://127.0.0.1:8000/api`.

## 3. How the project works

1. The user enters a task title and optional description in React.
2. React sends an HTTP request using `fetch()` to Django REST Framework.
3. Django validates the request and uses the `Task` model to read/write MySQL.
4. Django returns JSON. React updates the task list without a page reload.
5. The user can mark a task complete, edit it, or delete it.

### API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health/` | Check API status |
| GET | `/api/tasks/` | List tasks |
| POST | `/api/tasks/` | Create a task |
| GET | `/api/tasks/{id}/` | Retrieve one task |
| PATCH | `/api/tasks/{id}/` | Update task fields |
| DELETE | `/api/tasks/{id}/` | Delete a task |

Example POST body:

```json
{
  "title": "Complete Python assignment",
  "description": "Practise functions and dictionaries",
  "completed": false
}
```

## 4. Push the code to GitHub

Create an empty GitHub repository named `student-task-tracker`. From the project root:

```bash
git init
git add .
git commit -m "Initial Student Task Tracker project"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/student-task-tracker.git
git push -u origin main
```

Replace `YOUR_USERNAME` with your GitHub username.

## 5. Deploy the MySQL database

Render's standard managed database offering is PostgreSQL, not MySQL. This project is configured for MySQL, so create a MySQL database with an external provider that allows connections from Render (for example, Aiven or another MySQL-compatible managed database provider).

From the database provider, collect:
- database name
- username
- password
- hostname
- port (commonly 3306)
- whether TLS/SSL is required

Allow remote connections as required by that provider. Do not commit database credentials to GitHub.

## 6. Deploy Django on Render

1. Sign in to Render and choose **New → Web Service**.
2. Connect your GitHub repository.
3. Set **Root Directory** to `backend`.
4. Set **Runtime** to Python.
5. Set **Build Command** to `./build.sh`.
6. Set **Start Command** to `gunicorn config.wsgi:application`.
7. Create the service.

Add these environment variables in Render's service settings:

```env
DJANGO_SECRET_KEY=<generate-a-long-random-secret>
DEBUG=False
ALLOWED_HOSTS=<your-render-service>.onrender.com
CORS_ALLOWED_ORIGINS=https://<your-vercel-app>.vercel.app
DB_NAME=<managed-mysql-database-name>
DB_USER=<managed-mysql-username>
DB_PASSWORD=<managed-mysql-password>
DB_HOST=<managed-mysql-hostname>
DB_PORT=3306
DB_SSL=True
```

If your MySQL provider does not require TLS, set `DB_SSL=False`. If it requires a custom CA certificate, follow that provider's Django/MySQL TLS instructions; this starter enables encrypted connection mode but does not bundle a provider-specific CA certificate.

After deployment, test:

`https://<your-render-service>.onrender.com/api/health/`

You should receive JSON with `"status": "ok"`.

## 7. Deploy React on Vercel

1. Sign in to Vercel and choose **Add New → Project**.
2. Import the same GitHub repository.
3. Set **Root Directory** to `frontend`.
4. Framework preset: **Vite**.
5. Build command: `npm run build`.
6. Output directory: `dist`.
7. Add environment variable:

```env
VITE_API_BASE_URL=https://<your-render-service>.onrender.com/api
```

8. Deploy. Vercel will provide a public URL such as `https://student-task-tracker.vercel.app`.

If you change environment variables, redeploy the frontend.

## 8. Important: connect the two deployed services

After both services are deployed:

1. Copy your exact Vercel URL.
2. In Render, set `CORS_ALLOWED_ORIGINS` to that URL, including `https://` and with no trailing slash.
3. Save the environment variable and redeploy/restart the Render service.
4. Confirm the frontend's `VITE_API_BASE_URL` points to the Render backend URL plus `/api`.
5. Test creating, completing, editing, refreshing, and deleting a task.

CORS allows the browser frontend hosted on Vercel to call the Django API hosted on Render. It is not authentication; this demo has no login system.

## 9. Share the public URL on WhatsApp

Once Vercel deployment succeeds, copy the public Vercel URL and share it in WhatsApp. Example message:

> Hi! I built a Student Task Tracker using React, Django, Python, and MySQL. You can try it here: https://YOUR-VERCEL-URL.vercel.app

You can also open WhatsApp with a prefilled share message by replacing the URL and encoding the message:

`https://wa.me/?text=I%20built%20a%20Student%20Task%20Tracker%3A%20https%3A%2F%2FYOUR-VERCEL-URL.vercel.app`

The WhatsApp link only shares the URL; it does not deploy or host the application.

## 10. Common errors

| Error | What to check |
|---|---|
| `Can't connect to MySQL server` | DB host/port, provider network access, credentials, TLS requirement |
| `No module named MySQLdb` | Reinstall `requirements.txt`; `mysqlclient` is included |
| CORS error in browser | Render `CORS_ALLOWED_ORIGINS` must exactly match the Vercel origin |
| API returns 400 | Check the task title is not empty and inspect the API response |
| API returns 404 | Confirm frontend base URL ends in `/api` and routes include `/tasks/` |
| Vercel page loads but API fails | Verify `VITE_API_BASE_URL`, then redeploy Vercel |
| Render service sleeps / first request is slow | This can happen on some low-cost Render service plans |

## 11. Production checklist

- Use a unique `DJANGO_SECRET_KEY`; never use the example value in production.
- Set `DEBUG=False`.
- Keep secrets in Render environment variables, not GitHub.
- Restrict `ALLOWED_HOSTS` and `CORS_ALLOWED_ORIGINS` to your real domains.
- Use a managed MySQL service with backups.
- Add authentication and authorization before using this app for private or sensitive data.
- Configure a custom domain only after the default deployment works.
