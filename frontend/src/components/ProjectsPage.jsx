
import { useEffect, useState } from "react";
import {
  FolderKanban,
  Plus,
  RefreshCw,
  Users,
  Activity,
  Clock,
  ArrowLeft,
  UserRound,
} from "lucide-react";
import api from "../services/api";

function ProjectsPage({ projects, setProjects }) {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", description: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [selectedProject, setSelectedProject] = useState(null);
  const [activities, setActivities] = useState([]);
  const [activityLoading, setActivityLoading] = useState(false);
  const [activityError, setActivityError] = useState("");

  const loadProjects = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/projects/");
      const data = response.data;
      setProjects(Array.isArray(data) ? data : data.results || []);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to load projects. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();
  }, []);

  const loadActivities = async (project) => {
    setSelectedProject(project);
    setActivityLoading(true);
    setActivityError("");
    setActivities([]);

    try {
      const response = await api.get(
        `/projects/${project.id}/activities/`
      );

      const data = response.data;
      setActivities(
        Array.isArray(data) ? data : data.results || []
      );
    } catch (err) {
      setActivityError(
        err.response?.data?.detail ||
        "Unable to load project activities."
      );
    } finally {
      setActivityLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const response = await api.post("/projects/", form);

      setProjects((current) => [response.data, ...current]);
      setForm({ name: "", description: "" });
      setShowForm(false);
      setSuccess("Project created successfully.");
    } catch (err) {
      const data = err.response?.data;
      setError(
        data?.detail ||
        Object.values(data || {}).flat().join(" ") ||
        "Unable to create project."
      );
    } finally {
      setSaving(false);
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (selectedProject) {
    return (
      <section className="space-y-6">
        <button
          onClick={() => setSelectedProject(null)}
          className="flex items-center gap-2 text-sm text-[#aabd9b] hover:text-white"
        >
          <ArrowLeft size={17} />
          Back to projects
        </button>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs text-[#8c9b8f]">
              WORKSPACE / PROJECTS / ACTIVITY
            </p>
            <h2 className="mt-2 text-2xl font-semibold">
              {selectedProject.name}
            </h2>
            <p className="mt-2 text-sm text-[#879589]">
              Project activity timeline
            </p>
          </div>

          <button
            onClick={() => loadActivities(selectedProject)}
            className="rounded-lg border border-[#354239] p-3 text-[#aabd9b] hover:bg-[#1b2920]"
            title="Refresh activity"
          >
            <RefreshCw size={17} />
          </button>
        </div>

        {activityError && (
          <div className="rounded-lg border border-red-900/60 bg-red-950/30 p-3 text-sm text-red-300">
            {activityError}
          </div>
        )}

        {activityLoading ? (
          <p className="py-8 text-sm text-[#879589]">
            Loading activity...
          </p>
        ) : activities.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#3a493d] bg-[#111b16] px-5 py-12 text-center">
            <Activity
              className="mx-auto text-[#aabd9b]"
              size={32}
            />
            <p className="mt-3 font-medium">
              No activity recorded yet
            </p>
            <p className="mt-1 text-sm text-[#879589]">
              Project and task activities will appear here.
            </p>
          </div>
        ) : (
          <div className="rounded-xl border border-[#29372f] bg-[#111b16] p-5">
            <div className="mb-6 flex items-center gap-2">
              <Activity size={19} className="text-[#afc29f]" />
              <h3 className="font-semibold">
                Activity history
              </h3>
              <span className="ml-auto text-xs text-[#879589]">
                {activities.length} activities
              </span>
            </div>

            <div className="space-y-6">
              {activities.map((item) => (
                <div
                  key={item.id}
                  className="relative flex gap-4"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#263b2e] text-[#afc29f]">
                    <Activity size={17} />
                  </div>

                  <div className="min-w-0 flex-1 border-b border-[#29372f] pb-5">
                    <p className="text-sm font-medium text-[#dce6d9]">
                      {item.description}
                    </p>

                    <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-[#879589]">
                      <span className="flex items-center gap-1">
                        <UserRound size={13} />
                        {item.user_name || "Unknown user"}
                      </span>

                      <span className="flex items-center gap-1">
                        <Clock size={13} />
                        {formatDate(item.created_at)}
                      </span>
                    </div>

                    <span className="mt-2 inline-block rounded-md bg-[#263b2e] px-2 py-1 text-[10px] font-medium text-[#b6c9a9]">
                      {item.action.replaceAll("_", " ")}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    );
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs text-[#8c9b8f]">
            WORKSPACE / PROJECTS
          </p>
          <h2 className="mt-1 text-2xl font-semibold">
            Projects
          </h2>
          <p className="mt-2 text-sm text-[#879589]">
            Create and manage your workspace projects.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={loadProjects}
            className="rounded-lg border border-[#354239] p-3 text-[#aabd9b] hover:bg-[#1b2920]"
            title="Refresh projects"
          >
            <RefreshCw size={17} />
          </button>

          <button
            onClick={() => {
              setShowForm(!showForm);
              setError("");
              setSuccess("");
            }}
            className="flex items-center gap-2 rounded-lg bg-[#afc29f] px-4 py-3 text-sm font-semibold text-[#142017] hover:bg-[#c0d0b2]"
          >
            <Plus size={17} />
            New project
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-900/60 bg-red-950/30 p-3 text-sm text-red-300">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-lg border border-[#405a40] bg-[#17271b] p-3 text-sm text-[#c4d7b9]">
          {success}
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-xl border border-[#354239] bg-[#111b16] p-5"
        >
          <h3 className="font-semibold">Create a project</h3>

          <div>
            <label className="mb-2 block text-sm text-[#c5d0c4]">
              Project name
            </label>
            <input
              name="name"
              value={form.name}
              onChange={(e) =>
                setForm({ ...form, name: e.target.value })
              }
              required
              maxLength={200}
              placeholder="e.g. Website Redesign"
              className="w-full rounded-lg border border-[#354239] bg-[#0e1712] px-4 py-3 text-sm outline-none focus:border-[#aabd9b]"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-[#c5d0c4]">
              Description
            </label>
            <textarea
              name="description"
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              rows={3}
              placeholder="What is this project about?"
              className="w-full rounded-lg border border-[#354239] bg-[#0e1712] px-4 py-3 text-sm outline-none focus:border-[#aabd9b]"
            />
          </div>

          <div className="flex gap-2">
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-[#afc29f] px-4 py-2.5 text-sm font-semibold text-[#142017] disabled:opacity-60"
            >
              {saving ? "Creating..." : "Create project"}
            </button>

            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-lg border border-[#354239] px-4 py-2.5 text-sm text-[#c5d0c4]"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="py-8 text-sm text-[#879589]">
          Loading projects...
        </p>
      ) : projects.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#3a493d] bg-[#111b16] px-5 py-12 text-center">
          <FolderKanban
            className="mx-auto text-[#aabd9b]"
            size={32}
          />
          <p className="mt-3 font-medium">No projects yet</p>
          <p className="mt-1 text-sm text-[#879589]">
            Create your first project to get started.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {projects.map((project) => (
            <article
              key={project.id}
              className="rounded-xl border border-[#29372f] bg-[#111b16] p-5"
            >
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-[#263b2e] p-2.5 text-[#b6c9a9]">
                  <FolderKanban size={20} />
                </div>
                <h3 className="font-semibold">{project.name}</h3>
              </div>

              <p className="mt-4 min-h-10 text-sm leading-5 text-[#879589]">
                {project.description || "No description provided."}
              </p>

              <div className="mt-5 flex items-center gap-2 border-t border-[#29372f] pt-4 text-xs text-[#879589]">
                <Users size={14} />
                {Array.isArray(project.members)
                  ? project.members.length
                  : 0} members
              </div>

              <button
                onClick={() => loadActivities(project)}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg border border-[#405a40] px-3 py-2.5 text-sm font-medium text-[#b6c9a9] transition hover:bg-[#263b2e]"
              >
                <Activity size={16} />
                View activity
              </button>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default ProjectsPage;
