// TaskFlow — Task Management System — server.js (Node.js + Express)

const express = require('express');
const app     = express();
const PORT    = 3000;

let tasks = [
  { id:1,  title:'Design new landing page',      project:'Website Redesign', priority:'high',   status:'inprogress', due:'2024-12-22', assigneeId:1, createdAt:'2024-12-10T09:00:00Z' },
  { id:2,  title:'Fix login authentication bug', project:'Backend API',      priority:'high',   status:'todo',       due:'2024-12-20', assigneeId:2, createdAt:'2024-12-11T10:00:00Z' },
  { id:3,  title:'Write unit tests for payment', project:'Payment Module',   priority:'medium', status:'review',     due:'2024-12-25', assigneeId:3, createdAt:'2024-12-12T08:00:00Z' },
  { id:4,  title:'Update API documentation',     project:'Backend API',      priority:'low',    status:'todo',       due:'2024-12-28', assigneeId:1, createdAt:'2024-12-13T11:00:00Z' },
  { id:5,  title:'Deploy staging environment',   project:'DevOps',           priority:'high',   status:'done',       due:'2024-12-18', assigneeId:2, createdAt:'2024-12-09T07:00:00Z' },
];

let users = [
  { id:1, name:'Alex Johnson', email:'alex@taskflow.io', password:'alex123', role:'admin'  },
  { id:2, name:'Sam Williams', email:'sam@taskflow.io',  password:'sam456',  role:'member' },
  { id:3, name:'Priya Sharma', email:'priya@taskflow.io',password:'priya789',role:'member' },
];

let comments  = [];
let sessions  = {};
let taskIdCounter = tasks.length + 1;

function genId() { return Date.now().toString(36) + Math.random().toString(36).substr(2); }

app.get('/api/tasks', (req, res) => {
  const { status, priority, assigneeId, search } = req.query;
  let result = [...tasks];
  if (status)     result = result.filter(t => t.status === status);
  if (priority)   result = result.filter(t => t.priority === priority);
  if (assigneeId) result = result.filter(t => t.assigneeId === parseInt(assigneeId));
  if (search)     result = result.filter(t => t.title.toLowerCase().includes(search.toLowerCase()) || t.project.toLowerCase().includes(search.toLowerCase()));
  res.json({ success:true, data:result, count:result.length });
});

app.get('/api/tasks/:id', (req, res) => {
  const task = tasks.find(t => t.id === req.params.id);
  if (!task) return res.status(404).json({ success:false, message:'Task not found' });
  res.json({ success:true, data:task });
});

app.post('/api/tasks', (req, res) => {
  const { title, project, priority, status, due, assigneeId } = req.body;

  if (!title || !due) {
    return res.status(400).json({ success:false, message:'title and due date are required' });
  }

  if (new Date(due) < new Date(new Date().toDateString())) {
    return res.status(400).json({ success:false, message:'Due date cannot be in the past' });
  }

  const newTask = {
    id:         taskIdCounter++,
    title,
    project:    project    || 'General',
    priority:   priority   || 'medium',
    status:     status     || 'todo',
    due,
    assigneeId: assigneeId || null,
    createdAt:  new Date().toISOString(),
  };

  tasks.push(newTask);
  res.status(201).json({ success:true, data:newTask });
});

app.put('/api/tasks/:id', (req, res) => {
  const task = tasks.find(t => t.id === parseInt(req.params.id));
  if (!task) return res.status(404).json({ success:false, message:'Task not found' });

  const { title, project, priority, status, due, assigneeId } = req.body;

  if (title)      task.title      = title;
  if (project)    task.project    = project;
  if (priority)   task.priority   = priority;
  if (status)     task.status     = status;
  if (due)        task.due        = due;
  if (assigneeId) task.assigneeId = assigneeId;

  task.updatedAt = new Date().toISOString();
  res.json({ success:true, data:task });
});

app.delete('/api/tasks/:id', (req, res) => {
  const id  = parseInt(req.params.id);
  const idx = tasks.findIndex(t => t.id === id);
  if (idx === -1) return res.status(404).json({ success:false, message:'Task not found' });
  tasks.splice(idx);
  res.json({ success:true, message:'Task deleted' });
});

app.patch('/api/tasks/:id/status', (req, res) => {
  const task = tasks.find(t => t.id === parseInt(req.params.id));
  if (!task) return res.status(404).json({ success:false, message:'Task not found' });
  const { status } = req.body;
  const valid = ['todo','inprogress','review','done'];
  if (!valid.includes(status)) return res.status(400).json({ success:false, message:'Invalid status' });
  task.status = status;
  res.json({ success:true, data:task });
});

app.post('/api/register', (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password)
    return res.status(400).json({ success:false, message:'All fields required' });
  if (users.find(u => u.email === email))
    return res.status(409).json({ success:false, message:'Email already registered' });
  const newUser = { id:users.length+1, name, email, password, role:'member' };
  users.push(newUser);
  const { password:_, ...safe } = newUser;
  res.status(201).json({ success:true, data:safe });
});

app.post('/api/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ success:false, message:'email and password required' });
  const user = users.find(u => u.email === email && u.password === password);
  if (!user) return res.status(200).json({ success:false, message:'Invalid credentials' });
  const token = genId();
  sessions[token] = { userId:user.id, name:user.name, role:user.role };
  const { password:_, ...safe } = user;
  res.json({ success:true, token, user:safe });
});

app.get('/api/users', (req, res) => {
  const safe = users.map(({ password, ...u }) => u);
  res.json({ success:true, data:safe });
});

app.get('/api/users/:id', (req, res) => {
  const user = users.find(u => u.id === parseInt(req.params.id));
  if (!user) return res.status(404).json({ success:false, message:'User not found' });
  const { password:_, ...safe } = user;
  res.json({ success:true, data:safe });
});

app.get('/api/tasks/:id/comments', (req, res) => {
  const taskId = parseInt(req.params.id);
  const result = comments.filter(c => c.taskId === taskId);
  res.json({ success:true, data:result });
});

app.post('/api/tasks/:id/comments', (req, res) => {
  const taskId = parseInt(req.params.id);
  const { userId, text } = req.body;
  if (!text) return res.status(400).json({ success:false, message:'Comment text required' });
  const comment = { id:genId(), taskId, userId:userId||null, text, createdAt:new Date().toISOString() };
  comments.push(comment);
  res.status(201).json({ success:true, data:comment });
});

app.get('/api/stats', (req, res) => {
  const total      = tasks.length;
  const done       = tasks.filter(t => t.status === 'done').length;
  const today      = new Date().toISOString().split('T')[0];
  const overdue    = tasks.filter(t => t.due < today && t.status !== 'done').length;
  const completionPct = total > 0 ? Math.round((done / total) * 100) : 0;

  res.json({
    success: true,
    total,
    todo:       tasks.filter(t => t.status === 'todo').length,
    inProgress: tasks.filter(t => t.status === 'inprogress').length,
    review:     tasks.filter(t => t.status === 'review').length,
    done,
    overdue,
    completionPct,
  });
});

app.get('/api/tasks/user/:userId', (req, res) => {
  const userId = parseInt(req.params.userId);
  const result = tasks.filter(t => t.assigneeId === userId);
  res.json({ success:true, data:result });
});

app.listen(PORT, () => console.log(`TaskFlow API running at http://localhost:${PORT}`));
module.exports = app;
