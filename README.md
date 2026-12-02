# Hinok

All-section school management software for **Hinok International School** — a Student Information System covering the same operational surface as Fedena, Entab CampusCare, MyClassboard, Gradelink, and the academic core of PowerSchool / Skyward.

Stack: **Vite + React** client, **Node / Express** API, **MySQL 8**.

## What it covers

Mapped against competitor modules:

| Section | Hinok | Also in |
| --- | --- | --- |
| Student register & family | Students, guardians, profiles | PowerSchool SIS, Fedena |
| Admissions CRM | Enquiry → offer pipeline | Classter, CampusCare, Classe365 |
| Attendance | Daily class register | All major SIS |
| Timetable | Week grid by class / teacher | Fedena, Skyward |
| Examinations & gradebook | Schedules, marks, CBSE-style grades | Gradelink, CampusCare |
| Homework | Assign + student submit | MyClassboard |
| Fees | Heads, structure, invoices, collection | Fedena, CampusCare |
| Library | Catalogue, issue / return | Fedena, OpenEduCat |
| Transport | Fleet, routes, stops, riders | CampusCare, Fedena |
| Hostel | Houses, rooms, allocations | Fedena |
| Staff / HR snapshot | Employees, salary, departments | Skyward, Fedena |
| Notices, messages, calendar | School communication | Gradelink, Alma |
| Discipline, leave, certificates | Behaviour, TC / bonafide | Indian school ERPs |
| Inventory | Store reorder alerts | Fedena |
| Reports | Attendance, fees, exam averages | PowerSchool analytics |
| Role portals | Admin, teacher, accountant, librarian, transport, student, parent | Every serious SIS |

## Run it

**1. MySQL** (Docker is the simplest path):

```bash
docker compose up -d
```

Default connection in `server/.env`: user `root`, empty password (XAMPP default), database `hinok`.

If your MySQL root password is different, edit `server/.env` (`DB_USER` / `DB_PASSWORD`). Docker users can set `DB_PASSWORD=hinok` to match `docker-compose.yml`.

**2. Install and start**

```bash
npm install
npm run install:all
npm run dev
```

- App: http://localhost:5173  
- API: http://localhost:4000/api/health  

On first boot the API creates the database, loads `server/sql/schema.sql`, and seeds a working school year.

## Demo logins

Password for every account: **`hinok123`**

| Role | Email |
| --- | --- |
| Principal / admin | `admin@hinok.school` |
| Teacher | `teacher@hinok.school` |
| Accountant | `accounts@hinok.school` |
| Librarian | `library@hinok.school` |
| Transport | `transport@hinok.school` |
| Student | `student@hinok.school` |
| Parent | `parent@hinok.school` |

## Layout

```
client/     Vite React UI
server/     Express API + seed
server/sql  MySQL schema
```
