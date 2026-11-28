# CIS 3339 Homework 1 – Student Enrollment (Vue 3 + Express + MongoDB)

A full-stack student management app. The original HTML/JavaScript starter has been migrated to:

- **Frontend:** Vue 3 (Composition API, `<script setup>`), Vue Router, Pinia, built with Vite
- **Backend:** Node.js + Express 5 REST API
- **Database:** MongoDB Community Edition (local) through Mongoose

Features: add / search / display / delete students, add / list / delete courses, enroll students in courses, list a course's roster, and unenroll. Duplicate students, courses and enrollments are rejected, and deleting a student or course also deletes its enrollments.

---

## Required software

| Software | Version |
| --- | --- |
| Node.js (includes npm) | 18.18 or newer (20 or 22 LTS recommended) |
| MongoDB Community Edition | 6.0 or newer, running locally on port 27017 |
| A modern browser | Chrome, Edge, Firefox or Safari |

## Environment variables

The real `.env` file is committed in the **project root** and is read by the backend at startup:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/cis3339_homework1
PORT=3000
```

| Variable | Purpose |
| --- | --- |
| `MONGODB_URI` | Local MongoDB connection string (no credentials). The `cis3339_homework1` database does not need to exist. |
| `PORT` | Port for the Express server, which also serves the built Vue app. Defaults to 3000. |

## Start MongoDB Community Edition

MongoDB must be running locally before you start the app. Use whichever matches your install:

- **Windows:** MongoDB is normally installed as a service and is already running. If not, open *Services* and start **MongoDB Server**, or run in an Administrator terminal: `net start MongoDB`
- **macOS (Homebrew):** `brew services start mongodb-community`
- **Linux (systemd):** `sudo systemctl start mongod`
- **Any OS, manually:** `mongod --dbpath <path-to-an-empty-folder>`

No database setup is needed. On first start the app automatically creates the database, the `students`, `courses` and `enrollments` collections, and their unique indexes.

## Install, build and run (production)

Run these from the **project root**:

```bash
npm install        # installs root, backend/ and frontend/ dependencies (via postinstall)
npm run build      # builds the Vue app into frontend/dist
npm start          # starts Express, which serves the API and the built app
```

Then open **http://localhost:3000** in your browser.

The server prints `Server running at http://localhost:3000` and, once MongoDB is reachable, `Connected to MongoDB ...`. If MongoDB is not running yet, the server keeps retrying every 5 seconds and the UI shows a "database is not available" message until it connects.

## Development mode (optional)

Use two terminals, both started from the project root:

```bash
npm run dev:backend    # Express API on http://localhost:3000 (auto-restarts on changes)
npm run dev:frontend   # Vite dev server on http://localhost:5173 (proxies /api to :3000)
```

---

## Project structure

```
.
├── .env                      # committed local MongoDB config
├── package.json              # root scripts: install / build / start
├── backend/
│   ├── server.js             # Express app: API + serves frontend/dist + SPA fallback
│   ├── db.js                 # MongoDB connection, retry, automatic collection/index creation
│   ├── models/               # Mongoose schemas: Student, Course, Enrollment
│   ├── routes/               # REST routes: students, courses, enrollments
│   ├── middleware/           # DB-availability guard + central JSON error handler
│   └── utils/
└── frontend/
    ├── vite.config.js
    └── src/
        ├── main.js           # creates the app, installs Pinia + Router
        ├── App.vue           # layout: header/nav, <RouterView>, toasts
        ├── router/           # routes: /, /students, /courses, /enrollments
        ├── stores/           # Pinia: students, courses, enrollments, notifications
        ├── api/client.js     # fetch wrapper for the REST API
        ├── utils/validation.js
        ├── components/       # reusable UI: FormField, SelectField, DataState, AppCard, tables, forms
        └── views/            # HomeView, StudentsView, CoursesView, EnrollmentsView, NotFoundView
```

## REST API

All responses are JSON. Errors look like `{ "error": "message", "details": { "field": "message" } }`.

| Method | Endpoint | Description | Success | Errors |
| --- | --- | --- | --- | --- |
| GET | `/api/health` | Server and database status | 200 | |
| GET | `/api/students?search=jo` | List students; optional search by name (partial, case-insensitive) or exact ID | 200 | |
| GET | `/api/students/:studentId` | One student | 200 | 404 |
| POST | `/api/students` | Body `{ name, studentId, phone, zip }` | 201 | 400, 409 |
| DELETE | `/api/students/:studentId` | Delete student **and their enrollments** | 200 | 404 |
| GET | `/api/courses` | List courses with `enrollmentCount` | 200 | |
| GET | `/api/courses/:courseId` | One course | 200 | 404 |
| GET | `/api/courses/:courseId/students` | Course roster | 200 | 404 |
| POST | `/api/courses` | Body `{ courseId, courseName }` | 201 | 400, 409 |
| DELETE | `/api/courses/:courseId` | Delete course **and its enrollments** | 200 | 404 |
| GET | `/api/enrollments?courseId=&studentId=` | List enrollments (optionally filtered) | 200 | 404 |
| POST | `/api/enrollments` | Body `{ studentId, courseId }` | 201 | 400, 404, 409 |
| DELETE | `/api/enrollments/:id` | Unenroll | 200 | 400, 404 |

Any `/api` call made while MongoDB is unreachable returns **503**.

## Data model and integrity

- **Student:** `name`, `studentId` (unique, 1–10 digits), `phone` (at least 7 digits), `zip` (5 digits or ZIP+4)
- **Course:** `courseId` (unique, normalized to upper case with single spaces, so `cis  3339` and `CIS 3339` count as the same course), `courseName`
- **Enrollment:** `student` → Student `_id`, `course` → Course `_id`, with a unique compound index on `{ student, course }`

Integrity rules:

- An enrollment is created only after the server confirms that both the student and the course exist.
- Duplicates are rejected by an explicit check (HTTP 409) and also by unique indexes in MongoDB.
- Deleting a student or course first deletes its enrollments, then the record itself.

## Manual test walkthrough

1. Students: add John (1001, 555-1234, 77001) → search "John" → add Jane (1002, 555-5678, 77002) → add 1001 again (rejected) → delete John.
2. Courses: add `CIS 3339` Enterprise Applications Development and `CIS 3368` Advanced Object-Oriented Programming → both appear in the list → add `CIS 3339` again (rejected).
3. Enrollments: enroll two students in CIS 3339 → enroll the same pair again (rejected) → the roster lists both → delete a student and the roster updates → delete a course and its enrollments are gone.
4. Persistence: stop the server (Ctrl+C), run `npm start` again, refresh, and the data is still there. In `mongosh`: `use cis3339_homework1` then `db.students.find()`.
5. Refresh on `/students`, `/courses` or `/enrollments`. The page loads with no 404.
