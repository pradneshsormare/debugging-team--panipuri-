// TaskFlow — Task Management System — app.js

const tasks = [
  { id:1,  title:'Design new landing page',         project:'Website Redesign', priority:'high',   status:'inprogress', due:'2024-12-22', assignee:'Alex',  tags:['design','ui']       },
  { id:2,  title:'Fix login authentication bug',    project:'Backend API',      priority:'high',   status:'todo',       due:'2024-12-20', assignee:'Sam',   tags:['bug','auth']        },
  { id:3,  title:'Write unit tests for payment',    project:'Payment Module',   priority:'medium', status:'review',     due:'2024-12-25', assignee:'Priya', tags:['testing']           },
  { id:4,  title:'Update API documentation',        project:'Backend API',      priority:'low',    status:'todo',       due:'2024-12-28', assignee:'Alex',  tags:['docs']              },
  { id:5,  title:'Deploy staging environment',      project:'DevOps',           priority:'high',   status:'done',       due:'2024-12-18', assignee:'Sam',   tags:['devops','deploy']   },
  { id:6,  title:'Code review — cart module',       project:'E-Commerce',       priority:'medium', status:'review',     due:'2024-12-21', assignee:'Priya', tags:['review']            },
  { id:7,  title:'Database performance tuning',     project:'Backend API',      priority:'medium', status:'inprogress', due:'2024-12-26', assignee:'Alex',  tags:['database','perf']   },
  { id:8,  title:'Create onboarding flow',          project:'Mobile App',       priority:'high',   status:'todo',       due:'2024-12-19', assignee:'Sam',   tags:['ux','onboarding']   },
  { id:9,  title:'Set up CI/CD pipeline',           project:'DevOps',           priority:'medium', status:'done',       due:'2024-12-15', assignee:'Priya', tags:['devops','cicd']     },
  { id:10, title:'Implement dark mode',             project:'Website Redesign', priority:'low',    status:'todo',       due:'2024-12-30', assignee:'Alex',  tags:['frontend','ui']     },
  { id:11, title:'Security audit review',           project:'Backend API',      priority:'high',   status:'inprogress', due:'2024-12-23', assignee:'Sam',   tags:['security']          },
  { id:12, title:'Mobile push notifications',       project:'Mobile App',       priority:'medium', status:'done',       due:'2024-12-17', assignee:'Priya', tags:['mobile','push']     },
];

const teamMembers = [
  { id:1, name:'Alex Johnson',  role:'Frontend Dev',  avatar:'👨‍💻', tasks:4, completed:1 },
  { id:2, name:'Sam Williams',  role:'Backend Dev',   avatar:'👩‍💻', tasks:4, completed:2 },
  { id:3, name:'Priya Sharma',  role:'Full Stack Dev', avatar:'🧑‍💻', tasks:4, completed:2 },
];

let allTasks = [...tasks];
let taskIdCounter = tasks.length + 1;

window.addEventListener('DOMContentLoaded', () => {
  document.getElementById('current-date').textContent =
    new Date().toLocaleDateString('en-GB', { weekday:'long', year:'numeric', month:'long', day:'numeric' });
  updateDashboard();
  renderKanban();
  renderTaskTable(allTasks);
  renderTeam();
  drawReportsChart();
});

function updateDashboard() {
  const total      = allTasks.length;
  const inProgress = allTasks.filter(t => t.status === 'inprogress').length;
  const done       = allTasks.filter(t => t.status === 'done').length;
  const today      = new Date().toISOString().split('T')[0];
  const overdue    = allTasks.filter(t => t.due < today && t.status !== 'done').length;

  document.getElementById('total-tasks').textContent      = total;
  document.getElementById('in-progress-count').textContent = inProgress;
  document.getElementById('completed-count').textContent   = done;
  document.getElementById('overdue-count').textContent     = overdue;

  const pct = total > 0 ? Math.round((done /total) * 100) : 0;
  document.getElementById('progress-bar').style.width = pct + '%';
  document.getElementById('progress-text').textContent = `${pct}% Complete`;
}

