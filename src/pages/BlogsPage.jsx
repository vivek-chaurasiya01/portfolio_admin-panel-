import React, { useEffect, useState } from 'react';
import {
  Plus,
  Search,
  Edit3,
  Trash2,
  Eye,
  ExternalLink,
  Image as ImageIcon,
  X,
  Save,
  HelpCircle,
} from 'lucide-react';
import { toast } from 'react-toastify';
import { api, resolveAssetUrl } from '../api/client';
import RichTextEditor from '../components/RichTextEditor';
import { optimizeImageFile } from '../utils/imageOptimize';

const initialForm = {
  title: '',
  slug: '',
  excerpt: '',
  content: '',
  category: 'MERN Stack',
  tags: '',
  seoKeywords: '',
  metaDescription: '',
  faqs: [{ question: '', answer: '' }],
  author: 'Vivek Chaurasiya',
  externalLink: '',
  status: 'published',
};

function makeSlugPreview(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export default function BlogsPage() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingSlug, setEditingSlug] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [coverFile, setCoverFile] = useState(null);
  const [coverPreview, setCoverPreview] = useState('');
  const [saving, setSaving] = useState(false);
  const [previewBlog, setPreviewBlog] = useState(null);

  const loadBlogs = async () => {
    setLoading(true);
    try {
      const res = await api.blogs.list({
        limit: 50,
        ...(statusFilter !== 'all' && { status: statusFilter }),
        ...(search.trim() && { search: search.trim() }),
      });
      setBlogs(res.data || []);
    } catch (err) {
      toast.error(err.message || 'Failed to load blogs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBlogs();
  }, [statusFilter]);

  const openCreateForm = () => {
    setEditingSlug(null);
    setForm(initialForm);
    setCoverFile(null);
    setCoverPreview('');
    setEditorOpen(true);
  };

  const openEditForm = async (slug) => {
    try {
      const res = await api.blogs.getBySlug(slug);
      const b = res.data;
      setEditingSlug(b.slug);
      setForm({
        title: b.title || '',
        slug: b.slug || '',
        excerpt: b.excerpt || '',
        content: b.content || '',
        category: b.category || 'General',
        tags: Array.isArray(b.tags) ? b.tags.join(', ') : '',
        seoKeywords: Array.isArray(b.seoKeywords) ? b.seoKeywords.join(', ') : '',
        metaDescription: b.metaDescription || '',
        faqs: Array.isArray(b.faqs) && b.faqs.length > 0 ? b.faqs : [{ question: '', answer: '' }],
        author: b.author || 'Vivek Chaurasiya',
        externalLink: b.externalLink || '',
        status: b.status || 'published',
      });
      setCoverFile(null);
      setCoverPreview(b.coverImage ? resolveAssetUrl(b.coverImage) : '');
      setEditorOpen(true);
    } catch (err) {
      toast.error(err.message || 'Could not fetch blog details');
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCoverFile(file);
    setCoverPreview(URL.createObjectURL(file));
  };

  const handleAddFaq = () => {
    setForm((p) => ({ ...p, faqs: [...p.faqs, { question: '', answer: '' }] }));
  };

  const handleFaqChange = (idx, field, value) => {
    setForm((p) => ({
      ...p,
      faqs: p.faqs.map((item, i) => (i === idx ? { ...item, [field]: value } : item)),
    }));
  };

  const handleRemoveFaq = (idx) => {
    setForm((p) => ({
      ...p,
      faqs: p.faqs.length > 1 ? p.faqs.filter((_, i) => i !== idx) : [{ question: '', answer: '' }],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.content.trim()) {
      toast.error('Title and Blog Content are required!');
      return;
    }

    const cleanFaqs = form.faqs
      .map((f) => ({ question: f.question.trim(), answer: f.answer.trim() }))
      .filter((f) => f.question && f.answer);

    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('title', form.title.trim());
      if (form.slug.trim()) fd.append('slug', form.slug.trim());
      if (form.excerpt.trim()) fd.append('excerpt', form.excerpt.trim());
      fd.append('content', form.content);
      fd.append('category', form.category.trim() || 'General');
      fd.append('tags', form.tags);
      fd.append('seoKeywords', form.seoKeywords);
      fd.append('metaDescription', form.metaDescription.trim());
      fd.append('faqs', JSON.stringify(cleanFaqs));
      fd.append('author', form.author.trim() || 'Vivek Chaurasiya');
      fd.append('externalLink', form.externalLink.trim());
      fd.append('status', form.status);
      if (coverFile) {
        fd.append('coverImage', await optimizeImageFile(coverFile));
      }

      if (editingSlug) {
        await api.blogs.update(editingSlug, fd);
        toast.success('Blog updated successfully!');
      } else {
        await api.blogs.create(fd);
        toast.success('Blog published successfully!');
      }

      setEditorOpen(false);
      await loadBlogs();
    } catch (err) {
      toast.error(err.message || 'Failed to save blog');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (slug, title) => {
    if (!window.confirm(`Delete blog "${title}"?`)) return;
    try {
      await api.blogs.remove(slug);
      toast.success('Blog deleted');
      await loadBlogs();
    } catch (err) {
      toast.error(err.message || 'Delete failed');
    }
  };

  const handleOpenPreview = async (slug) => {
    try {
      const res = await api.blogs.getBySlug(slug);
      setPreviewBlog(res.data);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const resolvedSlugPreview = form.slug.trim()
    ? makeSlugPreview(form.slug)
    : makeSlugPreview(form.title);

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">Blog Posts</h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Write SEO articles with automatic slugs, keywords, FAQs, and Base64 cover images.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateForm}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-[5px] bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-sm cursor-pointer transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Write New Blog</span>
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
            onKeyDown={(e) => e.key === 'Enter' && loadBlogs()}
            placeholder="Search by title, tag, or SEO keyword..."
            className="w-full pl-10 pr-24 py-2 rounded-[5px] border border-slate-200 text-sm focus:border-emerald-600 outline-none"
          />
          <button
            type="button"
            onClick={loadBlogs}
            className="absolute right-1.5 top-1/2 -translate-y-1/2 px-3 py-1 rounded-[5px] bg-emerald-50 text-emerald-700 text-xs font-bold hover:bg-emerald-100 cursor-pointer"
          >
            Search
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {['all', 'published', 'draft'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3.5 py-1.5 rounded-[5px] text-xs font-bold capitalize border cursor-pointer transition-colors ${
                statusFilter === st
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-emerald-400'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Create / Edit Blog Form */}
      {editorOpen && (
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-[5px] border border-emerald-200 shadow-md p-5 sm:p-6 space-y-5"
        >
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 className="text-lg font-bold text-slate-900">
              {editingSlug ? `Edit Blog: /${editingSlug}` : 'Create New Blog Post'}
            </h3>
            <button
              type="button"
              onClick={() => setEditorOpen(false)}
              className="p-2 rounded-[5px] text-slate-500 hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-code font-bold uppercase text-slate-700 mb-1.5">
                Blog Title *
              </label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                placeholder="e.g. Best Software Development Company in Lucknow & Noida"
                className="w-full px-3.5 py-2.5 rounded-[5px] border border-slate-300 text-sm focus:border-emerald-600 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-code font-bold uppercase text-slate-700 mb-1.5">
                Slug (auto-generated if blank)
              </label>
              <input
                type="text"
                value={form.slug}
                onChange={(e) => setForm((p) => ({ ...p, slug: e.target.value }))}
                placeholder="best-software-development-lucknow-noida"
                className="w-full px-3.5 py-2.5 rounded-[5px] border border-slate-300 text-sm font-code focus:border-emerald-600 outline-none"
              />
              {resolvedSlugPreview && (
                <p className="text-[11px] font-code text-emerald-700 mt-1">
                  URL: /blog/{resolvedSlugPreview}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-code font-bold uppercase text-slate-700 mb-1.5">
                Category
              </label>
              <input
                type="text"
                value={form.category}
                onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                placeholder="Web Development / App Development / CRM / ERP"
                className="w-full px-3.5 py-2.5 rounded-[5px] border border-slate-300 text-sm focus:border-emerald-600 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-code font-bold uppercase text-slate-700 mb-1.5">
                Tags (comma-separated)
              </label>
              <input
                type="text"
                value={form.tags}
                onChange={(e) => setForm((p) => ({ ...p, tags: e.target.value }))}
                placeholder="Lucknow, Noida, Website Development, MERN Stack"
                className="w-full px-3.5 py-2.5 rounded-[5px] border border-slate-300 text-sm focus:border-emerald-600 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-code font-bold uppercase text-slate-700 mb-1.5">
                SEO Keywords (comma-separated)
              </label>
              <input
                type="text"
                value={form.seoKeywords}
                onChange={(e) => setForm((p) => ({ ...p, seoKeywords: e.target.value }))}
                placeholder="best developer in lucknow, software company in noida, freelance web developer"
                className="w-full px-3.5 py-2.5 rounded-[5px] border border-slate-300 text-sm focus:border-emerald-600 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-code font-bold uppercase text-slate-700 mb-1.5">
                External / Reference Link
              </label>
              <input
                type="url"
                value={form.externalLink}
                onChange={(e) => setForm((p) => ({ ...p, externalLink: e.target.value }))}
                placeholder="https://github.com/..."
                className="w-full px-3.5 py-2.5 rounded-[5px] border border-slate-300 text-sm focus:border-emerald-600 outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-code font-bold uppercase text-slate-700 mb-1.5">
                  Author
                </label>
                <input
                  type="text"
                  value={form.author}
                  onChange={(e) => setForm((p) => ({ ...p, author: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-[5px] border border-slate-300 text-sm focus:border-emerald-600 outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-code font-bold uppercase text-slate-700 mb-1.5">
                  Status
                </label>
                <select
                  value={form.status}
                  onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-[5px] border border-slate-300 text-sm focus:border-emerald-600 outline-none bg-white"
                >
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-code font-bold uppercase text-slate-700 mb-1.5">
                SEO Meta Description
              </label>
              <input
                type="text"
                value={form.metaDescription}
                onChange={(e) => setForm((p) => ({ ...p, metaDescription: e.target.value }))}
                placeholder="Concise Google snippet description (140-160 chars)..."
                className="w-full px-3.5 py-2.5 rounded-[5px] border border-slate-300 text-sm focus:border-emerald-600 outline-none"
              />
            </div>
          </div>

          {/* Excerpt & Cover Image */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            <div className="lg:col-span-7">
              <label className="block text-xs font-code font-bold uppercase text-slate-700 mb-1.5">
                Short Excerpt (optional — auto-generated if empty)
              </label>
              <textarea
                rows={3}
                value={form.excerpt}
                onChange={(e) => setForm((p) => ({ ...p, excerpt: e.target.value }))}
                placeholder="Brief summary for SEO and blog cards..."
                className="w-full px-3.5 py-2.5 rounded-[5px] border border-slate-300 text-sm focus:border-emerald-600 outline-none resize-none"
              />
            </div>

            <div className="lg:col-span-5">
              <label className="block text-xs font-code font-bold uppercase text-slate-700 mb-1.5">
                Cover Image (stored as Base64)
              </label>
              <div className="flex items-center gap-3">
                <label className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-[5px] border border-dashed border-emerald-400 bg-emerald-50/50 text-xs font-bold text-emerald-700 hover:bg-emerald-50 cursor-pointer">
                  <ImageIcon className="w-4 h-4" />
                  <span>{coverFile ? coverFile.name : 'Choose Cover Image'}</span>
                  <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
                </label>
                {coverPreview && (
                  <img
                    src={coverPreview}
                    alt="Cover preview"
                    className="w-16 h-12 rounded-[5px] object-cover border border-slate-200 shrink-0"
                  />
                )}
              </div>
            </div>
          </div>

          {/* Rich Text Editor */}
          <div>
            <label className="block text-xs font-code font-bold uppercase text-slate-700 mb-1.5">
              Blog Content *
            </label>
            <RichTextEditor
              value={form.content}
              onChange={(content) => setForm((p) => ({ ...p, content }))}
            />
          </div>

          {/* FAQs Builder */}
          <div className="p-4 rounded-[5px] bg-slate-50 border border-slate-200 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-emerald-600" />
                <span className="text-xs font-code font-bold uppercase text-slate-800">
                  Blog FAQs (Frequently Asked Questions for SEO)
                </span>
              </div>
              <button
                type="button"
                onClick={handleAddFaq}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[5px] bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add FAQ</span>
              </button>
            </div>

            <div className="space-y-3">
              {form.faqs.map((faq, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-[5px] bg-white border border-slate-200 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-code font-bold text-emerald-700">
                      FAQ #{idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveFaq(idx)}
                      className="text-xs text-rose-600 hover:underline font-semibold cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                  <input
                    type="text"
                    value={faq.question}
                    onChange={(e) => handleFaqChange(idx, 'question', e.target.value)}
                    placeholder="Question (e.g. What is the cost of website development in Lucknow?)"
                    className="w-full px-3 py-2 rounded-[5px] border border-slate-300 text-sm focus:border-emerald-600 outline-none"
                  />
                  <textarea
                    rows={2}
                    value={faq.answer}
                    onChange={(e) => handleFaqChange(idx, 'answer', e.target.value)}
                    placeholder="Clear SEO-friendly answer..."
                    className="w-full px-3 py-2 rounded-[5px] border border-slate-300 text-sm focus:border-emerald-600 outline-none resize-none"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setEditorOpen(false)}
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
              <span>{saving ? 'Saving...' : editingSlug ? 'Update Blog' : 'Publish Blog'}</span>
            </button>
          </div>
        </form>
      )}

      {/* Blog Cards Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-64 rounded-[5px] bg-white border border-slate-200 animate-pulse" />
          ))}
        </div>
      ) : blogs.length === 0 ? (
        <div className="bg-white rounded-[5px] border border-slate-200 p-10 text-center">
          <p className="text-slate-500 text-sm">No blog posts found. Click "Write New Blog" to create one.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {blogs.map((blog) => (
            <div
              key={blog._id}
              className="bg-white rounded-[5px] border border-slate-200/90 overflow-hidden shadow-xs hover:border-emerald-300 hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <div className="h-40 bg-slate-100 relative overflow-hidden border-b border-slate-100">
                  {blog.coverImage ? (
                    <img
                      src={resolveAssetUrl(blog.coverImage)}
                      alt={blog.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-400 text-xs font-code">
                      No Cover Image
                    </div>
                  )}
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-[5px] text-[11px] font-code font-bold bg-white/95 text-emerald-700 border border-emerald-200">
                    {blog.category}
                  </span>
                  <span
                    className={`absolute top-3 right-3 px-2.5 py-1 rounded-[5px] text-[11px] font-code font-bold uppercase ${
                      blog.status === 'published'
                        ? 'bg-emerald-600 text-white'
                        : 'bg-amber-100 text-amber-800 border border-amber-200'
                    }`}
                  >
                    {blog.status}
                  </span>
                </div>

                <div className="p-5 space-y-2">
                  <div className="text-[11px] font-code text-slate-400 truncate">/{blog.slug}</div>
                  <h3 className="text-base font-bold text-slate-900 line-clamp-2">{blog.title}</h3>
                  <p className="text-xs text-slate-600 line-clamp-2">{blog.excerpt}</p>
                  {blog.faqs?.length > 0 && (
                    <span className="inline-block px-2 py-0.5 rounded-[5px] bg-emerald-50 border border-emerald-200 text-[10px] font-code font-bold text-emerald-700">
                      {blog.faqs.length} FAQs
                    </span>
                  )}
                </div>
              </div>

              <div className="px-5 py-3.5 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between gap-2">
                <div className="flex items-center gap-3 text-xs text-slate-500 font-medium">
                  <span className="inline-flex items-center gap-1">
                    <Eye className="w-3.5 h-3.5 text-emerald-600" />
                    {blog.views || 0}
                  </span>
                  <span>{blog.readTime}</span>
                </div>

                <div className="flex items-center gap-1.5">
                  {blog.externalLink && (
                    <a
                      href={blog.externalLink}
                      target="_blank"
                      rel="noreferrer"
                      title="External Link"
                      className="p-2 rounded-[5px] bg-white border border-slate-200 text-slate-600 hover:text-emerald-700"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => handleOpenPreview(blog.slug)}
                    title="Preview Blog"
                    className="p-2 rounded-[5px] bg-white border border-slate-200 text-slate-600 hover:text-emerald-700 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditForm(blog.slug)}
                    title="Edit Blog"
                    className="p-2 rounded-[5px] bg-white border border-slate-200 text-slate-600 hover:text-sky-700 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(blog.slug, blog.title)}
                    title="Delete Blog"
                    className="p-2 rounded-[5px] bg-white border border-slate-200 text-slate-600 hover:text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Preview Modal */}
      {previewBlog && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setPreviewBlog(null)}
        >
          <div
            className="bg-white rounded-[5px] max-w-3xl w-full max-h-[85vh] overflow-y-auto p-6 space-y-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-3">
              <div>
                <span className="text-xs font-code text-emerald-700 font-bold">
                  /blog/{previewBlog.slug} • {previewBlog.readTime}
                </span>
                <h3 className="text-xl font-bold text-slate-900 mt-1">{previewBlog.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setPreviewBlog(null)}
                className="p-2 rounded-[5px] border border-slate-200 text-slate-500 hover:text-slate-900 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {previewBlog.coverImage && (
              <img
                src={resolveAssetUrl(previewBlog.coverImage)}
                alt={previewBlog.title}
                className="w-full max-h-64 object-cover rounded-[5px] border border-slate-200"
              />
            )}
            <div
              className="blog-content text-sm text-slate-700 leading-relaxed"
              dangerouslySetInnerHTML={{ __html: previewBlog.content }}
            />
            {previewBlog.faqs?.length > 0 && (
              <div className="pt-4 border-t border-slate-200 space-y-2.5">
                <h4 className="text-sm font-bold text-slate-900">Frequently Asked Questions</h4>
                {previewBlog.faqs.map((faq, fIdx) => (
                  <div key={fIdx} className="p-3 rounded-[5px] bg-slate-50 border border-slate-200">
                    <div className="text-xs font-bold text-slate-900">{faq.question}</div>
                    <div className="text-xs text-slate-600 mt-1">{faq.answer}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
