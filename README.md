# AWP MVP — Automated Workflow Platform Proof-of-Concept

Minimal proof that a **NestJS** application can act as a business layer on top of **Camunda 8 Zeebe**.

## Stack

- Camunda 8.8 Community (Orchestration Cluster + Elasticsearch)
- NestJS backend (`@camunda8/orchestration-cluster-api`)
- Next.js frontend (3 pages, no auth)

## Project Structure

```
docker/          Camunda 8.8 Docker Compose
camunda/         leave-request.bpmn
backend/         NestJS REST API
frontend/        Next.js UI
```

## Prerequisites

- Docker Desktop (4 GB+ RAM for Camunda)
- Node.js 20+

## 1. Start Camunda

```powershell
cd docker
docker compose up -d
```

Wait 2–5 minutes, then verify:

```powershell
curl http://localhost:8088/v2/topology
```

| Service   | URL |
|-----------|-----|
| Operate   | http://localhost:8088/operate (demo / demo) |
| Tasklist  | http://localhost:8088/tasklist |
| REST API  | http://localhost:8088/v2 |
| Swagger   | http://localhost:8088/swagger-ui/index.html |

## 2. Start Backend

```powershell
cd backend
npm install
npm run start:dev
```

On startup the backend connects to Camunda, deploys `leave-request.bpmn`, and listens on **http://localhost:3001**.

Environment (`.env`):

```env
CAMUNDA_REST_ADDRESS=http://localhost:8088/v2
PORT=3001
```

## 3. Start Frontend

```powershell
cd frontend
npm install
npm run dev
```

Open **http://localhost:3000**.

## REST API

| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/process/start` | Start leave request |
| GET | `/process/:id` | Query process state |
| GET | `/tasks` | List open tasks |
| GET | `/tasks/:id` | Task detail + variables |
| POST | `/tasks/:id/approve` | Approve leave |
| POST | `/tasks/:id/reject` | Reject leave |

### Examples

```powershell
# Start process
curl -X POST http://localhost:3001/process/start `
  -H "Content-Type: application/json" `
  -d '{"employeeName":"Alice Smith","leaveDays":5}'

# List tasks
curl http://localhost:3001/tasks

# Approve task
curl -X POST http://localhost:3001/tasks/{userTaskKey}/approve

# Query process state
curl http://localhost:3001/process/{processInstanceKey}
```

## Success Demo

1. `docker compose up -d` in `docker/` — topology API returns brokers
2. `npm run start:dev` in `backend/` — logs show BPMN deployed
3. `npm run dev` in `frontend/` — UI at :3000
4. Open `/`, enter employee name and leave days, click **Start Process**
5. Open Operate — instance is ACTIVE at **Manager Approval**
6. Open `/tasks` — task appears with state CREATED
7. Click **Open** — variables (employeeName, leaveDays) are shown
8. Click **Approve** — task disappears; process completes at **Approved** end event
9. Verify in Operate or `GET /process/:id` — state is COMPLETED
10. Repeat with **Reject** — process ends at **Rejected** end event

## MVP Checklist

- [x] NestJS starts a process instance
- [x] Camunda creates a human task (Camunda user task)
- [x] NestJS retrieves human tasks
- [x] NestJS completes human tasks (approve / reject)
- [x] Process variables are exchanged
- [x] Process state can be queried

## Stop Camunda

```powershell
cd docker
docker compose down -v
```

The `-v` flag removes volumes (process data). Omit it to keep data between restarts.
