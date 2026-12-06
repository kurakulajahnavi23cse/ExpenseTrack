# ExpenseTrack - Personal Expense Tracker

React + Spring Boot + MySQL, containerised with Docker.

## Run everything with Docker (recommended)

From the project root (the folder containing `docker-compose.yml`), in PowerShell:

```powershell
Copy-Item .env.example .env       # then open .env and change the two passwords
docker compose up --build -d
docker compose ps
```

Open http://localhost:3000 (app) and http://localhost:8080/actuator/health (backend health).

Stop: `docker compose down` (add `-v` to also delete the saved database).

## API

| Method | URL | Purpose |
|---|---|---|
| GET | /api/expenses | list expenses |
| POST | /api/expenses | add expense |
| PUT | /api/expenses/{id} | edit expense |
| DELETE | /api/expenses/{id} | delete expense |
| GET | /api/expenses/summary | dashboard statistics |

## Run the backend tests (no Maven install needed)

```powershell
docker run --rm -v "${PWD}/backend:/app" -v expensetrack-m2:/root/.m2 -w /app maven:3.9.9-eclipse-temurin-17 mvn -B clean test
```

## Folders

backend/ (Spring Boot) · frontend/ (React) · docker/ (Dockerfiles) · kubernetes/ · jenkins/ · ansible/ · terraform/ · monitoring/ · documentation/

Branching demo: this line was added on a feature branch.
