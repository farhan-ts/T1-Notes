# Notes App

A small full stack app: a web page to add, list, edit, and delete notes.

```
Browser (frontend)  →  FastAPI backend  →  Supabase (Postgres)
```

## Folders

| Folder | What it is |
|---|---|
| `frontend/` | Plain HTML, CSS, and JavaScript page |
| `backend-python/` | FastAPI backend (the one in use) |
| `backend/` | Node + Express version of the same backend |

## Database

One Supabase table, `notes`:

```sql
create table notes (
  id bigint generated always as identity primary key,
  title text not null,
  content text,
  created_at timestamptz default now()
);

alter table notes enable row level security;
```

## Run locally

**Backend**

```
cd backend-python
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env    # then fill in your Supabase URL and secret key
fastapi dev main.py
```

Runs on http://localhost:8000. API docs at http://localhost:8000/docs.

**Frontend** (in a second terminal)

```
cd frontend
python3 -m http.server 5500
```

Open http://localhost:5500.

## API

| Method | Path | Does |
|---|---|---|
| GET | `/notes` | List all notes, newest first |
| POST | `/notes` | Add a note (`title` required, `content` optional) |
| PUT | `/notes/{id}` | Edit a note |
| DELETE | `/notes/{id}` | Delete a note |
