import React, { useEffect, useState } from 'react';
import { Save, Image as ImageIcon, User, Mail, Phone, Lock, ShieldCheck } from 'lucide-react';
import { toast } from 'react-toastify';
import { api, resolveAssetUrl } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { optimizeImageFile } from '../utils/imageOptimize';

export default function ProfilePage() {
  const { admin, refreshProfile } = useAuth();
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    bio: '',
    currentPassword: '',
    newPassword: '',
  });
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    const loadProfile = async () => {
      try {
        const res = await api.auth.getProfile();
        const data = res.data;
        if (active && data) {
          setForm((prev) => ({
            ...prev,
            name: data.name || '',
            email: data.email || '',
            phone: data.phone || '',
            bio: data.bio || '',
          }));
          setAvatarPreview(data.avatar ? resolveAssetUrl(data.avatar) : '');
          refreshProfile(data);
        }
      } catch (err) {
        toast.error(err.message || 'Failed to load profile');
      } finally {
        if (active) setLoading(false);
      }
    };

    loadProfile();
    return () => {
      active = false;
    };
  }, []);

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) {
      toast.error('Name and Email are required');
      return;
    }

    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('name', form.name.trim());
      fd.append('email', form.email.trim());
      fd.append('phone', form.phone.trim());
      fd.append('bio', form.bio.trim());
      if (form.newPassword.trim()) {
        fd.append('currentPassword', form.currentPassword);
        fd.append('newPassword', form.newPassword.trim());
      }
      if (avatarFile) {
        fd.append('avatar', await optimizeImageFile(avatarFile, { maxWidth: 512 }));
      }

      const res = await api.auth.updateProfile(fd);
      refreshProfile(res.data);
      setAvatarFile(null);
      if (res.data?.avatar) {
        setAvatarPreview(resolveAssetUrl(res.data.avatar));
      }
      setForm((p) => ({ ...p, currentPassword: '', newPassword: '' }));
      toast.success('Profile updated successfully!');
    } catch (err) {
      toast.error(err.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-[5px] border border-slate-200 p-8 text-center text-sm text-slate-500">
        Loading profile...
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900">Admin Profile</h2>
        <p className="text-xs sm:text-sm text-slate-500">
          View and update your administrator profile, avatar, and password.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-[5px] border border-slate-200/90 shadow-xs p-6 space-y-6"
      >
        {/* Top Profile Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-[5px] bg-emerald-100 border border-emerald-200 overflow-hidden flex items-center justify-center text-emerald-700 font-extrabold text-xl shrink-0">
              {avatarPreview ? (
                <img src={avatarPreview} alt={form.name} className="w-full h-full object-cover" />
              ) : (
                (form.name?.[0] || 'A').toUpperCase()
              )}
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">{form.name || admin?.name}</h3>
              <div className="inline-flex items-center gap-1.5 text-xs font-code text-emerald-700 font-semibold mt-0.5">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>{admin?.role || 'Admin'}</span>
              </div>
            </div>
          </div>

          <label className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-[5px] border border-dashed border-emerald-400 bg-emerald-50/60 hover:bg-emerald-50 text-xs font-bold text-emerald-700 cursor-pointer">
            <ImageIcon className="w-4 h-4" />
            <span>{avatarFile ? avatarFile.name : 'Change Photo'}</span>
            <input type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" />
          </label>
        </div>

        {/* Basic Info */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-code font-bold uppercase text-slate-700 mb-1.5">
              Full Name *
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                className="w-full pl-10 pr-4 py-2.5 rounded-[5px] border border-slate-300 text-sm focus:border-emerald-600 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-code font-bold uppercase text-slate-700 mb-1.5">
              Email Address *
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                className="w-full pl-10 pr-4 py-2.5 rounded-[5px] border border-slate-300 text-sm focus:border-emerald-600 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-code font-bold uppercase text-slate-700 mb-1.5">
              Phone Number
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                className="w-full pl-10 pr-4 py-2.5 rounded-[5px] border border-slate-300 text-sm focus:border-emerald-600 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-code font-bold uppercase text-slate-700 mb-1.5">
              Bio / Role Headline
            </label>
            <input
              type="text"
              value={form.bio}
              onChange={(e) => setForm((p) => ({ ...p, bio: e.target.value }))}
              className="w-full px-3.5 py-2.5 rounded-[5px] border border-slate-300 text-sm focus:border-emerald-600 outline-none"
            />
          </div>
        </div>

        {/* Optional Password Update */}
        <div className="pt-4 border-t border-slate-100 space-y-3">
          <h4 className="text-xs font-code font-bold uppercase text-slate-500">
            Change Password (Optional)
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                value={form.currentPassword}
                onChange={(e) => setForm((p) => ({ ...p, currentPassword: e.target.value }))}
                placeholder="Current password"
                className="w-full pl-10 pr-4 py-2.5 rounded-[5px] border border-slate-300 text-sm focus:border-emerald-600 outline-none"
              />
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                value={form.newPassword}
                onChange={(e) => setForm((p) => ({ ...p, newPassword: e.target.value }))}
                placeholder="New password (min 6 chars)"
                className="w-full pl-10 pr-4 py-2.5 rounded-[5px] border border-slate-300 text-sm focus:border-emerald-600 outline-none"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-[5px] bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold cursor-pointer disabled:opacity-60"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save Profile'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
