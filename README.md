# Operations Platform – Digital Operations Analyst Demo Project

This project simulates a real-world **Digital Operations Analyst** workflow.  
It includes a backend API, frontend UI, database scripts, integrity checks, and logging — similar to what is used in daily operations at a digital solutions company.

---

## 🧩 Features

### Backend (Node.js + Express + SQLite)
- REST APIs for:
  - System health check
  - Logging
  - Data integrity checks
  - Ticket creation simulation
- Uses SQLite with schema defined in `init_db.sql`
- Includes example seed logs for testing

### Frontend
- Simple HTML/JS dashboard
- View logs retrieved from backend API
- Create new tickets/log entries
- Demonstrates JSON handling and web requests

### Database
- Lightweight: `ops.db` (not included in GitHub)
- `init_db.sql` initializes:
  - `logs` table
  - sample rows

### Scripts
- `run_integrity_checks.py` — performs simulated platform health and consistency checks

---