function renderKanban() {
  const cols = { todo:'list-todo', inprogress:'list-inprogress', review:'list-review', done:'list-done' };
  const counts = { todo:0, inprogress:0, review:0, done:0 };

  Object.keys(cols).forEach(status => {
    document.getElementById(cols[status]).innerHTML = '';
  });

  allTasks.forEach(task => {
    const listId = cols[task.status];
    if (!listId) return;
    counts[task.status]++;
    const card = document.createElement('div');
    card.className = 'task-card';
    card.onclick   = () => openTaskDetail(task.id);
    card.innerHTML = `
      <div class="task-card-title">${task.title}</div>
      <div class="task-card-meta">
        <span class="priority-badge priority-${task.priority}">${task.priority}</span>
        <span>📅 ${task.due}</span>
      </div>
    `;
    document.getElementById(listId).appendChild(card);
  });

  document.getElementById('todo-count').textContent     = counts.todo;
  document.getElementById('progress-count').textContent = counts.inprogress;
  document.getElementById('review-count').textContent   = counts.review;
  document.getElementById('done-count').textContent     = counts.done;
}

function filterTasks() {
  const status   = document.getElementById('filter-status').value;
  const priority = document.getElementById('filter-priority').value;
  const query    = document.getElementById('search-task').value.trim();

  let filtered = allTasks;
  if (status   !== 'all') filtered = filtered.filter(t => t.status   === status);
  if (priority !== 'all') filtered = filtered.filter(t => t.priority === priority);
  if (query) {
    filtered = filtered.filter(t => t.title.toLowerCase().includes(query) || t.project.toLowerCase().includes(query));
  }
  renderTaskTable(filtered);
}

function renderTaskTable(list) {
  const tbody = document.getElementById('tasks-tbody');
  if (list.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;padding:32px;color:var(--text-muted)">No tasks found.</td></tr>`;
    return;
  }
  tbody.innerHTML = list.map(t => `
    <tr>
      <td><strong style="color:white">${t.title}</strong></td>
      <td>${t.project}</td>
      <td><span class="priority-badge priority-${t.priority}">${t.priority}</span></td>
      <td><span class="status-badge status-${t.status}">${t.status}</span></td>
      <td>${t.due}</td>
      <td>${t.assignee}</td>
      <td>
        <button class="btn-edit"   onclick="event.stopPropagation(); editTask(${t.id})">✏️ Edit</button>
        <button class="btn-delete" onclick="event.stopPropagation(); deleteTask(${t.id})">🗑️</button>
      </td>
    </tr>
  `).join('');
}

function openAddTask() {
  document.getElementById('modal-body').innerHTML = `
    <h2>➕ Add New Task</h2>
    <label>Task Title *</label>
    <input type="text" id="new-title" placeholder="Enter task title..." />
    <label>Project</label>
    <input type="text" id="new-project" placeholder="Project name..." />
    <label>Priority</label>
    <select id="new-priority">
      <option value="low">Low</option>
      <option value="medium" selected>Medium</option>
      <option value="high">High</option>
    </select>
    <label>Status</label>
    <select id="new-status">
      <option value="todo" selected>To Do</option>
      <option value="inprogress">In Progress</option>
      <option value="review">In Review</option>
      <option value="done">Done</option>
    </select>
    <label>Due Date</label>
    <input type="date" id="new-due" />
    <label>Assignee</label>
    <input type="text" id="new-assignee" placeholder="Assignee name..." />
    <button class="btn-primary" style="width:100%;margin-top:4px" type="button" onclick="saveNewTask()">Save Task</button>
  `;
  document.getElementById('modal-overlay').classList.add('active');
}

