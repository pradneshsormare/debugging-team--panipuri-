"""
TaskFlow — Task Management System — Python Flask Backend
"""

from flask import Flask, request, jsonify
from datetime import datetime, date
import random, string

app = Flask(__name__)

tasks = [
  {"id":1, "title":"Design new landing page",      "project":"Website Redesign","priority":"high",  "status":"inprogress","due":"2024-12-22","assignee_id":1,"created_at":"2024-12-10T09:00:00"},
  {"id":2, "title":"Fix login authentication bug", "project":"Backend API",     "priority":"high",  "status":"todo",      "due":"2024-12-20","assignee_id":2,"created_at":"2024-12-11T10:00:00"},
  {"id":3, "title":"Write unit tests for payment", "project":"Payment Module",  "priority":"medium","status":"review",    "due":"2024-12-25","assignee_id":3,"created_at":"2024-12-12T08:00:00"},
  {"id":4, "title":"Update API documentation",     "project":"Backend API",     "priority":"low",   "status":"todo",      "due":"2024-12-28","assignee_id":1,"created_at":"2024-12-13T11:00:00"},
  {"id":5, "title":"Deploy staging environment",   "project":"DevOps",          "priority":"high",  "status":"done",      "due":"2024-12-18","assignee_id":2,"created_at":"2024-12-09T07:00:00"},
]

users = [
  {"id":1,"name":"Alex Johnson","email":"alex@taskflow.io","password":"alex123","role":"admin" },
  {"id":2,"name":"Sam Williams","email":"sam@taskflow.io", "password":"sam456", "role":"member"},
  {"id":3,"name":"Priya Sharma","email":"priya@taskflow.io","password":"priya789","role":"member"},
]

comments  = []
sessions  = {}
task_counter = [len(tasks) + 1]

def gen_id():
    return ''.join(random.choices(string.ascii_lowercase + string.digits, k=10))

def now():
    return datetime.now().isoformat()

@app.route("/api/tasks", methods=["GET"])
def get_tasks():
    status      = request.args.get("status")
    priority    = request.args.get("priority")
    assignee_id = request.args.get("assigneeId")
    search      = request.args.get("search", "")

    result = tasks[:]
    if status:      result = [t for t in result if t["status"]   == status]
    if priority:    result = [t for t in result if t["priority"] == priority]
    if assignee_id: result = [t for t in result if t["assignee_id"] == int(assignee_id)]
    if search:      result = [t for t in result if search.lower() in t["title"].lower() or search.lower() in t["project"].lower()]

    return jsonify({"success": True, "data": result, "count": len(result)})


@app.route("/api/tasks/<int:task_id>", methods=["GET"])
def get_task(task_id):
    task = next((t for t in tasks if t["id"] == task_id), None)
    if not task:
        return jsonify({"success": False, "message": "Task not found"}), 404
    return jsonify({"success": True, "data": task})


@app.route("/api/tasks", methods=["POST"])
def create_task():
    data       = request.get_json()
    title      = data.get("title")
    due        = data.get("due")
    project    = data.get("project", "General")
    priority   = data.get("priority", "medium")
    status     = data.get("status",   "todo")
    # assignee_id= data.get("assigneeId")
    assignee_id = int(data.get("assigneeId")) if data.get("assigneeId") else None

    if not title or not due:
        return jsonify({"success": False, "message": "title and due date are required"}), 400

    if datetime.strptime(due, "%Y-%m-%d").date() < date.today():
        return jsonify({"success": False, "message": "Due date cannot be in the past"}), 400

    new_task = {
        "id":          task_counter[0],
        "title":       title,
        "project":     project,
        "priority":    priority,
        "status":      status,
        "due":         due,
        "assignee_id": assignee_id,
        "created_at":  now(),
    }
    task_counter[0] += 1
    tasks.append(new_task)
    return jsonify({"success": True, "data": new_task}), 201


@app.route("/api/tasks/<int:task_id>", methods=["PUT"])
def update_task(task_id):
    task = next((t for t in tasks if t["id"] == task_id), None)
    if not task:
        return jsonify({"success": False, "message": "Task not found"}), 404

    data = request.get_json()
    for field in ["title", "project", "priority", "status", "due", "assignee_id"]:
        if field in data:
            task[field] = data[field]

    task["updated_at"] = now()
    return jsonify({"success": True, "data": task})


