// server.js
require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const path = require('path');

const app = express();
app.use(express.json());

// DB connection (local or Atlas via MONGO_URI in .env)
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/todoapp';
mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log('✅ Connected to MongoDB'))
  .catch(err => console.error('❌ MongoDB connection error:', err));

// Task schema
const taskSchema = new mongoose.Schema({
  text: String,
  completed: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});
const Task = mongoose.model('Task', taskSchema);

// ---------------- API ROUTES ----------------
app.get('/tasks', async (req, res) => {
  const tasks = await Task.find().sort('-createdAt');
  res.json(tasks);
});

app.post('/tasks', async (req, res) => {
  const { text } = req.body;
  const task = new Task({ text });
  await task.save();
  res.json(task);
});

app.delete('/tasks/:id', async (req, res) => {
  await Task.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

app.put('/tasks/:id/toggle', async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) return res.status(404).json({ error: 'Task not found' });

  task.completed = !task.completed;
  await task.save();
  res.json(task);
});

// ---------------- FRONTEND ----------------
// Serve static frontend from /public
app.use(express.static(path.join(__dirname, 'public')));

// Catch-all fallback for non-API routes
app.use((req, res, next) => {
  if (req.originalUrl.startsWith('/tasks')) {
    return next(); // don't override API
  }
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ---------------- START SERVER ----------------
const PORT = process.env.PORT || 5000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`✅ Server running on http://127.0.0.1:${PORT}`);
});
