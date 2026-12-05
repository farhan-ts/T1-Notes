# 1. Bring in the libraries
import os
from typing import Annotated

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, StringConstraints
from supabase import create_client

# 2. Load secrets from the .env file
load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_SECRET_KEY = os.getenv("SUPABASE_SECRET_KEY")

# 3. Stop early if the secrets are missing
if not SUPABASE_URL or not SUPABASE_SECRET_KEY:
    raise SystemExit("Missing SUPABASE_URL or SUPABASE_SECRET_KEY in .env")

# 4. Connect to Supabase (the "storage room")
supabase = create_client(SUPABASE_URL, SUPABASE_SECRET_KEY)

# 5. Create the app
app = FastAPI()

# 6. CORS: which websites are allowed to call this API from a browser
#    (comma-separated list, e.g. "http://localhost:5500,https://my-site.com")
FRONTEND_ORIGINS = [
    origin.strip()
    for origin in os.getenv(
        "FRONTEND_ORIGINS", "http://localhost:5500,http://127.0.0.1:5500"
    ).split(",")
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=FRONTEND_ORIGINS,
    allow_methods=["GET", "POST", "PUT", "DELETE"],
    allow_headers=["Content-Type"],
)


# 7. The shape of a note the frontend must send
class NoteIn(BaseModel):
    title: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1)]
    content: str | None = None


# Health check: is the server alive?
@app.get("/")
def hello():
    return {"message": "hello"}


# LIST all notes (newest first)
@app.get("/notes")
def list_notes():
    result = supabase.table("notes").select("*").order("created_at", desc=True).execute()
    return result.data


# ADD a new note
@app.post("/notes", status_code=201)
def create_note(note: NoteIn):
    result = supabase.table("notes").insert(note.model_dump()).execute()
    return result.data[0]


# EDIT a note by its id
@app.put("/notes/{note_id}")
def update_note(note_id: int, note: NoteIn):
    result = supabase.table("notes").update(note.model_dump()).eq("id", note_id).execute()
    if not result.data:
        raise HTTPException(status_code=404, detail="Note not found")
    return result.data[0]


# DELETE a note by its id
@app.delete("/notes/{note_id}", status_code=204)
def delete_note(note_id: int):
    result = supabase.table("notes").delete().eq("id", note_id).execute()
    if not result.data:
        raise HTTPException(status_code=404, detail="Note not found")
