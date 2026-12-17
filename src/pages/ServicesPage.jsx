import React, { useEffect, useState } from 'react';
import { Plus, Edit3, Trash2, Image as ImageIcon, X, Save, CheckCircle2 } from 'lucide-react';
import { toast } from 'react-toastify';
import { api, resolveAssetUrl } from '../api/client';
import { optimizeImageFile } from '../utils/imageOptimize';

const initialForm = {
  serviceNumber: '',
  title: '',
  description: '',
  features: '',
};

export default function ServicesPage() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [saving, setSaving] = useState(false);

  const loadServices = async () => {
    setLoading(true);
    try {
      const res = await api.services.list();
      setServices(res.data || []);
    } catch (err) {
      toast.error(err.message || 'Failed to load services');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadServices();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm(initialForm);
    setImageFile(null);
    setImagePreview('');
    setFormOpen(true);
  };

  const openEdit = (svc) => {
    setEditingId(svc._id);
    setForm({
      serviceNumber: svc.serviceNumber || '',
      title: svc.title || '',
      description: svc.description || '',
      features: Array.isArray(svc.features) ? svc.features.join(', ') : '',
    });
    setImageFile(null);
    setImagePreview(svc.image ? resolveAssetUrl(svc.image) : '');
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
      toast.error('Please upload a Service Image!');
      return;
    }

    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('serviceNumber', form.serviceNumber.trim());
      fd.append('title', form.title.trim());
      fd.append('description', form.description.trim());
      fd.append('features', form.features);
      if (imageFile) {
        fd.append('image', await optimizeImageFile(imageFile));
      }

      if (editingId) {
        await api.services.update(editingId, fd);
        toast.success('Service updated successfully!');
      } else {
        await api.services.create(fd);
        toast.success('Service created & image uploaded!');
      }

      setFormOpen(false);
      await loadServices();
    } catch (err) {
      toast.error(err.message || 'Failed to save service');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete service "${title}"?`)) return;
    try {
      await api.services.remove(id);
      toast.success('Service deleted');
      await loadServices();
    } catch (err) {
      toast.error(err.message || 'Delete failed');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
            Specialized Services Offered
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Add or update services with Base64 image storage in MongoDB.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-[5px] bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-sm cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Service</span>
        </button>
      </div>

      {formOpen && (
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-[5px] border border-emerald-200 shadow-md p-5 sm:p-6 space-y-4"
        >
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 className="text-lg font-bold text-slate-900">
              {editingId ? 'Edit Service' : 'Add New Service'}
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
            <div>
              <label className="block text-xs font-code font-bold uppercase text-slate-700 mb-1.5">
                Service No (optional)
              </label>
              <input
                type="text"
                value={form.serviceNumber}
                onChange={(e) => setForm((p) => ({ ...p, serviceNumber: e.target.value }))}
                placeholder="01"
                className="w-full px-3.5 py-2.5 rounded-[5px] border border-slate-300 text-sm font-code focus:border-emerald-600 outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-code font-bold uppercase text-slate-700 mb-1.5">
                Service Title *
              </label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                placeholder="Full Stack Web Development"
                className="w-full px-3.5 py-2.5 rounded-[5px] border border-slate-300 text-sm focus:border-emerald-600 outline-none"
              />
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
              placeholder="End-to-end web architecture using MERN Stack..."
              className="w-full px-3.5 py-2.5 rounded-[5px] border border-slate-300 text-sm focus:border-emerald-600 outline-none resize-none"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
            <div>
              <label className="block text-xs font-code font-bold uppercase text-slate-700 mb-1.5">
                Features (comma-separated)
              </label>
              <input
                type="text"
                value={form.features}
                onChange={(e) => setForm((p) => ({ ...p, features: e.target.value }))}
                placeholder="Custom Database, Role-based Access, Deployment"
                className="w-full px-3.5 py-2.5 rounded-[5px] border border-slate-300 text-sm focus:border-emerald-600 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-code font-bold uppercase text-slate-700 mb-1.5">
                Service Image {editingId ? '(optional on edit)' : '*'}
              </label>
              <div className="flex items-center gap-3">
                <label className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-[5px] border border-dashed border-emerald-400 bg-emerald-50/50 text-xs font-bold text-emerald-700 hover:bg-emerald-50 cursor-pointer">
                  <ImageIcon className="w-4 h-4" />
                  <span>{imageFile ? imageFile.name : 'Upload Image'}</span>
                  <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
                </label>
                {imagePreview && (
                  <img
                    src={imagePreview}
                    alt="Service preview"
                    className="w-16 h-12 rounded-[5px] object-cover border border-slate-200 shrink-0"
                  />
                )}
              </div>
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
              <span>{saving ? 'Uploading...' : editingId ? 'Update Service' : 'Save Service'}</span>
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-60 rounded-[5px] bg-white border border-slate-200 animate-pulse" />
          ))}
        </div>
      ) : services.length === 0 ? (
        <div className="bg-white rounded-[5px] border border-slate-200 p-10 text-center text-sm text-slate-500">
          No services added yet. Click "Add Service" to upload your first service card.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {services.map((svc) => (
            <div
              key={svc._id}
              className="bg-white rounded-[5px] border border-slate-200/90 overflow-hidden shadow-xs hover:border-emerald-300 hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <div className="h-44 bg-slate-100 relative overflow-hidden border-b border-slate-100">
                  <img
                    src={resolveAssetUrl(svc.image)}
                    alt={svc.title}
                    className="w-full h-full object-cover"
                  />
                  {svc.serviceNumber && (
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-[5px] bg-white/95 text-xs font-code font-bold text-emerald-700 border border-emerald-200">
                      SERVICE {svc.serviceNumber}
                    </span>
                  )}
                </div>

                <div className="p-5 space-y-3">
                  <h3 className="text-base font-bold text-slate-900">{svc.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{svc.description}</p>
                  {svc.features?.length > 0 && (
                    <ul className="space-y-1.5 pt-1">
                      {svc.features.map((feat, idx) => (
                        <li key={idx} className="flex items-center gap-2 text-xs text-slate-700 font-medium">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              <div className="px-5 py-3.5 bg-slate-50/70 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => openEdit(svc)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[5px] bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:text-sky-700 cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(svc._id, svc.title)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[5px] bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:text-rose-600 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
