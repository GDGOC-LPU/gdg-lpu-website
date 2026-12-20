"use client";

import { useState } from "react";
import { KeyRound, Loader2 } from "lucide-react";
import { formatApiError } from "@/lib/formatApiError";

interface ChangePasswordCardProps {
  onSuccess?: () => void;
  onNotify?: (type: "success" | "error", text: string) => void;
}

export function ChangePasswordCard({ onSuccess, onNotify }: ChangePasswordCardProps) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function handleCancel() {
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setError(null);
    setSuccessMsg(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (!currentPassword) {
      setError("Please enter your current password.");
      return;
    }
    if (newPassword.length < 12) {
      setError("New password must be at least 12 characters long.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("New password and confirmation do not match.");
      return;
    }
    if (newPassword === currentPassword) {
      setError("New password must be different from your current password.");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          current_password: currentPassword,
          new_password: newPassword,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg = formatApiError(data, "Failed to change password.");
        setError(msg);
        onNotify?.("error", msg);
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setSuccessMsg(data.message || "Your password has been updated successfully.");
      onNotify?.("success", "Password changed successfully.");
      onSuccess?.();
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-2xl border border-[#E8EAED] bg-white p-6"
    >
      <div className="flex items-center gap-2 border-b border-[#F1F3F4] pb-3">
        <KeyRound className="h-4 w-4 text-[#EA4335]" />
        <div>
          <h3 className="text-base font-bold text-[#202124]">Password & Security</h3>
          <p className="text-xs text-[#5F6368]">
            Use at least 12 characters. Changing your password revokes other active sessions.
          </p>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-[#EA4335]/30 bg-[#FCE8E6] px-4 py-2.5 text-xs font-semibold text-[#C5221F]">
          {error}
        </div>
      )}
      {successMsg && (
        <div className="rounded-xl border border-[#34A853]/30 bg-[#E6F4EA] px-4 py-2.5 text-xs font-semibold text-[#137333]">
          {successMsg}
        </div>
      )}

      <div>
        <label className="text-xs font-bold text-[#202124]">Current Password *</label>
        <input
          type="password"
          required
          autoComplete="current-password"
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="text-xs font-bold text-[#202124]">
            New Password (min 12 chars) *
          </label>
          <input
            type="password"
            required
            minLength={12}
            autoComplete="new-password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="text-xs font-bold text-[#202124]">Confirm New Password *</label>
          <input
            type="password"
            required
            minLength={12}
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
          />
        </div>
      </div>

      <div className="flex justify-end gap-2 border-t border-[#F1F3F4] pt-4">
        <button
          type="button"
          onClick={handleCancel}
          className="rounded-full border border-[#DADCE0] px-5 py-2 text-xs font-bold text-[#5F6368] hover:bg-[#F8F9FA]"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-full bg-[#202124] px-6 py-2 text-xs font-bold text-white hover:bg-[#3C4043] disabled:opacity-60"
        >
          {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
          {saving ? "Updating..." : "Change Password"}
        </button>
      </div>
    </form>
  );
}
