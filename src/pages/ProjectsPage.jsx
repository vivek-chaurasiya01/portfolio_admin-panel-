import React, { useEffect, useState } from 'react';
import {
  Plus,
  Edit3,
  Trash2,
  Image as ImageIcon,
  X,
  Save,
  ExternalLink,
  Code2,
  Search,
} from 'lucide-react';
import { toast } from 'react-toastify';
import { api, resolveAssetUrl } from '../api/client';
import { optimizeImageFile } from '../utils/imageOptimize';

const CATEGORIES = ['All', 'Website', 'Software', 'App'];

const initialForm = {
  title: '',
  description: '',
  category: 'Website',
  tag: '',
  techStack: '',
  liveDemo: '',
  github: '',
};

export default function ProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [saving, setSaving] = useState(false);

  const loadProjects = async () => {
    setLoading(true);
    try {
      const res = await api.projects.list({
        category: categoryFilter,
        search,
      });
      setProjects(res.data || []);
    } catch (err) {
      toast.error(err.message || 'Failed to load projects');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();
  }, [categoryFilter]);

  const openCreate = () => {
    setEditingId(null);
    setForm(initialForm);
    setImageFile(null);
    setImagePreview('');
    setFormOpen(true);
  };

  const openEdit = (proj) => {
    setEditingId(proj._id);
    setForm({
      title: proj.title || '',
      description: proj.description || '',
      category: proj.category || 'Website',
      tag: proj.tag || '',
      techStack: Array.isArray(proj.techStack) ? proj.techStack.join(', ') : '',
      liveDemo: proj.liveDemo || '',
      github: proj.github || '',
    });
    setImageFile(null);
    setImagePreview(proj.image ? resolveAssetUrl(proj.image) : '');
    setFormOpen(true);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.description.trim()) {
      toast.error('Title and Description are required!');
      return;
    }
    if (!editingId && !imageFile) {
      toast.error('Please upload a Project Image!');
      return;
    }

    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('title', form.title.trim());
      fd.append('description', form.description.trim());
      fd.append('category', form.category);
      fd.append('tag', form.tag.trim());
      fd.append('techStack', form.techStack);
      fd.append('liveDemo', form.liveDemo.trim());
      fd.append('github', form.github.trim());
      if (imageFile) {
        fd.append('image', await optimizeImageFile(imageFile));
      }

      if (editingId) {
        await api.projects.update(editingId, fd);
        toast.success('Project updated successfully!');
      } else {
        await api.projects.create(fd);
        toast.success('Project created & image uploaded!');
      }

      setFormOpen(false);
      await loadProjects();
    } catch (err) {
      toast.error(err.message || 'Failed to save project');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete project "${title}"?`)) return;
    try {
      await api.projects.remove(id);
      toast.success('Project deleted');
      await loadProjects();
    } catch (err) {
      toast.error(err.message || 'Delete failed');
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">Featured Projects</h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Manage portfolio projects, tech stack badges, demo/GitHub links, and uploaded images.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-[5px] bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-sm cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Project</span>
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-[5px] border border-slate-200/90 p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && loadProjects()}
            placeholder="Search by title, tag, or tech stack..."
            className="w-full pl-10 pr-24 py-2 rounded-[5px] border border-slate-200 text-sm focus:border-emerald-600 outline-none"
          />
          <button
            type="button"
            onClick={loadProjects}
            className="absolute right-1.5 top-1/2 -translate-y-1/2 px-3 py-1 rounded-[5px] bg-emerald-50 text-emerald-700 text-xs font-bold hover:bg-emerald-100 cursor-pointer"
          >
            Search
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-3.5 py-1.5 rounded-[5px] text-xs font-bold border cursor-pointer transition-colors ${
                categoryFilter === cat
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-emerald-400'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Create / Edit Project Form */}
      {formOpen && (
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-[5px] border border-emerald-200 shadow-md p-5 sm:p-6 space-y-4"
        >
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 className="text-lg font-bold text-slate-900">
              {editingId ? 'Edit Project' : 'Add New Project'}
            </h3>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="p-2 rounded-[5px] text-slate-500 hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-code font-bold uppercase text-slate-700 mb-1.5">
                Project Title *
              </label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                placeholder="e.g. HRMS / ERP System"
                className="w-full px-3.5 py-2.5 rounded-[5px] border border-slate-300 text-sm focus:border-emerald-600 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-code font-bold uppercase text-slate-700 mb-1.5">
                Category *
              </label>
              <select
                value={form.category}
                onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-[5px] border border-slate-300 text-sm bg-white focus:border-emerald-600 outline-none"
              >
                <option value="Website">Website</option>
                <option value="Software">Software</option>
                <option value="App">App</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-code font-bold uppercase text-slate-700 mb-1.5">
              Description *
            </label>
            <textarea
              rows={3}
              required
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              placeholder="Describe key features and architecture of this project..."
              className="w-full px-3.5 py-2.5 rounded-[5px] border border-slate-300 text-sm focus:border-emerald-600 outline-none resize-none"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-code font-bold uppercase text-slate-700 mb-1.5">
                Tag (e.g. Enterprise ERP, SaaS CRM)
              </label>
              <input
                type="text"
                value={form.tag}
                onChange={(e) => setForm((p) => ({ ...p, tag: e.target.value }))}
                placeholder="Enterprise ERP"
                className="w-full px-3.5 py-2.5 rounded-[5px] border border-slate-300 text-sm focus:border-emerald-600 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-code font-bold uppercase text-slate-700 mb-1.5">
                Tech Stack (comma-separated)
              </label>
              <input
                type="text"
                value={form.techStack}
                onChange={(e) => setForm((p) => ({ ...p, techStack: e.target.value }))}
                placeholder="React.js, Node.js, Express.js, MongoDB"
                className="w-full px-3.5 py-2.5 rounded-[5px] border border-slate-300 text-sm focus:border-emerald-600 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-code font-bold uppercase text-slate-700 mb-1.5">
                Live Demo URL
              </label>
              <input
                type="url"
                value={form.liveDemo}
                onChange={(e) => setForm((p) => ({ ...p, liveDemo: e.target.value }))}
                placeholder="https://example.com"
                className="w-full px-3.5 py-2.5 rounded-[5px] border border-slate-300 text-sm focus:border-emerald-600 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-code font-bold uppercase text-slate-700 mb-1.5">
                GitHub Repo URL
              </label>
              <input
                type="url"
                value={form.github}
                onChange={(e) => setForm((p) => ({ ...p, github: e.target.value }))}
                placeholder="https://github.com/..."
                className="w-full px-3.5 py-2.5 rounded-[5px] border border-slate-300 text-sm focus:border-emerald-600 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-code font-bold uppercase text-slate-700 mb-1.5">
              Project Image {editingId ? '(optional on edit)' : '*'}
            </label>
            <div className="flex items-center gap-3">
              <label className="flex-1 max-w-md inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-[5px] border border-dashed border-emerald-400 bg-emerald-50/50 text-xs font-bold text-emerald-700 hover:bg-emerald-50 cursor-pointer">
                <ImageIcon className="w-4 h-4" />
                <span>{imageFile ? imageFile.name : 'Upload Project Image'}</span>
                <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
              </label>
              {imagePreview && (
                <img
                  src={imagePreview}
                  alt="Project preview"
                  className="w-20 h-14 rounded-[5px] object-cover border border-slate-200 shrink-0"
                />
              )}
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="px-4 py-2.5 rounded-[5px] border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-[5px] bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold cursor-pointer disabled:opacity-60"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Saving...' : editingId ? 'Update Project' : 'Save Project'}</span>
            </button>
          </div>
        </form>
      )}

      {/* Projects Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-64 rounded-[5px] bg-white border border-slate-200 animate-pulse" />
          ))}
        </div>
      ) : projects.length === 0 ? (
        <div className="bg-white rounded-[5px] border border-slate-200 p-10 text-center text-sm text-slate-500">
          No projects found. Click "Add Project" to create one.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {projects.map((proj) => (
            <div
              key={proj._id}
              className="bg-white rounded-[5px] border border-slate-200/90 overflow-hidden shadow-xs hover:border-emerald-300 hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <div className="h-44 bg-slate-100 relative overflow-hidden border-b border-slate-100">
                  <img
                    src={resolveAssetUrl(proj.image)}
                    alt={proj.title}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-[5px] bg-white/95 text-[11px] font-code font-bold text-emerald-700 border border-emerald-200">
                    {proj.category}
                  </span>
                  {proj.tag && (
                    <span className="absolute top-3 right-3 px-2.5 py-1 rounded-[5px] bg-slate-900/85 text-[11px] font-code font-bold text-white">
                      {proj.tag}
                    </span>
                  )}
                </div>

                <div className="p-5 space-y-2.5">
                  <h3 className="text-base font-bold text-slate-900">{proj.title}</h3>
                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    {proj.description}
                  </p>

                  {proj.techStack?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {proj.techStack.map((tech, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-0.5 rounded-[5px] bg-slate-100 border border-slate-200 text-[11px] font-code font-semibold text-slate-700"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="px-5 py-3 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {proj.liveDemo && (
                    <a
                      href={proj.liveDemo}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[5px] bg-white border border-slate-200 text-xs font-semibold text-emerald-700 hover:border-emerald-400"
                    >
                      <ExternalLink className="w-3 h-3" />
                      <span>Demo</span>
                    </a>
                  )}
                  {proj.github && (
                    <a
                      href={proj.github}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[5px] bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:border-slate-400"
                    >
                      <Code2 className="w-3 h-3" />
                      <span>GitHub</span>
                    </a>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEdit(proj)}
                    className="p-2 rounded-[5px] bg-white border border-slate-200 text-slate-600 hover:text-sky-700 cursor-pointer"
                    title="Edit Project"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(proj._id, proj.title)}
                    className="p-2 rounded-[5px] bg-white border border-slate-200 text-slate-600 hover:text-rose-600 cursor-pointer"
                    title="Delete Project"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
