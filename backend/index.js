const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
  max: 1
});

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.json({ message: 'Student API is running!' });
});

app.get('/students', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM students ORDER BY id ASC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/students', async (req, res) => {
  try {
    const { name, student_id, class: cls } = req.body;
    if (!name || !student_id || !cls)
      return res.status(400).json({ error: 'All fields are required' });
    const result = await pool.query(
      'INSERT INTO students (name, student_id, class) VALUES ($1, $2, $3) RETURNING *',
      [name, parseInt(student_id), cls]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/students/:id', async (req, res) => {
  try {
    const { name, student_id, class: cls } = req.body;
    const result = await pool.query(
      'UPDATE students SET name=$1, student_id=$2, class=$3 WHERE id=$4 RETURNING *',
      [name, parseInt(student_id), cls, req.params.id]
    );
    if (result.rows.length === 0)
      return res.status(404).json({ error: 'Student not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/students/:id', async (req, res) => {
  try {
    const result = await pool.query(
      'DELETE FROM students WHERE id=$1 RETURNING *',
      [req.params.id]
    );
    if (result.rows.length === 0)
      return res.status(404).json({ error: 'Student not found' });
    res.json({ message: 'Student deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));