function saveNewTask() {
  const title    = document.getElementById('new-title').value.trim();
  const project  = document.getElementById('new-project').value.trim();
  const priority = document.getElementById('new-priority').value;
  const status   = document.getElementById('new-status').value;
  const due      = document.getElementById('new-due').value;
  const assignee = document.getElementById('new-assignee').value.trim();

  if (!title) {
    showToast('Task title is required.', 'error');
    return;
  }

  if (!due) {
    showToast('Due date is required.', 'error');
    return;
  }

  const today = new Date().toISOString().split('T')[0];
  if (due < today) {
    showToast('Due date cannot be in the past.', 'error');
    return;
  }

  const newTask = {
    id:       taskIdCounter++,
    title,
    project:  project || 'General',
    priority,
    status,
    due,
    assignee: assignee || 'Unassigned',
    tags:     [],
  };

  allTasks.push(newTask);
  updateDashboard();
  renderKanban();
  renderTaskTable(allTasks);
  closeModal();
  showToast(`Task "${title}" added! ✅`, 'success');
}

function editTask(id) {
  const task = allTasks.find(t => t.id === id);
  if (!task) return;
  document.getElementById('modal-body').innerHTML = `
    <h2>✏️ Edit Task</h2>
    <label>Task Title *</label>
    <input type="text" id="edit-title" value="${task.title}" />
    <label>Project</label>
    <input type="text" id="edit-project" value="${task.project}" />
    <label>Priority</label>
    <select id="edit-priority">
      <option value="low"    ${task.priority==='low'    ?'selected':''}>Low</option>
      <option value="medium" ${task.priority==='medium' ?'selected':''}>Medium</option>
      <option value="high"   ${task.priority==='high'   ?'selected':''}>High</option>
    </select>
    <label>Status</label>
    <select id="edit-status">
      <option value="todo"       ${task.status==='todo'       ?'selected':''}>To Do</option>
      <option value="inprogress" ${task.status==='inprogress' ?'selected':''}>In Progress</option>
      <option value="review"     ${task.status==='review'     ?'selected':''}>In Review</option>
      <option value="done"       ${task.status==='done'       ?'selected':''}>Done</option>
    </select>
    <label>Due Date</label>
    <input type="date" id="edit-due" value="${task.due}" />
    <label>Assignee</label>
    <input type="text" id="edit-assignee" value="${task.assignee}" />
    <button class="btn-primary" style="width:100%;margin-top:4px" type="button" onclick="saveEditTask(${id})">Update Task</button>
  `;
  document.getElementById('modal-overlay').classList.add('active');
}

function saveEditTask(id) {
  const task = allTasks.find(t => t.id === id);
  if (!task) return;

  task.title    = document.getElementById('edit-title').value.trim()   || task.title;
  task.project  = document.getElementById('edit-project').value.trim() || task.project;
  task.priority = document.getElementById('edit-priority').value;
  task.status   = document.getElementById('edit-status').value;
  task.due      = document.getElementById('edit-due').value             || task.due;
  task.assignee = document.getElementById('edit-assignee').value.trim() || task.assignee;

  updateDashboard();
  renderKanban();
  renderTaskTable(allTasks);
  closeModal();
  showToast('Task updated successfully! ✏️', 'success');
}

function deleteTask(id) {
  const task = allTasks.find(t => t.id === id);
  if (!task) return;
  allTasks = allTasks.filter(t => t.id !== id);
  updateDashboard();
  renderKanban();
  renderTaskTable(allTasks);
  showToast(`Task deleted.`, 'info');
}

