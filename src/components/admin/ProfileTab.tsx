"use client";

import { useState } from "react";
import { Loader2, Save, Upload, User } from "lucide-react";
import { ChangePasswordCard } from "@/components/ChangePasswordCard";
import { formatApiError } from "@/lib/formatApiError";
import type { UserItem } from "@/lib/types";

interface ProfileTabProps {
  user: UserItem;
  backendOrigin: string;
  onUserUpdated: (updated: UserItem) => void;
  onNotify: (type: "success" | "error", text: string) => void;
}

function resolveAvatar(url: string | null | undefined, backendOrigin: string) {
  if (!url) return null;
  if (url.startsWith("http://") || url.startsWith("https://") || url.startsWith("data:")) {
    return url;
  }
  if (url.startsWith("/uploads/")) return `${backendOrigin}${url}`;
  return url;
}

export function ProfileTab({
  user,
  backendOrigin,
  onUserUpdated,
  onNotify,
}: ProfileTabProps) {
  const socials = user.socials || {};
  const [form, setForm] = useState({
    first_name: user.first_name || "",
    last_name: user.last_name || "",
    phone: user.phone || "",
    designation: user.designation || "",
    bio: user.bio || "",
    linkedin: socials.linkedin || "",
    github: socials.github || "",
    instagram: socials.instagram || "",
    twitter: socials.twitter || "",
    website: socials.website || "",
  });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(
    resolveAvatar(user.profile_picture, backendOrigin)
  );

  async function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const allowed = ["image/png", "image/jpeg", "image/jpg", "image/webp"];
    if (!allowed.includes(file.type)) {
      onNotify("error", "Unsupported file type. Use PNG, JPG, or WebP.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      onNotify("error", "Profile picture must be 5 MB or smaller.");
      return;
    }

    setPreviewUrl(URL.createObjectURL(file));
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/crm/users/me/avatar", {
        method: "POST",
        body: fd,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        onNotify("error", formatApiError(data, "Failed to upload profile picture."));
        return;
      }
      onUserUpdated(data as UserItem);
      setPreviewUrl(resolveAvatar(data.profile_picture, backendOrigin));
      onNotify("success", "Profile picture updated.");
    } finally {
      setUploading(false);
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/crm/users/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          first_name: form.first_name.trim(),
          last_name: form.last_name.trim(),
          phone: form.phone.trim(),
          designation: form.designation.trim() || null,
          bio: form.bio.trim() || null,
          socials: {
            linkedin: form.linkedin.trim() || null,
            github: form.github.trim() || null,
            instagram: form.instagram.trim() || null,
            twitter: form.twitter.trim() || null,
            website: form.website.trim() || null,
          },
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        onNotify("error", formatApiError(data, "Failed to update profile."));
        return;
      }
      onUserUpdated(data as UserItem);
      onNotify("success", "Profile updated successfully.");
    } finally {
      setSaving(false);
    }
  }

  const initials = `${user.first_name?.[0] || ""}${user.last_name?.[0] || ""}`.toUpperCase() || "U";

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="rounded-2xl border border-[#E8EAED] bg-white p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            {previewUrl ? (
              <img
                src={previewUrl}
                alt={`${user.first_name} ${user.last_name}`}
                className="h-20 w-20 rounded-2xl border-2 border-[#FBBC04] object-cover shadow-xs"
              />
            ) : (
              <div className="flex h-20 w-20 items-center justify-center rounded-2xl border-2 border-[#FBBC04] bg-[#4285F4] text-2xl font-bold text-white">
                {initials}
              </div>
            )}
            <div>
              <h2 className="text-lg font-bold text-[#202124]">
                {user.first_name} {user.last_name}
              </h2>
              <p className="text-xs text-[#5F6368]">{user.email}</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {(user.roles || []).map((r) => (
                  <span
                    key={r}
                    className="rounded-full bg-[#E8F0FE] px-2.5 py-0.5 text-[11px] font-bold text-[#1967D2]"
                  >
                    {r}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#DADCE0] bg-[#F8F9FA] px-4 py-2 text-xs font-bold text-[#202124] transition-colors hover:border-[#4285F4] hover:text-[#4285F4]">
            {uploading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Upload className="h-4 w-4" />
            )}
            {uploading ? "Uploading..." : "Change Profile Photo"}
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              disabled={uploading}
              onChange={handleAvatarChange}
            />
          </label>
        </div>
      </div>

      <form
        onSubmit={handleSave}
        className="space-y-4 rounded-2xl border border-[#E8EAED] bg-white p-6"
      >
        <div className="flex items-center gap-2 border-b border-[#F1F3F4] pb-3">
          <User className="h-4 w-4 text-[#4285F4]" />
          <h3 className="text-base font-bold text-[#202124]">Personal & Public Profile Details</h3>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-xs font-bold text-[#202124]">First Name *</label>
            <input
              required
              value={form.first_name}
              onChange={(e) => setForm({ ...form, first_name: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-[#202124]">Last Name *</label>
            <input
              required
              value={form.last_name}
              onChange={(e) => setForm({ ...form, last_name: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-[#202124]">Phone (with country code) *</label>
            <input
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+919876543210"
              className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-[#202124]">Designation / Role Title</label>
            <input
              value={form.designation}
              onChange={(e) => setForm({ ...form, designation: e.target.value })}
              placeholder="e.g. GDG on Campus Organizer"
              className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="text-xs font-bold text-[#202124]">Bio</label>
          <textarea
            rows={3}
            value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
            placeholder="Tell the community about yourself..."
            className="mt-1 w-full rounded-xl border border-[#DADCE0] p-3 text-sm"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-xs font-bold text-[#202124]">LinkedIn URL</label>
            <input
              type="url"
              value={form.linkedin}
              onChange={(e) => setForm({ ...form, linkedin: e.target.value })}
              placeholder="https://linkedin.com/in/..."
              className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-[#202124]">GitHub URL</label>
            <input
              type="url"
              value={form.github}
              onChange={(e) => setForm({ ...form, github: e.target.value })}
              placeholder="https://github.com/..."
              className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-[#202124]">Portfolio / Website URL</label>
            <input
              type="url"
              value={form.website}
              onChange={(e) => setForm({ ...form, website: e.target.value })}
              placeholder="https://..."
              className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-[#202124]">Instagram URL</label>
            <input
              type="url"
              value={form.instagram}
              onChange={(e) => setForm({ ...form, instagram: e.target.value })}
              placeholder="https://instagram.com/..."
              className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="flex justify-end border-t border-[#F1F3F4] pt-4">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-full bg-[#4285F4] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#1967D2] disabled:opacity-60"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            {saving ? "Saving..." : "Save Profile"}
          </button>
        </div>
      </form>

      <ChangePasswordCard
        onNotify={onNotify}
        onSuccess={() => onUserUpdated({ ...user, force_password_reset: false })}
      />
    </div>
  );
}
