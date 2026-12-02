import { useEffect, useMemo, useState } from "react";
import {
  LayoutGrid, Folder, CheckSquare, Plus, Search,
  RefreshCw, LogOut, Clock, CheckCircle2, ListTodo,
  ArrowRight, Layers, Check, X, AlertCircle,
  Pencil, Trash2, CalendarDays, User,
  Activity, UserRound
} from "lucide-react";
import api from "./services/api";

const getItems = (data) =>
  Array.isArray(data) ? data : data?.results || [];

const getError = (error) => {
  const data = error.response?.data;

  if (!data) return "Unable to connect to the server.";
  if (data.detail) return data.detail;
  if (data.error) return data.error;

  return Object.entries(data)
    .map(([key, value]) => {
      const message = Array.isArray(value)
        ? value.join(" ")
        : String(value);
      return `${key}: ${message}`;
    })
    .join(" ") || "Something went wrong.";
};

const initialTaskForm = {
  title: "",
  description: "",
  project: "",
  assignee: "",
  priority: "MEDIUM",
  status: "TODO",
  due_date: ""
};

function App() {
  const [token, setToken] = useState(
    localStorage.getItem("access_token")
  );

  const [username, setUsername] = useState(
    localStorage.getItem("username") || ""
  );

  const [page, setPage] = useState("dashboard");
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [authMode, setAuthMode] = useState("login");
  const [authData, setAuthData] = useState({
    username: "",
    email: "",
    password: ""
  });

  const [modal, setModal] = useState("");
  const [projectName, setProjectName] = useState("");
  const [projectDescription, setProjectDescription] = useState("");

  const [taskForm, setTaskForm] = useState(initialTaskForm);
  const [editingTask, setEditingTask] = useState(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [priorityFilter, setPriorityFilter] = useState("ALL");

  // Activity timeline state
  const [selectedProject, setSelectedProject] = useState(null);
  const [activities, setActivities] = useState([]);
  const [activityLoading, setActivityLoading] = useState(false);
  const [activityError, setActivityError] = useState("");

  // Project member management state
  const [memberInputs, setMemberInputs] = useState({});
  const [memberLoading, setMemberLoading] = useState(null);
  const [memberMessages, setMemberMessages] = useState({});

  // Load projects and tasks
  const loadWorkspace = async () => {
    setLoading(true);
    setError("");

    try {
      const [projectResponse, taskResponse] = await Promise.all([
        api.get("/projects/"),
        api.get("/tasks/")
      ]);

      setProjects(getItems(projectResponse.data));
      setTasks(getItems(taskResponse.data));
    } catch (err) {
      setError(getError(err));
    } finally {
      setLoading(false);
    }
  };

  // Load project activity timeline
  const loadActivities = async (project) => {
    setSelectedProject(project.id);
    setActivityLoading(true);
    setActivityError("");
    setActivities([]);

    try {
      const response = await api.get(
        `/projects/${project.id}/activities/`
      );

      setActivities(getItems(response.data));
    } catch (err) {
      setActivityError(getError(err));
    } finally {
      setActivityLoading(false);
    }
  };

  // Close activity timeline
  const closeActivities = () => {
    setSelectedProject(null);
    setActivities([]);
    setActivityError("");
  };

  // Refresh projects after member changes
  const refreshProjects = async () => {
    const response = await api.get("/projects/");
    setProjects(getItems(response.data));
  };

  // Add project member
  const addProjectMember = async (projectId) => {
    const memberUsername = (memberInputs[projectId] || "").trim();

    if (!memberUsername) {
      setMemberMessages(prev => ({
        ...prev,
        [projectId]: "Enter a username."
      }));
      return;
    }

    setMemberLoading(projectId);
    setMemberMessages(prev => ({
      ...prev,
      [projectId]: ""
    }));

    try {
      await api.post(`/projects/${projectId}/members/`, {
        username: memberUsername
      });

      await refreshProjects();

      setMemberInputs(prev => ({
        ...prev,
        [projectId]: ""
      }));

      setMemberMessages(prev => ({
        ...prev,
        [projectId]: `${memberUsername} added successfully.`
      }));
    } catch (err) {
      setMemberMessages(prev => ({
        ...prev,
        [projectId]: getError(err)
      }));
    } finally {
      setMemberLoading(null);
    }
  };

  // Remove project member
  const removeProjectMember = async (projectId, userId) => {
    setMemberLoading(projectId);
    setMemberMessages(prev => ({
      ...prev,
      [projectId]: ""
    }));

    try {
      await api.delete(`/projects/${projectId}/members/${userId}/`);

      await refreshProjects();

      setMemberMessages(prev => ({
        ...prev,
        [projectId]: "Member removed successfully."
      }));
    } catch (err) {
      setMemberMessages(prev => ({
        ...prev,
        [projectId]: getError(err)
      }));
    } finally {
      setMemberLoading(null);
    }
  };

  useEffect(() => {
    if (token) {
      loadWorkspace();
    }
  }, [token]);

  // Authentication
  const handleAuth = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);

    try {
      if (authMode === "register") {
        await api.post("/auth/register/", authData);
      }

      const response = await api.post("/auth/login/", {
        username: authData.username,
        password: authData.password
      });

      localStorage.setItem("access_token", response.data.access);
      localStorage.setItem("refresh_token", response.data.refresh);
      localStorage.setItem("username", authData.username);

      setUsername(authData.username);
      setToken(response.data.access);
    } catch (err) {
      setError(getError(err));
    } finally {
      setSaving(false);
    }
  };

  // Logout
  const handleLogout = async () => {
    try {
      const refresh = localStorage.getItem("refresh_token");

      if (refresh) {
        await api.post("/auth/logout/", { refresh });
      }
    } catch {
      // Clear local session even if server logout fails.
    }

    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("username");

    setToken(null);
    setUsername("");
    setProjects([]);
    setTasks([]);
    setPage("dashboard");
    closeActivities();
  };

  // Create project
  const createProject = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      await api.post("/projects/", {
        name: projectName,
        description: projectDescription
      });

      setProjectName("");
      setProjectDescription("");
      setModal("");

      await loadWorkspace();
      setPage("projects");
    } catch (err) {
      setError(getError(err));
    } finally {
      setSaving(false);
    }
  };

  // Open task creation form
  const openCreateTask = () => {
    setEditingTask(null);
    setTaskForm({
      ...initialTaskForm,
      project: projects[0]?.id?.toString() || ""
    });
    setError("");
    setModal("task");
  };

  // Open task editing form
  const openEditTask = (task) => {
    setEditingTask(task);

    setTaskForm({
      title: task.title || "",
      description: task.description || "",
      project: String(task.project || ""),
      assignee: task.assignee ? String(task.assignee) : "",
      priority: task.priority || "MEDIUM",
      status: task.status || "TODO",
      due_date: task.due_date || ""
    });

    setError("");
    setModal("task");
  };

  // Create or update task
  const saveTask = async (e) => {
    e.preventDefault();

    if (!taskForm.project) {
      setError("Please select a project.");
      return;
    }

    setSaving(true);
    setError("");

    const payload = {
      title: taskForm.title.trim(),
      description: taskForm.description.trim(),
      project: Number(taskForm.project),
      assignee: taskForm.assignee
        ? Number(taskForm.assignee)
        : null,
      priority: taskForm.priority,
      status: taskForm.status,
      due_date: taskForm.due_date || null
    };

    try {
      if (editingTask) {
        await api.patch(`/tasks/${editingTask.id}/`, payload);
      } else {
        await api.post("/tasks/", payload);
      }

      setModal("");
      setEditingTask(null);
      setTaskForm(initialTaskForm);

      await loadWorkspace();

      if (selectedProject === payload.project) {
        const project = projects.find(
          item => item.id === payload.project
        );
        if (project) {
          await loadActivities(project);
        }
      }

      setPage("tasks");
    } catch (err) {
      setError(getError(err));
    } finally {
      setSaving(false);
    }
  };

  // Delete task
  const deleteTask = async (task) => {
    const confirmed = window.confirm(
      `Delete "${task.title}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    setError("");

    try {
      await api.delete(`/tasks/${task.id}/`);
      await loadWorkspace();
    } catch (err) {
      setError(getError(err));
    }
  };

  // Task filtering
  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const matchesSearch =
        `${task.title} ${task.description || ""}`
          .toLowerCase()
          .includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "ALL" || task.status === statusFilter;

      const matchesPriority =
        priorityFilter === "ALL" || task.priority === priorityFilter;

      return matchesSearch && matchesStatus && matchesPriority;
    });
  }, [tasks, search, statusFilter, priorityFilter]);

  // Dashboard statistics
  const totalTasks = tasks.length;

  const inProgress = tasks.filter(
    task => task.status === "IN_PROGRESS"
  ).length;

  const completed = tasks.filter(
    task => task.status === "COMPLETED"
  ).length;

  const todo = tasks.filter(
    task => task.status === "TODO"
  ).length;

  const firstName = username || "there";

  const statusLabel = (status) => ({
    TODO: "To do",
    IN_PROGRESS: "In progress",
    COMPLETED: "Completed"
  }[status] || status);

  const statusStyle = (status) => ({
    TODO: "bg-slate-100 text-slate-600",
    IN_PROGRESS: "bg-amber-100 text-amber-700",
    COMPLETED: "bg-emerald-100 text-emerald-700"
  }[status] || "bg-slate-100 text-slate-600");

  const priorityStyle = (priority) => ({
    LOW: "text-slate-500",
    MEDIUM: "text-amber-600",
    HIGH: "text-rose-600"
  }[priority] || "text-slate-500");

  const getProjectName = (projectId) => {
    return projects.find(
      project => String(project.id) === String(projectId)
    )?.name || "Project";
  };

  const cardClass =
    "rounded-2xl p-5 border shadow-[0_6px_24px_rgba(15,23,42,0.04)] transition-transform duration-200 hover:-translate-y-0.5";

  // Login and registration screen
  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center p-5">
        <div className="w-full max-w-md rounded-3xl bg-white/80 backdrop-blur-xl border border-white shadow-xl p-8">

          <div className="flex items-center gap-3 mb-8">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-indigo-500 to-sky-400 flex items-center justify-center text-white">
              <Layers size={23} />
            </div>
            <span className="text-2xl font-bold tracking-tight">
              taskflow
            </span>
          </div>

          <h1 className="text-2xl font-bold mb-2">
            {authMode === "login"
              ? "Welcome back"
              : "Create your account"}
          </h1>

          <p className="text-sm text-slate-500 mb-7">
            {authMode === "login"
              ? "Sign in to continue to your workspace."
              : "Get started with your TaskFlow workspace."}
          </p>

          <form onSubmit={handleAuth} className="space-y-4">
            <div>
              <label className="text-sm font-medium text-slate-700">
                Username
              </label>
              <input
                required
                value={authData.username}
                onChange={e =>
                  setAuthData({ ...authData, username: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white/80 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500/30"
                placeholder="Enter your username"
              />
            </div>

            {authMode === "register" && (
              <div>
                <label className="text-sm font-medium text-slate-700">
                  Email
                </label>
                <input
                  required
                  type="email"
                  value={authData.email}
                  onChange={e =>
                    setAuthData({ ...authData, email: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white/80 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500/30"
                  placeholder="you@example.com"
                />
              </div>
            )}

            <div>
              <label className="text-sm font-medium text-slate-700">
                Password
              </label>
              <input
                required
                type="password"
                value={authData.password}
                onChange={e =>
                  setAuthData({ ...authData, password: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white/80 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500/30"
                placeholder="Enter your password"
              />
            </div>

            {error && (
              <p className="text-sm text-red-600 flex items-center gap-2">
                <AlertCircle size={16} /> {error}
              </p>
            )}

            <button
              disabled={saving}
              className="w-full rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white py-3 text-sm font-semibold shadow-lg shadow-indigo-600/20 disabled:opacity-60"
            >
              {saving
                ? "Please wait..."
                : authMode === "login"
                  ? "Login"
                  : "Register"}
            </button>
          </form>

          <p className="text-center text-sm text-slate-500 mt-6">
            {authMode === "login"
              ? "Don't have an account?"
              : "Already have an account?"}

            <button
              onClick={() => {
                setAuthMode(
                  authMode === "login" ? "register" : "login"
                );
                setError("");
              }}
              className="ml-1 font-semibold text-indigo-600 hover:text-indigo-800"
            >
              {authMode === "login" ? "Register" : "Login"}
            </button>
          </p>
        </div>
      </div>
    );
  }

  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutGrid },
    { id: "projects", label: "Projects", icon: Folder },
    { id: "tasks", label: "My Tasks", icon: CheckSquare }
  ];

  const pageTitle =
    navItems.find(item => item.id === page)?.label || "Dashboard";

  return (
    <div className="min-h-screen flex flex-col md:flex-row gap-5 p-3 md:p-4 text-slate-900">

      {/* Sidebar */}
      <aside className="w-full md:w-64 md:min-h-[calc(100vh-2rem)] shrink-0 rounded-3xl bg-white/75 backdrop-blur-xl border border-white/90 shadow-[0_8px_32px_rgba(15,23,42,0.06)] flex flex-col justify-between p-4">

        <div>
          <div className="flex items-center gap-3 px-2 py-2 mb-6">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-500 to-sky-400 flex items-center justify-center text-white shadow-md shadow-indigo-500/20">
              <Layers size={20} />
            </div>
            <span className="text-xl font-bold tracking-tight">
              taskflow
            </span>
          </div>

          <p className="px-3 mb-2 text-[10px] font-bold tracking-[0.15em] text-slate-400">
            WORKSPACE
          </p>

          <nav className="space-y-1.5">
            {navItems.map(item => {
              const Icon = item.icon;
              const active = page === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setPage(item.id);
                    setError("");
                  }}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm transition ${
                    active
                      ? "bg-white text-slate-900 font-semibold shadow-[0_4px_16px_rgba(79,70,229,0.12)] border border-indigo-100/80"
                      : "text-slate-600 hover:text-slate-900 hover:bg-white/60"
                  }`}
                >
                  <Icon
                    size={17}
                    className={active ? "text-indigo-600" : "text-slate-500"}
                  />
                  {item.label}
                </button>
              );
            })}

            <div className="pt-3 mt-3 border-t border-slate-200/70">
              <button
                onClick={() => {
                  setModal("project");
                  setError("");
                }}
                className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-slate-700 hover:text-indigo-600 hover:bg-white/60 text-sm transition"
              >
                <Plus size={17} /> Create Project
              </button>

              <button
                onClick={openCreateTask}
                disabled={!projects.length}
                className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-slate-700 hover:text-indigo-600 hover:bg-white/60 text-sm transition disabled:opacity-40"
              >
                <CheckSquare size={17} /> Create Task
              </button>
            </div>
          </nav>
        </div>

        <div className="flex items-center justify-between p-2.5 rounded-2xl bg-white/60 border border-white/80 shadow-sm mt-5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 shrink-0 rounded-full bg-slate-800 text-white flex items-center justify-center text-sm font-semibold">
              {username.charAt(0).toUpperCase()}
            </div>

            <div className="min-w-0">
              <p className="text-xs font-bold truncate">
                {username.toUpperCase()}
              </p>
              <p className="text-[11px] text-slate-500">
                Workspace member
              </p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            title="Log out"
            className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-white/80"
          >
            <LogOut size={16} />
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 min-w-0 max-w-[1400px] mx-auto py-1 md:pr-2">

        {/* Header */}
        <header className="flex flex-wrap items-start justify-between gap-4 mb-7">
          <div>
            <p className="text-[11px] font-semibold tracking-wider uppercase text-slate-400">
              WORKSPACE / {page.toUpperCase()}
            </p>
            <h1 className="text-2xl font-bold tracking-tight mt-0.5">
              {pageTitle}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative hidden sm:block">
              <Search
                size={16}
                className="text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
              />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search tasks"
                className="pl-9 pr-4 py-2.5 w-48 rounded-full bg-white/75 border border-white/90 text-sm outline-none focus:ring-2 focus:ring-indigo-500/20 shadow-sm"
              />
            </div>

            <button
              onClick={loadWorkspace}
              title="Refresh workspace"
              className="p-2.5 rounded-full bg-white/75 border border-white/90 text-slate-600 hover:text-indigo-600 shadow-sm"
            >
              <RefreshCw
                size={16}
                className={loading ? "animate-spin" : ""}
              />
            </button>

            <div className="w-9 h-9 rounded-full bg-emerald-800 text-white font-semibold text-sm flex items-center justify-center shadow-sm">
              {username.charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        {/* Error message */}
        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 flex items-center justify-between gap-3">
            <span className="flex items-center gap-2">
              <AlertCircle size={16} /> {error}
            </span>
            <button onClick={() => setError("")}>
              <X size={16} />
            </button>
          </div>
        )}

        {loading && (
          <p className="text-sm text-slate-500 mb-4">
            Loading workspace data...
          </p>
        )}

        {/* Dashboard */}
        {page === "dashboard" && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div>
                <h2 className="text-2xl font-bold tracking-tight">
                  Good to see you, {firstName.toUpperCase()}.
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  Here's what's happening with your work today.
                </p>
              </div>

              <button
                onClick={() => setModal("project")}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium shadow-md shadow-indigo-600/20"
              >
                <Plus size={16} /> New project
              </button>
            </div>

            {/* Statistics */}
            <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-5">
              <div className={`${cardClass} bg-gradient-to-br from-white/90 via-indigo-50/60 to-violet-100/50 border-indigo-200/70`}>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700">
                    Total projects
                  </span>
                  <Folder size={17} className="text-indigo-500" />
                </div>
                <p className="text-3xl font-bold tabular-nums mt-3">
                  {projects.length}
                </p>
                <p className="text-xs text-slate-500 mt-2">
                  Across your workspace
                </p>
              </div>

              <div className={`${cardClass} bg-gradient-to-br from-white/90 via-purple-50/60 to-fuchsia-100/40 border-purple-200/70`}>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700">
                    Total tasks
                  </span>
                  <ListTodo size={17} className="text-purple-600" />
                </div>
                <p className="text-3xl font-bold tabular-nums mt-3">
                  {totalTasks}
                </p>
                <p className="text-xs text-slate-500 mt-2">
                  Across your workspace
                </p>
              </div>

              <div className={`${cardClass} bg-gradient-to-br from-white/90 via-amber-50/70 to-indigo-50/40 border-amber-200/80`}>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700">
                    In progress
                  </span>
                  <Clock size={17} className="text-amber-500" />
                </div>
                <p className="text-3xl font-bold tabular-nums mt-3">
                  {inProgress}
                </p>
                <p className="text-xs text-slate-500 mt-2">
                  Tasks being worked on
                </p>
              </div>

              <div className={`${cardClass} bg-gradient-to-br from-white/90 via-emerald-50/60 to-indigo-50/40 border-emerald-200/80`}>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700">
                    Completed
                  </span>
                  <CheckCircle2 size={17} className="text-emerald-600" />
                </div>
                <p className="text-3xl font-bold tabular-nums mt-3">
                  {completed}
                </p>
                <p className="text-xs text-slate-500 mt-2">
                  Tasks completed
                </p>
              </div>
            </section>

            {/* Task overview */}
            <section className="rounded-2xl p-5 bg-white/80 backdrop-blur-md border border-white/95 shadow-sm mb-5">
              <div className="flex items-start justify-between mb-5">
                <div>
                  <h3 className="text-sm font-bold">Task overview</h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Current progress across your tasks
                  </p>
                </div>
                <ListTodo size={17} className="text-slate-400" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                  { label: "To do", count: todo, color: "bg-indigo-500" },
                  { label: "In progress", count: inProgress, color: "bg-amber-500" },
                  { label: "Completed", count: completed, color: "bg-emerald-500" }
                ].map(item => (
                  <div key={item.label}>
                    <div className="flex items-center gap-3">
                      <span className="text-lg font-bold tabular-nums">
                        {item.count}
                      </span>
                      <div className="h-1.5 flex-1 rounded-full bg-slate-200 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${item.color}`}
                          style={{
                            width: `${totalTasks ? item.count / totalTasks * 100 : 0}%`
                          }}
                        />
                      </div>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      {item.label}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* Projects and recent tasks */}
            <section className="grid grid-cols-1 xl:grid-cols-2 gap-5">
              <div>
                <div className="flex items-center justify-between mb-3 px-1">
                  <h3 className="text-sm font-bold">Your projects</h3>
                  <button
                    onClick={() => setPage("projects")}
                    className="text-xs font-medium text-slate-600 hover:text-indigo-600 flex items-center gap-1"
                  >
                    View all <ArrowRight size={14} />
                  </button>
                </div>

                <div className="rounded-2xl p-5 bg-white/70 backdrop-blur-md border border-white/90 shadow-sm min-h-52">
                  {projects.length ? (
                    <div className="space-y-3">
                      {projects.slice(0, 4).map(project => (
                        <div
                          key={project.id}
                          className="flex items-center gap-3 p-3 rounded-xl bg-white/70 border border-slate-100"
                        >
                          <div className="w-10 h-10 rounded-xl bg-indigo-100 flex items-center justify-center">
                            <Folder size={19} className="text-indigo-600" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold truncate">
                              {project.name}
                            </p>
                            <p className="text-xs text-slate-500 truncate">
                              {project.description || "No description"}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="min-h-44 flex flex-col items-center justify-center text-center">
                      <Folder size={30} className="text-indigo-400 mb-3" />
                      <p className="text-sm font-bold">No projects yet</p>
                      <p className="text-xs text-slate-500 mt-1 mb-4">
                        Create a project to get started.
                      </p>
                      <button
                        onClick={() => setModal("project")}
                        className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
                      >
                        Create project
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-3 px-1">
                  <h3 className="text-sm font-bold">Recent tasks</h3>
                  <button
                    onClick={() => setPage("tasks")}
                    className="text-xs font-medium text-slate-600 hover:text-indigo-600 flex items-center gap-1"
                  >
                    View all <ArrowRight size={14} />
                  </button>
                </div>

                <div className="rounded-2xl p-5 bg-white/75 backdrop-blur-md border border-white/90 shadow-sm min-h-52">
                  {tasks.length ? (
                    <div className="space-y-3">
                      {tasks.slice(0, 4).map(task => (
                        <div
                          key={task.id}
                          className="flex items-center justify-between gap-3 p-3 rounded-xl bg-white/70 border border-slate-100"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-semibold truncate">
                              {task.title}
                            </p>
                            <p className="text-xs text-slate-500">
                              {getProjectName(task.project)}
                            </p>
                          </div>
                          <span className={`shrink-0 text-[11px] font-medium px-2.5 py-1 rounded-full ${statusStyle(task.status)}`}>
                            {statusLabel(task.status)}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="min-h-44 flex flex-col items-center justify-center text-center">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-b from-indigo-100 to-slate-200 border border-white flex items-center justify-center mb-3">
                        <Check size={21} className="text-indigo-600" />
                      </div>
                      <p className="text-sm font-bold">No tasks yet</p>
                      <p className="text-xs text-slate-500 mt-1 max-w-xs">
                        Tasks will appear here when they're added to your projects.
                      </p>
                      {projects.length > 0 && (
                        <button
                          onClick={openCreateTask}
                          className="mt-3 text-xs font-semibold text-indigo-600"
                        >
                          Create your first task
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </section>
          </>
        )}

        {/* Projects page */}
        {page === "projects" && (
          <>
            <div className="flex items-center justify-between gap-3 mb-5">
              <div>
                <h2 className="text-xl font-bold">Your projects</h2>
                <p className="text-sm text-slate-500 mt-1">
                  {projects.length} projects in your workspace
                </p>
              </div>

              <button
                onClick={() => setModal("project")}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium"
              >
                <Plus size={16} /> Create project
              </button>
            </div>

            {projects.length ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {projects.map(project => (
                  <div
                    key={project.id}
                    className="rounded-2xl p-5 bg-white/75 backdrop-blur-md border border-white shadow-sm hover:-translate-y-0.5 transition-transform"
                  >
                    <div className="w-11 h-11 rounded-xl bg-indigo-100 flex items-center justify-center mb-4">
                      <Folder size={21} className="text-indigo-600" />
                    </div>

                    <h3 className="font-bold">{project.name}</h3>

                    <p className="text-sm text-slate-500 mt-2 min-h-10">
                      {project.description || "No description provided."}
                    </p>

                    <div className="border-t border-slate-100 mt-4 pt-3 text-xs text-slate-500">
                      Owner: {project.owner || username}
                    </div>

                    {/* Project members */}
                    <div className="mt-4">
                      <h4 className="text-xs font-bold text-slate-700 flex items-center gap-2 mb-2">
                        <UserRound size={14} />
                        Project Members ({project.members?.length || 0})
                      </h4>

                      {project.members?.length > 0 ? (
                        <div className="space-y-2">
                          {project.members.map(member => (
                            <div
                              key={member.id}
                              className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2"
                            >
                              <span className="text-xs text-slate-700">
                                {member.username}
                              </span>

                              {project.owner?.trim().toLowerCase() === username?.trim().toLowerCase() && (
                                <button
                                  onClick={() =>
                                    removeProjectMember(project.id, member.id)
                                  }
                                  disabled={memberLoading === project.id}
                                  className="text-xs text-red-600 hover:text-red-800 disabled:opacity-50"
                                >
                                  Remove
                                </button>
                              )}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-xs text-slate-400">
                          No members added yet.
                        </p>
                      )}

                      {project.owner?.trim().toLowerCase() === username?.trim().toLowerCase() && (
                        <div className="mt-3">
                          <div className="flex gap-2">
                            <input
                              type="text"
                              placeholder="Enter username"
                              value={memberInputs[project.id] || ""}
                              onChange={e =>
                                setMemberInputs(prev => ({
                                  ...prev,
                                  [project.id]: e.target.value
                                }))
                              }
                              className="min-w-0 flex-1 rounded-lg border border-slate-200 px-3 py-2 text-xs outline-none focus:border-indigo-500"
                            />

                            <button
                              onClick={() => addProjectMember(project.id)}
                              disabled={memberLoading === project.id}
                              className="rounded-lg bg-indigo-600 px-3 py-2 text-xs font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
                            >
                              {memberLoading === project.id ? "..." : "Add"}
                            </button>
                          </div>

                          {memberMessages[project.id] && (
                            <p className={`mt-2 text-xs ${
                              memberMessages[project.id].includes("successfully")
                                ? "text-green-600"
                                : "text-red-600"
                            }`}>
                              {memberMessages[project.id]}
                            </p>
                          )}
                        </div>
                      )}
                    </div>

                    <button
                      onClick={() => {
                        setTaskForm({
                          ...initialTaskForm,
                          project: String(project.id)
                        });
                        setEditingTask(null);
                        setModal("task");
                      }}
                      className="mt-4 flex items-center gap-2 text-xs font-semibold text-indigo-600 hover:text-indigo-800"
                    >
                      <Plus size={14} /> Add task to project
                    </button>

                    {/* Activity timeline button */}
                    <button
                      onClick={() => {
                        if (selectedProject === project.id) {
                          closeActivities();
                        } else {
                          loadActivities(project);
                        }
                      }}
                      className="mt-3 flex items-center gap-2 text-xs font-semibold text-emerald-700 hover:text-emerald-900"
                    >
                      <Activity size={14} />
                      {selectedProject === project.id
                        ? "Hide activity"
                        : "View activity"}
                    </button>

                    {/* Activity timeline */}
                    {selectedProject === project.id && (
                      <div className="mt-4 border-t border-slate-200 pt-4">
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="text-sm font-bold flex items-center gap-2">
                            <Clock size={15} />
                            Project activity
                          </h4>

                          <button
                            onClick={() => loadActivities(project)}
                            disabled={activityLoading}
                            className="text-xs font-medium text-indigo-600 hover:text-indigo-800 disabled:opacity-50"
                          >
                            Refresh
                          </button>
                        </div>

                        {activityLoading && (
                          <p className="text-xs text-slate-500">
                            Loading activities...
                          </p>
                        )}

                        {activityError && (
                          <p className="text-xs text-red-600">
                            {activityError}
                          </p>
                        )}

                        {!activityLoading &&
                          !activityError &&
                          activities.length === 0 && (
                            <p className="text-xs text-slate-500">
                              No activity recorded yet.
                            </p>
                          )}

                        <div className="space-y-3">
                          {activities.map(activity => (
                            <div key={activity.id} className="flex gap-2">
                              <div className="mt-0.5">
                                <UserRound
                                  size={15}
                                  className="text-indigo-500"
                                />
                              </div>

                              <div className="min-w-0">
                                <p className="text-xs font-medium text-slate-700">
                                  {activity.user_name || "Unknown user"}
                                </p>

                                <p className="text-xs text-slate-600 mt-0.5">
                                  {activity.description}
                                </p>

                                <p className="text-[10px] text-slate-400 mt-1">
                                  {activity.created_at
                                    ? new Date(activity.created_at).toLocaleString()
                                    : ""}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl p-12 bg-white/70 border border-white text-center">
                <Folder size={34} className="mx-auto text-indigo-400 mb-3" />
                <h3 className="font-bold">No projects found</h3>
                <p className="text-sm text-slate-500 mt-1 mb-4">
                  Create your first project to get started.
                </p>
                <button
                  onClick={() => setModal("project")}
                  className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm"
                >
                  Create project
                </button>
              </div>
            )}
          </>
        )}

        {/* Tasks page */}
        {page === "tasks" && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <div>
                <h2 className="text-xl font-bold">My tasks</h2>
                <p className="text-sm text-slate-500 mt-1">
                  {filteredTasks.length} tasks found
                </p>
              </div>

              <button
                onClick={openCreateTask}
                disabled={!projects.length}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium disabled:opacity-40"
              >
                <Plus size={16} /> Create task
              </button>
            </div>

            <div className="flex flex-wrap gap-3 mb-5">
              <select
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
                className="rounded-xl bg-white/80 border border-white px-3 py-2.5 text-sm outline-none"
              >
                <option value="ALL">All statuses</option>
                <option value="TODO">To do</option>
                <option value="IN_PROGRESS">In progress</option>
                <option value="COMPLETED">Completed</option>
              </select>

              <select
                value={priorityFilter}
                onChange={e => setPriorityFilter(e.target.value)}
                className="rounded-xl bg-white/80 border border-white px-3 py-2.5 text-sm outline-none"
              >
                <option value="ALL">All priorities</option>
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
              </select>
            </div>

            <div className="rounded-2xl bg-white/75 backdrop-blur-md border border-white shadow-sm overflow-hidden">
              {filteredTasks.length ? (
                <div className="divide-y divide-slate-100">
                  {filteredTasks.map(task => (
                    <div
                      key={task.id}
                      className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div className="min-w-0 flex-1">
                        <h3 className="text-sm font-semibold">
                          {task.title}
                        </h3>

                        <p className="text-xs text-slate-500 mt-1">
                          {task.description || "No description"}
                        </p>

                        <div className="flex flex-wrap gap-x-4 gap-y-2 mt-2 text-xs text-slate-400">
                          <span className="flex items-center gap-1">
                            <Folder size={13} />
                            {getProjectName(task.project)}
                          </span>

                          <span className="flex items-center gap-1">
                            <CalendarDays size={13} />
                            {task.due_date || "No due date"}
                          </span>

                          {task.assignee && (
                            <span className="flex items-center gap-1">
                              <User size={13} />
                              User ID: {task.assignee}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className={`text-xs font-semibold ${priorityStyle(task.priority)}`}>
                          {task.priority}
                        </span>

                        <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${statusStyle(task.status)}`}>
                          {statusLabel(task.status)}
                        </span>

                        <button
                          onClick={() => openEditTask(task)}
                          title="Edit task"
                          className="p-2 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50"
                        >
                          <Pencil size={15} />
                        </button>

                        <button
                          onClick={() => deleteTask(task)}
                          title="Delete task"
                          className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-12 text-center">
                  <CheckSquare size={32} className="mx-auto text-indigo-400 mb-3" />
                  <h3 className="font-bold">No tasks found</h3>
                  <p className="text-sm text-slate-500 mt-1">
                    Try changing your filters or create a task.
                  </p>

                  {projects.length > 0 && (
                    <button
                      onClick={openCreateTask}
                      className="mt-4 px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm"
                    >
                      Create task
                    </button>
                  )}
                </div>
              )}
            </div>
          </>
        )}
      </main>

      {/* Create project modal */}
      {modal === "project" && (
        <div className="fixed inset-0 z-50 bg-slate-900/30 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl bg-white/95 backdrop-blur-2xl border border-white shadow-2xl p-6">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-lg font-bold">Create project</h2>
                <p className="text-xs text-slate-500 mt-1">
                  Add a new project to your workspace.
                </p>
              </div>

              <button
                onClick={() => setModal("")}
                className="p-2 rounded-lg hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={createProject} className="space-y-4">
              <div>
                <label className="text-sm font-medium text-slate-700">
                  Project name
                </label>
                <input
                  required
                  maxLength={200}
                  value={projectName}
                  onChange={e => setProjectName(e.target.value)}
                  placeholder="e.g. Website redesign"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-slate-700">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={projectDescription}
                  onChange={e => setProjectDescription(e.target.value)}
                  placeholder="What is this project about?"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModal("")}
                  className="px-4 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>

                <button
                  disabled={saving}
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold disabled:opacity-60"
                >
                  {saving ? "Creating..." : "Create project"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create / edit task modal */}
      {modal === "task" && (
        <div className="fixed inset-0 z-50 bg-slate-900/30 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-lg rounded-3xl bg-white/95 backdrop-blur-2xl border border-white shadow-2xl p-6 my-auto">

            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-lg font-bold">
                  {editingTask ? "Edit task" : "Create task"}
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  {editingTask
                    ? "Update the task details."
                    : "Add a new task to your project."}
                </p>
              </div>

              <button
                onClick={() => {
                  setModal("");
                  setError("");
                }}
                className="p-2 rounded-lg hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={saveTask} className="space-y-4">
              <div>
                <label className="text-sm font-medium text-slate-700">
                  Task title
                </label>
                <input
                  required
                  maxLength={200}
                  value={taskForm.title}
                  onChange={e =>
                    setTaskForm({ ...taskForm, title: e.target.value })
                  }
                  placeholder="e.g. Build login page"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-slate-700">
                  Description
                </label>
                <textarea
                  required
                  rows={3}
                  value={taskForm.description}
                  onChange={e =>
                    setTaskForm({ ...taskForm, description: e.target.value })
                  }
                  placeholder="Describe what needs to be done..."
                  className="mt-1 w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-slate-700">
                  Project
                </label>
                <select
                  required
                  value={taskForm.project}
                  onChange={e =>
                    setTaskForm({ ...taskForm, project: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500/20"
                >
                  <option value="">Select a project</option>
                  {projects.map(project => (
                    <option key={project.id} value={project.id}>
                      {project.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-sm font-medium text-slate-700">
                  Assignee user ID (optional)
                </label>
                <input
                  type="number"
                  min="1"
                  value={taskForm.assignee}
                  onChange={e =>
                    setTaskForm({ ...taskForm, assignee: e.target.value })
                  }
                  placeholder="Enter an existing project member's user ID"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
                <p className="text-xs text-slate-400 mt-1">
                  Leave empty if the task is not assigned yet.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-slate-700">
                    Priority
                  </label>
                  <select
                    value={taskForm.priority}
                    onChange={e =>
                      setTaskForm({ ...taskForm, priority: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none"
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                  </select>
                </div>

                <div>
                  <label className="text-sm font-medium text-slate-700">
                    Status
                  </label>
                  <select
                    value={taskForm.status}
                    onChange={e =>
                      setTaskForm({ ...taskForm, status: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none"
                  >
                    <option value="TODO">To do</option>
                    <option value="IN_PROGRESS">In progress</option>
                    <option value="COMPLETED">Completed</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-slate-700">
                  Due date
                </label>
                <input
                  type="date"
                  value={taskForm.due_date}
                  onChange={e =>
                    setTaskForm({ ...taskForm, due_date: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setModal("");
                    setError("");
                  }}
                  className="px-4 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>

                <button
                  disabled={saving}
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold disabled:opacity-60"
                >
                  {saving
                    ? "Saving..."
                    : editingTask
                      ? "Save changes"
                      : "Create task"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;