function openTaskDetail(id) {
  const task = allTasks.find(t => t.id === id);
  if (!task) return;
  document.getElementById('modal-body').innerHTML = `
    <h2>📋 ${task.title}</h2>
    <p style="color:var(--text-muted);margin-bottom:16px">Project: <strong style="color:var(--text)">${task.project}</strong></p>
    <div style="display:flex;gap:10px;margin-bottom:16px;flex-wrap:wrap">
      <span class="priority-badge priority-${task.priority}">${task.priority}</span>
      <span class="status-badge status-${task.status}">${task.status}</span>
    </div>
    <p style="margin-bottom:8px;font-size:0.9rem">📅 Due: <strong>${task.due}</strong></p>
    <p style="margin-bottom:8px;font-size:0.9rem">👤 Assignee: <strong>${task.assignee}</strong></p>
    <p style="font-size:0.9rem">🏷️ Tags: ${task.tags.map(tag => `<span style="background:var(--card2);padding:2px 8px;border-radius:8px;font-size:0.75rem;margin-right:4px">${tag}</span>`).join('') || 'None'}</p>
    <div style="display:flex;gap:10px;margin-top:20px">
      <button class="btn-primary" style="flex:1" type="button" onclick="closeModal(); editTask(${id})">✏️ Edit</button>
      <button class="btn-primary" style="background:var(--danger);flex:1" type="button" onclick="closeModal(); deleteTask(${id})">🗑️ Delete</button>
    </div>
  `;
  document.getElementById('modal-overlay').classList.add('active');
}

function renderTeam() {
  const grid = document.getElementById('team-grid');
  grid.innerHTML = teamMembers.map(m => `
    <div class="member-card">
      <div class="member-avatar">${m.avatar}</div>
      <div class="member-name">${m.name}</div>
      <div class="member-role">${m.role}</div>
      <div class="member-stats">
        <span>📋 <strong>${m.tasks}</strong> Tasks</span>
        <span>✅ <strong>${m.completed}</strong> Done</span>
      </div>
    </div>
  `).join('');
}

function drawReportsChart() {
  const canvas = document.getElementById('reportsChart');
  const ctx    = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height, pad = 52;

  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = '#1a1a2e';
  ctx.fillRect(0, 0, W, H);

  const statuses = ['todo', 'inprogress', 'review', 'done'];
  const labels   = ['To Do', 'In Progress', 'In Review', 'Done'];
  const colors   = ['#6366f1', '#f59e0b', '#06b6d4', '#10b981'];
  const counts   = statuses.map(s => allTasks.filter(t => t.status === s).length);
  const maxVal   = Math.max(...counts, 1);

  const barW  = (W - pad * 2) / statuses.length - 20;

  statuses.forEach((_, i) => {
    const x    = pad + i * ((W - pad * 2) / statuses.length) + 10;
    const barH = (counts[i] / maxVal) * (H - pad * 2);
    const y    = H - pad - barH;

    const grad = ctx.createLinearGradient(0, y, 0, H - pad);
    grad.addColorStop(0, colors[i]);
    grad.addColorStop(1, colors[i] + '44');
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, barW, barH);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '11px Segoe UI';
    ctx.fillText(labels[i], x + barW / 2 - 20, H - 10);

    ctx.fillStyle = 'white';
    ctx.font = 'bold 13px Segoe UI';
    ctx.fillText(counts[i], x + barW / 2 - 5, y - 8);
  });
}

function toggleNotifications() {
  showToast('You have 3 new notifications 🔔', 'info');
}

function subscribeDigest() {
  const email = document.getElementById('digest-email').value.trim();
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || !regex.test(email)) {
    showToast('Please enter a valid email address.', 'error');
    return;
  }
  showToast(`Weekly digest will be sent to ${email} 📧`, 'success');
  document.getElementById('digest-email').value = '';
}

function closeModal() {
  document.getElementById('modal-overlay').classList.remove('active');
}

function logout() {
  showToast('Logged out. See you soon! 👋', 'info');
}

function showToast(msg, type = 'info') {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.className   = `toast ${type} show`;

  const completionPct = allTasks.length > 0
    ? Math.round((allTasks.filter(t => t.status === 'done').length / allTasks.length) * 100)
    : 0;

  if (completionPct > 80) {
    document.getElementById('progress-bar').style.background =
      'linear-gradient(90deg, #10b981, #06b6d4)';
  }

  setTimeout(() => { toast.className = 'toast'; }, 3000);
}
