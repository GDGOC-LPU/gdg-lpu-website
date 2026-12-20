"use client";

import { useCallback, useEffect, useState } from "react";
import {
  KeyRound,
  Loader2,
  Lock,
  Mail,
  RefreshCw,
  ShieldAlert,
  UserCheck,
  UserPlus,
  UserX,
  X,
} from "lucide-react";
import { formatApiError } from "@/lib/formatApiError";
import type { UserItem } from "@/lib/types";

interface SecurityLogItem {
  id: string;
  action: string;
  entity_title: string;
  actor_name: string;
  result: string;
  created_at?: string | null;
}

interface AccountSecurityPanelProps {
  users: UserItem[];
  onRefreshUsers: () => Promise<void>;
  onNotify: (type: "success" | "error", text: string) => void;
}

export function AccountSecurityPanel({
  users,
  onRefreshUsers,
  onNotify,
}: AccountSecurityPanelProps) {
  const [search, setSearch] = useState("");
  const [logs, setLogs] = useState<SecurityLogItem[]>([]);
  const [loadingLogs, setLoadingLogs] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviting, setInviting] = useState(false);
  const [inviteForm, setInviteForm] = useState({
    first_name: "",
    last_name: "",
    email: "",
    phone: "+91",
    role: "team_member",
    designation: "",
  });

  const loadLogs = useCallback(async () => {
    setLoadingLogs(true);
    try {
      const res = await fetch("/api/crm/users/security-logs");
      if (res.ok) {
        setLogs(await res.json());
      }
    } finally {
      setLoadingLogs(false);
    }
  }, []);

  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  async function runAction(
    userId: string,
    endpoint: string,
    method: "POST" | "PATCH",
    body: object | undefined,
    successText: string
  ) {
    setBusyId(userId);
    try {
      const res = await fetch(`/api/crm/users/${userId}/${endpoint}`, {
        method,
        headers: body ? { "Content-Type": "application/json" } : undefined,
        body: body ? JSON.stringify(body) : undefined,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        onNotify("error", formatApiError(data, "Action failed."));
        return;
      }
      onNotify("success", successText);
      await Promise.all([onRefreshUsers(), loadLogs()]);
    } finally {
      setBusyId(null);
    }
  }

  async function handleInvite(e: React.FormEvent) {
    e.preventDefault();
    setInviting(true);
    try {
      const res = await fetch("/api/crm/users/invite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(inviteForm),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        onNotify("error", formatApiError(data, "Failed to send invitation."));
        return;
      }
      onNotify("success", data.message || "Invitation email sent.");
      setInviteOpen(false);
      setInviteForm({
        first_name: "",
        last_name: "",
        email: "",
        phone: "+91",
        role: "team_member",
        designation: "",
      });
      await Promise.all([onRefreshUsers(), loadLogs()]);
    } finally {
      setInviting(false);
    }
  }

  const filtered = users.filter((u) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      `${u.first_name} ${u.last_name}`.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      (u.registration_number || "").toLowerCase().includes(q) ||
      u.roles.join(" ").toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-[#202124]">Account Security (Super Admin)</h3>
          <p className="text-xs text-[#5F6368]">
            Send password reset links, force resets on next login, revoke sessions, or invite users without handling plaintext passwords.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, reg no..."
            className="rounded-xl border border-[#DADCE0] bg-white px-3 py-2 text-xs"
          />
          <button
            type="button"
            onClick={() => setInviteOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#34A853] px-4 py-2 text-xs font-bold text-white hover:bg-[#137333]"
          >
            <UserPlus className="h-3.5 w-3.5" />
            Invite User
          </button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[#E8EAED] bg-white shadow-2xs">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#E8EAED] bg-[#F8F9FA] uppercase text-[#5F6368]">
            <tr>
              <th className="px-4 py-3">Account</th>
              <th className="px-4 py-3">Role & Status</th>
              <th className="px-4 py-3">Security Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F1F3F4]">
            {filtered.map((u) => (
              <tr key={u.id}>
                <td className="px-4 py-3">
                  <p className="font-bold text-[#202124]">
                    {u.first_name} {u.last_name}
                  </p>
                  <p className="text-[#5F6368]">{u.email}</p>
                  {u.registration_number && (
                    <p className="text-[11px] text-[#5F6368]">Reg: {u.registration_number}</p>
                  )}
                </td>
                <td className="px-4 py-3 space-y-1">
                  <span className="inline-block rounded-full bg-[#E8F0FE] px-2.5 py-0.5 font-bold text-[#1967D2]">
                    {u.roles.join(", ")}
                  </span>
                  <div className="flex flex-wrap gap-1">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        u.is_active
                          ? "bg-[#E6F4EA] text-[#137333]"
                          : "bg-[#FCE8E6] text-[#C5221F]"
                      }`}
                    >
                      {u.is_active ? "Active" : "Inactive"}
                    </span>
                    {u.force_password_reset && (
                      <span className="rounded-full bg-[#FEF7E0] px-2 py-0.5 text-[10px] font-bold text-[#B06000]">
                        Force Reset Pending
                      </span>
                    )}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      disabled={busyId === u.id}
                      onClick={() =>
                        runAction(
                          u.id,
                          "send-reset",
                          "POST",
                          undefined,
                          `Password reset email requested for ${u.email}.`
                        )
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-[#DADCE0] px-2.5 py-1 font-semibold text-[#202124] hover:border-[#4285F4] hover:text-[#4285F4]"
                    >
                      <Mail className="h-3 w-3" /> Send Reset
                    </button>
                    <button
                      type="button"
                      disabled={busyId === u.id}
                      onClick={() =>
                        runAction(
                          u.id,
                          "force-reset",
                          "POST",
                          { required: !u.force_password_reset },
                          u.force_password_reset
                            ? "Cleared force password reset."
                            : "Forced password reset at next login."
                        )
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-[#DADCE0] px-2.5 py-1 font-semibold text-[#B06000] hover:border-[#FBBC04]"
                    >
                      <KeyRound className="h-3 w-3" />{" "}
                      {u.force_password_reset ? "Clear Force Reset" : "Force Reset"}
                    </button>
                    <button
                      type="button"
                      disabled={busyId === u.id}
                      onClick={() =>
                        runAction(
                          u.id,
                          "revoke-sessions",
                          "POST",
                          undefined,
                          `Revoked active sessions for ${u.email}.`
                        )
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-[#DADCE0] px-2.5 py-1 font-semibold text-[#5F6368] hover:border-[#202124] hover:text-[#202124]"
                    >
                      <Lock className="h-3 w-3" /> Revoke Sessions
                    </button>
                    <button
                      type="button"
                      disabled={busyId === u.id}
                      onClick={() =>
                        runAction(
                          u.id,
                          "status",
                          "PATCH",
                          { is_active: !u.is_active },
                          u.is_active ? `Deactivated ${u.email}.` : `Activated ${u.email}.`
                        )
                      }
                      className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 font-semibold ${
                        u.is_active
                          ? "border-[#EA4335]/40 text-[#C5221F] hover:bg-[#FCE8E6]"
                          : "border-[#34A853]/40 text-[#137333] hover:bg-[#E6F4EA]"
                      }`}
                    >
                      {u.is_active ? <UserX className="h-3 w-3" /> : <UserCheck className="h-3 w-3" />}
                      {u.is_active ? "Deactivate" : "Reactivate"}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Security Audit Logs */}
      <div className="rounded-2xl border border-[#E8EAED] bg-white p-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 text-[#4285F4]" />
            <h4 className="text-sm font-bold text-[#202124]">Account Security Audit History</h4>
          </div>
          <button
            type="button"
            onClick={loadLogs}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#4285F4] hover:underline"
          >
            <RefreshCw className={`h-3 w-3 ${loadingLogs ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>
        <div className="mt-3 max-h-64 space-y-2 overflow-y-auto text-xs">
          {logs.length === 0 ? (
            <p className="text-[#5F6368]">No security audit events recorded yet.</p>
          ) : (
            logs.map((log) => (
              <div
                key={log.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#F8F9FA] px-3 py-2"
              >
                <div>
                  <span className="font-bold text-[#202124]">{log.action}</span>{" "}
                  <span className="text-[#5F6368]">→ {log.entity_title}</span>{" "}
                  <span className="text-[11px] text-[#80868B]">by {log.actor_name}</span>
                </div>
                <span className="text-[11px] text-[#5F6368]">
                  {log.created_at ? new Date(log.created_at).toLocaleString() : ""}
                </span>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Invite User Modal */}
      {inviteOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E8EAED] pb-3">
              <h3 className="text-base font-bold">Invite User (Set Own Password)</h3>
              <button type="button" onClick={() => setInviteOpen(false)}>
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleInvite} className="mt-4 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <input
                  required
                  placeholder="First Name"
                  value={inviteForm.first_name}
                  onChange={(e) => setInviteForm({ ...inviteForm, first_name: e.target.value })}
                  className="rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
                />
                <input
                  required
                  placeholder="Last Name"
                  value={inviteForm.last_name}
                  onChange={(e) => setInviteForm({ ...inviteForm, last_name: e.target.value })}
                  className="rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
                />
              </div>
              <input
                type="email"
                required
                placeholder="Email Address"
                value={inviteForm.email}
                onChange={(e) => setInviteForm({ ...inviteForm, email: e.target.value })}
                className="w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
              />
              <input
                placeholder="Phone (+91...)"
                value={inviteForm.phone}
                onChange={(e) => setInviteForm({ ...inviteForm, phone: e.target.value })}
                className="w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
              />
              <select
                value={inviteForm.role}
                onChange={(e) => setInviteForm({ ...inviteForm, role: e.target.value })}
                className="w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
              >
                <option value="team_member">Team Member</option>
                <option value="organizer">Organizer</option>
                <option value="event_manager">Event Manager</option>
                <option value="content_manager">Content Manager</option>
                <option value="admin">Admin</option>
                <option value="viewer">Viewer</option>
              </select>
              <input
                placeholder="Designation (Optional)"
                value={inviteForm.designation}
                onChange={(e) => setInviteForm({ ...inviteForm, designation: e.target.value })}
                className="w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setInviteOpen(false)}
                  className="rounded-full border border-[#DADCE0] px-4 py-2 text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={inviting}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#34A853] px-5 py-2 text-xs font-bold text-white"
                >
                  {inviting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  Send Invitation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
