// 1. Load secrets from the .env file into process.env
require("dotenv").config({ quiet: true });

// 2. Bring in the libraries
const express = require("express");
const { createClient } = require("@supabase/supabase-js");

// 3. Stop early if the secrets are missing
if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SECRET_KEY) {
  console.error("Missing SUPABASE_URL or SUPABASE_SECRET_KEY in .env");
  process.exit(1);
}

// 4. Connect to Supabase (the "storage room")
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SECRET_KEY
);

// 5. Create the app and let it read JSON sent by the frontend
const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;

// Health check: is the server alive?
app.get("/", (req, res) => {
  res.json({ message: "hello" });
});

// LIST all notes (newest first)
app.get("/notes", async (req, res) => {
  const { data, error } = await supabase
    .from("notes")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

// ADD a new note
app.post("/notes", async (req, res) => {
  const { title, content } = req.body || {};

  if (typeof title !== "string" || title.trim() === "") {
    return res.status(400).json({ error: "Title is required" });
  }

  const { data, error } = await supabase
    .from("notes")
    .insert({ title: title.trim(), content })
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });
  res.status(201).json(data);
});

// EDIT a note by its id
app.put("/notes/:id", async (req, res) => {
  const { id } = req.params;
  const { title, content } = req.body || {};

  if (typeof title !== "string" || title.trim() === "") {
    return res.status(400).json({ error: "Title is required" });
  }

  const { data, error } = await supabase
    .from("notes")
    .update({ title: title.trim(), content })
    .eq("id", id)
    .select()
    .maybeSingle();

  if (error) return res.status(500).json({ error: error.message });
  if (!data) return res.status(404).json({ error: "Note not found" });
  res.json(data);
});

// DELETE a note by its id
app.delete("/notes/:id", async (req, res) => {
  const { id } = req.params;

  const { data, error } = await supabase
    .from("notes")
    .delete()
    .eq("id", id)
    .select()
    .maybeSingle();

  if (error) return res.status(500).json({ error: error.message });
  if (!data) return res.status(404).json({ error: "Note not found" });
  res.status(204).end();
});

// 6. Start the server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
