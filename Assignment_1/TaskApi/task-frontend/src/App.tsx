import React, { useEffect, useState } from "react";
import { getTasks, createTask, updateTask, deleteTask } from "./api";

interface Task {
  id: string;
  description: string;
  isCompleted: boolean;
  createdAt: string;
  dueDate?: string;
  priority: 'Low' | 'Medium' | 'High' | 'Urgent';
  category: string;
}

function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTask, setNewTask] = useState("");
  const [newTaskPriority, setNewTaskPriority] = useState<Task['priority']>("Medium");
  const [newTaskCategory, setNewTaskCategory] = useState("General");
  const [newTaskDueDate, setNewTaskDueDate] = useState("");
  const [filter, setFilter] = useState<"all" | "pending" | "completed">("all");
  const [categoryFilter, setCategoryFilter] = useState("all");

  const categories = ["General", "Work", "Personal", "Shopping", "Health"];
  const priorities = ["Low", "Medium", "High", "Urgent"];

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const res = await getTasks();
      setTasks(res.data);
    } catch (error) {
      console.error("Failed to fetch tasks:", error);
    }
  };

  const handleAdd = async () => {
    if (!newTask.trim()) return;
    
    const taskData = {
      description: newTask,
      isCompleted: false,
      priority: newTaskPriority,
      category: newTaskCategory,
      dueDate: newTaskDueDate || undefined,
    };

    try {
      await createTask(taskData);
      setNewTask("");
      setNewTaskDueDate("");
      fetchTasks();
    } catch (error) {
      console.error("Failed to create task:", error);
    }
  };

  const toggleComplete = async (task: Task) => {
    try {
      await updateTask(task.id, {
        ...task,
        isCompleted: !task.isCompleted,
      });
      fetchTasks();
    } catch (error) {
      console.error("Failed to update task:", error);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteTask(id);
      fetchTasks();
    } catch (error) {
      console.error("Failed to delete task:", error);
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "Urgent": return "danger";
      case "High": return "warning";
      case "Medium": return "primary";
      case "Low": return "secondary";
      default: return "secondary";
    }
  };

  const getPriorityBorderColor = (priority: string) => {
    switch (priority) {
      case "Urgent": return "#dc3545";
      case "High": return "#fd7e14";
      case "Medium": return "#0d6efd";
      case "Low": return "#6c757d";
      default: return "#6c757d";
    }
  };

  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case "Urgent": return "exclamation-triangle-fill";
      case "High": return "exclamation-circle-fill";
      case "Medium": return "dash-circle-fill";
      case "Low": return "circle-fill";
      default: return "circle-fill";
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "Work": return "briefcase-fill";
      case "Personal": return "person-fill";
      case "Shopping": return "cart-fill";
      case "Health": return "heart-pulse-fill";
      case "General": return "folder-fill";
      default: return "folder-fill";
    }
  };

  const getDueDateStyle = (dueDate: string) => {
    const today = new Date();
    const due = new Date(dueDate);
    const diffTime = due.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      return "bg-danger bg-opacity-10 text-danger border border-danger border-opacity-25";
    } else if (diffDays <= 3) {
      return "bg-warning bg-opacity-10 text-warning border border-warning border-opacity-25";
    } else {
      return "bg-success bg-opacity-10 text-success border border-success border-opacity-25";
    }
  };

  const filteredTasks = tasks.filter(task => {
    const statusMatch = filter === "all" || 
                       (filter === "pending" && !task.isCompleted) || 
                       (filter === "completed" && task.isCompleted);
    const categoryMatch = categoryFilter === "all" || task.category === categoryFilter;
    return statusMatch && categoryMatch;
  });

  const stats = {
    total: tasks.length,
    completed: tasks.filter(t => t.isCompleted).length,
    pending: tasks.filter(t => !t.isCompleted).length,
  };

  return (
    <div className="container mt-4" style={{ maxWidth: "800px" }}>
      {/* Header with Stats */}
      <div className="row mb-4">
        <div className="col-md-4">
          <div className="card text-center border-primary">
            <div className="card-body">
              <h5 className="card-title text-primary">Total</h5>
              <h3>{stats.total}</h3>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card text-center border-warning">
            <div className="card-body">
              <h5 className="card-title text-warning">Pending</h5>
              <h3>{stats.pending}</h3>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card text-center border-success">
            <div className="card-body">
              <h5 className="card-title text-success">Completed</h5>
              <h3>{stats.completed}</h3>
            </div>
          </div>
        </div>
      </div>

      <div className="card shadow-lg border-0 rounded-4">
        <div className="card-body p-4">
          <h2 className="text-center mb-4 fw-bold text-primary">
            🎯 Task Manager Pro
          </h2>

          {/* Add Task Form */}
          <div className="card mb-4 bg-light">
            <div className="card-body">
              <h5 className="card-title mb-3">Add New Task</h5>
              
              <div className="row mb-3">
                <div className="col-md-12">
                  <input
                    type="text"
                    className="form-control mb-3"
                    placeholder="What needs to be done?"
                    value={newTask}
                    onChange={(e) => setNewTask(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleAdd()}
                  />
                </div>
              </div>

              <div className="row mb-3">
                <div className="col-md-3">
                  <select
                    className="form-select"
                    value={newTaskPriority}
                    onChange={(e) => setNewTaskPriority(e.target.value as Task['priority'])}
                  >
                    {priorities.map(p => (
                      <option key={p} value={p}>{p} Priority</option>
                    ))}
                  </select>
                </div>
                <div className="col-md-3">
                  <select
                    className="form-select"
                    value={newTaskCategory}
                    onChange={(e) => setNewTaskCategory(e.target.value)}
                  >
                    {categories.map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div className="col-md-3">
                  <input
                    type="date"
                    className="form-control"
                    value={newTaskDueDate}
                    onChange={(e) => setNewTaskDueDate(e.target.value)}
                  />
                </div>
                <div className="col-md-3">
                  <button
                    className="btn btn-success w-100"
                    onClick={handleAdd}
                  >
                    ➕ Add Task
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Filters */}
          <div className="row mb-4">
            <div className="col-md-6">
              <div className="btn-group w-100" role="group">
                <button
                  className={`btn ${filter === "all" ? "btn-primary" : "btn-outline-primary"}`}
                  onClick={() => setFilter("all")}
                >
                  All ({stats.total})
                </button>
                <button
                  className={`btn ${filter === "pending" ? "btn-warning" : "btn-outline-warning"}`}
                  onClick={() => setFilter("pending")}
                >
                  Pending ({stats.pending})
                </button>
                <button
                  className={`btn ${filter === "completed" ? "btn-success" : "btn-outline-success"}`}
                  onClick={() => setFilter("completed")}
                >
                  Completed ({stats.completed})
                </button>
              </div>
            </div>
            <div className="col-md-6">
              <select
                className="form-select"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <option value="all">All Categories</option>
                {categories.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Task List */}
          {filteredTasks.length === 0 ? (
            <div className="text-center py-5">
              <div className="display-1">📝</div>
              <h4 className="text-muted">No tasks found</h4>
              <p className="text-muted">Add a new task to get started!</p>
            </div>
          ) : (
            <div className="row">
              {filteredTasks.map((task) => (
                <div key={task.id} className="col-12 mb-3">
                  <div className={`card border-0 shadow-sm h-100 ${task.isCompleted ? 'bg-light border-success' : 'bg-white'}`} 
                       style={{ borderLeft: `4px solid ${task.isCompleted ? '#28a745' : getPriorityBorderColor(task.priority)}` }}>
                    <div className="card-body p-4">
                      <div className="d-flex align-items-start justify-content-between">
                        {/* Left side - Checkbox and Content */}
                        <div className="d-flex align-items-start flex-grow-1">
                          <div className="form-check me-3">
                            <input
                              type="checkbox"
                              checked={task.isCompleted}
                              onChange={() => toggleComplete(task)}
                              className="form-check-input"
                              style={{ 
                                cursor: "pointer", 
                                transform: "scale(1.2)",
                                accentColor: getPriorityBorderColor(task.priority)
                              }}
                            />
                          </div>
                          
                          <div className="flex-grow-1">
                            {/* Task Description */}
                            <h6 className={`mb-3 fs-5 ${task.isCompleted ? 'text-decoration-line-through text-muted' : 'text-dark fw-medium'}`}>
                              {task.description}
                            </h6>
                            
                            {/* Priority and Category Row */}
                            <div className="d-flex align-items-center gap-3 mb-3">
                              <div className="d-flex align-items-center">
                                <span className="me-2 text-muted small">Priority:</span>
                                <span className={`badge rounded-pill px-3 py-2 bg-${getPriorityColor(task.priority)} bg-opacity-10 text-${getPriorityColor(task.priority)} border border-${getPriorityColor(task.priority)} border-opacity-25`}>
                                  <i className={`bi bi-${getPriorityIcon(task.priority)} me-1`}></i>
                                  {task.priority}
                                </span>
                              </div>
                              
                              <div className="d-flex align-items-center">
                                <span className="me-2 text-muted small">Category:</span>
                                <span className="badge rounded-pill px-3 py-2 bg-info bg-opacity-10 text-info border border-info border-opacity-25">
                                  <i className={`bi bi-${getCategoryIcon(task.category)} me-1`}></i>
                                  {task.category}
                                </span>
                              </div>
                            </div>
                            
                            {/* Created Date - Subtle */}
                            <div className="text-muted small d-flex align-items-center">
                              <i className="bi bi-clock me-1"></i>
                              Created: {new Date(task.createdAt).toLocaleDateString('en-US', { 
                                year: 'numeric', 
                                month: 'short', 
                                day: 'numeric' 
                              })}
                            </div>
                          </div>
                        </div>
                        
                        {/* Right side - Due Date and Delete Button */}
                        <div className="d-flex flex-column align-items-end gap-3 ms-3">
                          {/* Due Date - Now on the right */}
                          {task.dueDate && (
                            <div className={`d-flex align-items-center px-3 py-2 rounded-3 ${getDueDateStyle(task.dueDate)}`}>
                              <i className="bi bi-calendar-event me-2"></i>
                              <span className="small fw-medium">Due: {new Date(task.dueDate).toLocaleDateString('en-US', { 
                                weekday: 'short', 
                                year: 'numeric', 
                                month: 'short', 
                                day: 'numeric' 
                              })}</span>
                            </div>
                          )}
                          
                          {/* Delete Button - Simple symbol */}
                          <button
                            className="btn btn-link text-danger p-1"
                            onClick={() => handleDelete(task.id)}
                            style={{ fontSize: '18px', textDecoration: 'none' }}
                            title="Delete task"
                          >
                            🗑️
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;