@app.route("/api/tasks/<int:task_id>", methods=["DELETE"])
def delete_task(task_id):
    task = next((t for t in tasks if t["id"] == task_id), None)
    if not task:
        return jsonify({"success": False, "message": "Task not found"}), 404
    tasks.remove(task)
    return jsonify({"success": True, "message": "Task deleted"})


@app.route("/api/tasks/<int:task_id>/status", methods=["PATCH"])
def update_status(task_id):
    task = next((t for t in tasks if t["id"] == task_id), None)
    if not task:
        return jsonify({"success": False, "message": "Task not found"}), 404

    data   = request.get_json()
    status = data.get("status")
    valid  = ["todo", "inprogress", "review", "done"]
    if status not in valid:
        return jsonify({"success": False, "message": "Invalid status"}), 400

    task["status"] = status
    return jsonify({"success": True, "data": task})


@app.route("/api/register", methods=["POST"])
def register():
    data     = request.get_json()
    name     = data.get("name")
    email    = data.get("email")
    password = data.get("password")

    if not name or not email or not password:
        return jsonify({"success": False, "message": "All fields required"}), 400
    if any(u["email"] == email for u in users):
        return jsonify({"success": False, "message": "Email already registered"}), 409

    new_user = {"id": len(users)+1, "name": name, "email": email, "password": password, "role": "member"}
    users.append(new_user)
    safe = {k:v for k,v in new_user.items() if k != "password"}
    return jsonify({"success": True, "data": safe}), 201


@app.route("/api/login", methods=["POST"])
def login():
    data     = request.get_json()
    email    = data.get("email")
    password = data.get("password")

    if not email or not password:
        return jsonify({"success": False, "message": "email and password required"}), 400

    user = next((u for u in users if u["email"] == email and u["password"] == password), None)
    if not user:
        return jsonify({"success": False, "message": "Invalid credentials"}), 401

    token = gen_id()
    sessions[token] = {"user_id": user["id"], "name": user["name"]}
    safe = {k:v for k,v in user.items() if k != "password"}
    return jsonify({"success": True, "token": token, "user": safe})


@app.route("/api/users", methods=["GET"])
def get_users():
    safe = [{k:v for k,v in u.items() if k != "password"} for u in users]
    return jsonify({"success": True, "data": safe})


@app.route("/api/users/<int:user_id>", methods=["GET"])
def get_user(user_id):
    user = next((u for u in users if u["id"] == user_id), None)
    if not user:
        return jsonify({"success": False, "message": "User not found"}), 404
    safe = {k:v for k,v in user.items() if k != "password"}
    return jsonify({"success": True, "data": safe})


@app.route("/api/tasks/<int:task_id>/comments", methods=["GET"])
def get_comments(task_id):
    result = [c for c in comments if c["task_id"] == task_id]
    return jsonify({"success": True, "data": result})


@app.route("/api/tasks/<int:task_id>/comments", methods=["POST"])
def add_comment(task_id):
    data    = request.get_json()
    text    = data.get("text")
    user_id = data.get("userId")
    if not text:
        return jsonify({"success": False, "message": "Comment text required"}), 400
    comment = {"id": gen_id(), "task_id": task_id, "user_id": user_id, "text": text, "created_at": now()}
    comments.append(comment)
    return jsonify({"success": True, "data": comment}), 201


@app.route("/api/stats", methods=["GET"])
def get_stats():
    total   = len(tasks)
    done    = len([t for t in tasks if t["status"] == "done"])
    today   = date.today().isoformat()
    overdue = len([t for t in tasks if datetime.strptime(t["due"], "%Y-%m-%d").date() < date.today() and t["status"] != "done"])
    completion_pct = round((done / float(total)) * 100, 2) if total > 0 else 0

    return jsonify({
        "success":        True,
        "total":          total,
        "todo":           len([t for t in tasks if t["status"] == "todo"]),
        "in_progress":    len([t for t in tasks if t["status"] == "inprogress"]),
        "review":         len([t for t in tasks if t["status"] == "review"]),
        "done":           done,
        "overdue":        overdue,
        "completion_pct": completion_pct,
    })


@app.route("/api/tasks/user/<int:user_id>", methods=["GET"])
def get_user_tasks(user_id):
    result = [t for t in tasks if t["assignee_id"] == user_id]
    return jsonify({"success": True, "data": result})


if __name__ == "__main__":
    app.run(debug=True, port=5000)
