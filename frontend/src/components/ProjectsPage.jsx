
import { useEffect, useState } from "react";
import { FolderKanban, Plus, RefreshCw, Users } from "lucide-react";
import api from "../services/api";


function ProjectsPage({ projects, setProjects }) {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", description: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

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

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs text-[#8c9b8f]">WORKSPACE / PROJECTS</p>
          <h2 className="mt-1 text-2xl font-semibold">Projects</h2>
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
        <p className="py-8 text-sm text-[#879589]">Loading projects...</p>
      ) : projects.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#3a493d] bg-[#111b16] px-5 py-12 text-center">
          <FolderKanban className="mx-auto text-[#aabd9b]" size={32} />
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
                {Array.isArray(project.members) ? project.members.length : 0} members
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default ProjectsPage;
