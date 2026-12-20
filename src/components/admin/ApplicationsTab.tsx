"use client";

import { useMemo, useState } from "react";
import { Check, Eye, HelpCircle, PauseCircle, Search, ShieldOff, X } from "lucide-react";
import { formatApiError } from "@/lib/formatApiError";
import type { TeamApplicationItem, TeamDepartment } from "@/lib/types";

interface ApplicationsTabProps {
  applications: TeamApplicationItem[];
  departments: TeamDepartment[];
  backendOrigin: string;
  onNotify: (type: "success" | "error", msg: string) => void;
  onRefresh: () => Promise<void>;
}

function resolveImg(url: string | null | undefined, backendOrigin: string) {
  if (!url) return null;
  if (url.startsWith("http://") || url.startsWith("https://") || url.startsWith("data:")) return url;
  if (url.startsWith("/uploads/")) return `${backendOrigin}${url}`;
  return url;
}

const STATUS_BADGE: Record<string, string> = {
  PENDING_APPROVAL: "bg-[#FEF7E0] text-[#B06000]",
  APPROVED: "bg-[#E6F4EA] text-[#137333]",
  REJECTED: "bg-[#FCE8E6] text-[#C5221F]",
  INFO_REQUESTED: "bg-[#E8F0FE] text-[#1967D2]",
  SUSPENDED: "bg-[#FCE8E6] text-[#C5221F]",
  DEACTIVATED: "bg-[#F1F3F4] text-[#5F6368]",
};

export function ApplicationsTab({
  applications,
  departments,
  backendOrigin,
  onNotify,
  onRefresh,
}: ApplicationsTabProps) {
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [selectedApp, setSelectedApp] = useState<TeamApplicationItem | null>(null);
  const [approveModalApp, setApproveModalApp] = useState<TeamApplicationItem | null>(null);
  const [rejectModalApp, setRejectModalApp] = useState<TeamApplicationItem | null>(null);
  const [infoModalApp, setInfoModalApp] = useState<TeamApplicationItem | null>(null);

  const [approveForm, setApproveForm] = useState({
    department_id: "",
    department_name: "",
    designation: "Team Member",
    team_role: "team_member" as "team_member" | "organizer",
    permissions: "view_resources,edit_own_profile",
    internal_notes: "",
  });
  const [rejectReason, setRejectReason] = useState("");
  const [rejectNotes, setRejectNotes] = useState("");
  const [infoMessage, setInfoMessage] = useState("");

  const filtered = useMemo(() => {
    return applications.filter((a) => {
      if (statusFilter !== "ALL" && a.status !== statusFilter) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const hay = `${a.full_name} ${a.university_email} ${a.registration_number} ${a.preferred_department}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [applications, statusFilter, search]);

  function openApprove(app: TeamApplicationItem) {
    const matchedDept = departments.find(
      (d) => d.name.toLowerCase() === app.preferred_department.toLowerCase()
    );
    setApproveForm({
      department_id: matchedDept?.id || departments[0]?.id || "",
      department_name: matchedDept?.name || app.preferred_department || "Technical Team",
      designation: app.preferred_role || "Team Member",
      team_role: "team_member",
      permissions: "view_resources,edit_own_profile",
      internal_notes: "",
    });
    setApproveModalApp(app);
  }

  async function submitApprove(e: React.FormEvent) {
    e.preventDefault();
    if (!approveModalApp) return;
    const res = await fetch(`/api/crm/team-portal/applications/${approveModalApp.id}/approve`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        department_id: approveForm.department_id || null,
        department_name: approveForm.department_name,
        designation: approveForm.designation,
        team_role: approveForm.team_role,
        permissions: approveForm.permissions.split(",").map((s) => s.trim()).filter(Boolean),
        internal_notes: approveForm.internal_notes || null,
      }),
    });
    if (res.ok) {
      setApproveModalApp(null);
      onNotify("success", "Application approved and team account activated.");
      await onRefresh();
    } else {
      const err = await res.json().catch(() => ({}));
      onNotify("error", formatApiError(err, "Failed to approve application."));
    }
  }

  async function submitReject(e: React.FormEvent) {
    e.preventDefault();
    if (!rejectModalApp) return;
    const res = await fetch(`/api/crm/team-portal/applications/${rejectModalApp.id}/reject`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reason: rejectReason, internal_notes: rejectNotes || null }),
    });
    if (res.ok) {
      setRejectModalApp(null);
      setRejectReason("");
      setRejectNotes("");
      onNotify("success", "Application rejected.");
      await onRefresh();
    } else {
      onNotify("error", "Failed to reject application.");
    }
  }

  async function submitInfoRequest(e: React.FormEvent) {
    e.preventDefault();
    if (!infoModalApp) return;
    const res = await fetch(`/api/crm/team-portal/applications/${infoModalApp.id}/request-info`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: infoMessage }),
    });
    if (res.ok) {
      setInfoModalApp(null);
      setInfoMessage("");
      onNotify("success", "Information request recorded.");
      await onRefresh();
    } else {
      onNotify("error", "Failed to request info.");
    }
  }

  async function changeState(appId: string, action: "suspend" | "deactivate" | "activate") {
    if (!confirm(`Are you sure you want to ${action} this account?`)) return;
    const res = await fetch(`/api/crm/team-portal/applications/${appId}/${action}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reason: `Admin ${action}` }),
    });
    if (res.ok) {
      onNotify("success", `Account ${action}d.`);
      await onRefresh();
    } else {
      onNotify("error", `Failed to ${action} account.`);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-wrap gap-2">
          {["ALL", "PENDING_APPROVAL", "APPROVED", "REJECTED", "INFO_REQUESTED", "SUSPENDED", "DEACTIVATED"].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold ${
                statusFilter === st
                  ? "bg-[#202124] text-white"
                  : "border border-[#DADCE0] bg-white text-[#5F6368]"
              }`}
            >
              {st.replace("_", " ")}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5F6368]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, reg no, email..."
            className="w-full rounded-full border border-[#DADCE0] bg-white py-2 pl-10 pr-4 text-sm outline-none focus:border-[#4285F4]"
          />
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[#E8EAED] bg-white shadow-2xs">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#E8EAED] bg-[#F8F9FA] text-xs uppercase text-[#5F6368]">
            <tr>
              <th className="px-4 py-3.5">Applicant</th>
              <th className="px-4 py-3.5">Reg No. & Course</th>
              <th className="px-4 py-3.5">Preferred Dept</th>
              <th className="px-4 py-3.5">Submitted</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-4 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F1F3F4]">
            {filtered.map((app) => {
              const avatar = resolveImg(app.profile_picture, backendOrigin);
              return (
                <tr key={app.id} className="hover:bg-[#F8F9FA]/60">
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-3">
                      {avatar ? (
                        <img src={avatar} alt={app.full_name} className="h-10 w-10 rounded-xl object-cover" />
                      ) : (
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#4285F4] text-xs font-bold text-white">
                          {app.full_name.slice(0, 2).toUpperCase()}
                        </div>
                      )}
                      <div>
                        <p className="font-bold text-[#202124]">{app.full_name}</p>
                        <p className="text-xs text-[#5F6368]">{app.university_email}</p>
                        <p className="text-[11px] text-[#5F6368]">{app.phone}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-xs">
                    <p className="font-mono font-bold text-[#202124]">{app.registration_number}</p>
                    <p className="text-[#5F6368]">
                      {app.course} · {app.academic_year}
                    </p>
                  </td>
                  <td className="px-4 py-3.5 text-xs font-medium">{app.preferred_department}</td>
                  <td className="px-4 py-3.5 text-xs text-[#5F6368]">
                    {new Date(app.created_at).toLocaleDateString("en-IN")}
                  </td>
                  <td className="px-4 py-3.5">
                    <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${STATUS_BADGE[app.status] || "bg-[#F1F3F4]"}`}>
                      {app.status}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setSelectedApp(app)}
                        className="rounded-lg p-1.5 text-[#5F6368] hover:bg-[#F1F3F4]"
                        title="View Full Application"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      {app.status !== "APPROVED" && (
                        <button
                          type="button"
                          onClick={() => openApprove(app)}
                          className="rounded-lg p-1.5 text-[#34A853] hover:bg-[#E6F4EA]"
                          title="Approve"
                        >
                          <Check className="h-4 w-4" />
                        </button>
                      )}
                      {app.status !== "REJECTED" && (
                        <button
                          type="button"
                          onClick={() => setRejectModalApp(app)}
                          className="rounded-lg p-1.5 text-[#EA4335] hover:bg-[#FCE8E6]"
                          title="Reject"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setInfoModalApp(app)}
                        className="rounded-lg p-1.5 text-[#4285F4] hover:bg-[#E8F0FE]"
                        title="Request Info"
                      >
                        <HelpCircle className="h-4 w-4" />
                      </button>
                      {app.status === "APPROVED" && (
                        <>
                          <button
                            type="button"
                            onClick={() => changeState(app.id, "suspend")}
                            className="rounded-lg p-1.5 text-[#B06000] hover:bg-[#FEF7E0]"
                            title="Suspend"
                          >
                            <PauseCircle className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => changeState(app.id, "deactivate")}
                            className="rounded-lg p-1.5 text-[#5F6368] hover:bg-[#F1F3F4]"
                            title="Deactivate"
                          >
                            <ShieldOff className="h-4 w-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* FULL APPLICATION DETAIL MODAL */}
      {selectedApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E8EAED] pb-4">
              <h2 className="text-lg font-bold">{selectedApp.full_name} — Application</h2>
              <button type="button" onClick={() => setSelectedApp(null)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 space-y-3 text-sm">
              <p><strong>University Email:</strong> {selectedApp.university_email}</p>
              <p><strong>Reg No:</strong> {selectedApp.registration_number} · <strong>Course:</strong> {selectedApp.course} ({selectedApp.academic_year})</p>
              <p><strong>Preferred Dept / Role:</strong> {selectedApp.preferred_department} — {selectedApp.preferred_role}</p>
              <p><strong>Skills:</strong> {selectedApp.skills}</p>
              <p><strong>Previous Experience:</strong> {selectedApp.previous_experience || "N/A"}</p>
              <p><strong>Why Join GDG LPU:</strong> {selectedApp.why_join}</p>
              <p><strong>Contribution:</strong> {selectedApp.contribution}</p>
              <p><strong>Availability:</strong> {selectedApp.availability}</p>
              {selectedApp.internal_notes && (
                <p className="rounded-xl bg-[#FEF7E0] p-3 text-xs"><strong>Internal Admin Notes:</strong> {selectedApp.internal_notes}</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* APPROVE MODAL */}
      {approveModalApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-xl">
            <h2 className="text-lg font-bold">Approve {approveModalApp.full_name}</h2>
            <form onSubmit={submitApprove} className="mt-4 space-y-3">
              <select
                value={approveForm.department_id}
                onChange={(e) => {
                  const dept = departments.find((d) => d.id === e.target.value);
                  setApproveForm({
                    ...approveForm,
                    department_id: e.target.value,
                    department_name: dept?.name || approveForm.department_name,
                  });
                }}
                className="w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
              >
                <option value="">Select Department</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
              <input
                required
                placeholder="Assigned Designation"
                value={approveForm.designation}
                onChange={(e) => setApproveForm({ ...approveForm, designation: e.target.value })}
                className="w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
              />
              <select
                value={approveForm.team_role}
                onChange={(e) => setApproveForm({ ...approveForm, team_role: e.target.value as "team_member" | "organizer" })}
                className="w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
              >
                <option value="team_member">Team Member</option>
                <option value="organizer">Organizer</option>
              </select>
              <input
                placeholder="Permissions (comma-separated)"
                value={approveForm.permissions}
                onChange={(e) => setApproveForm({ ...approveForm, permissions: e.target.value })}
                className="w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
              />
              <textarea
                rows={2}
                placeholder="Internal Admin Notes (never visible to applicant)"
                value={approveForm.internal_notes}
                onChange={(e) => setApproveForm({ ...approveForm, internal_notes: e.target.value })}
                className="w-full rounded-xl border border-[#DADCE0] p-3 text-sm"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setApproveModalApp(null)} className="rounded-full border px-4 py-2 text-xs font-bold">Cancel</button>
                <button type="submit" className="rounded-full bg-[#34A853] px-5 py-2 text-xs font-bold text-white">Approve & Activate</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* REJECT MODAL */}
      {rejectModalApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-xl">
            <h2 className="text-lg font-bold">Reject {rejectModalApp.full_name}</h2>
            <form onSubmit={submitReject} className="mt-4 space-y-3">
              <textarea
                required
                rows={3}
                placeholder="Reason for rejection (sent to applicant)"
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                className="w-full rounded-xl border border-[#DADCE0] p-3 text-sm"
              />
              <textarea
                rows={2}
                placeholder="Internal Admin Notes (private)"
                value={rejectNotes}
                onChange={(e) => setRejectNotes(e.target.value)}
                className="w-full rounded-xl border border-[#DADCE0] p-3 text-sm"
              />
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setRejectModalApp(null)} className="rounded-full border px-4 py-2 text-xs font-bold">Cancel</button>
                <button type="submit" className="rounded-full bg-[#EA4335] px-5 py-2 text-xs font-bold text-white">Reject Application</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* REQUEST INFO MODAL */}
      {infoModalApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-xl">
            <h2 className="text-lg font-bold">Request Info from {infoModalApp.full_name}</h2>
            <form onSubmit={submitInfoRequest} className="mt-4 space-y-3">
              <textarea
                required
                rows={3}
                placeholder="What additional details are needed?"
                value={infoMessage}
                onChange={(e) => setInfoMessage(e.target.value)}
                className="w-full rounded-xl border border-[#DADCE0] p-3 text-sm"
              />
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setInfoModalApp(null)} className="rounded-full border px-4 py-2 text-xs font-bold">Cancel</button>
                <button type="submit" className="rounded-full bg-[#4285F4] px-5 py-2 text-xs font-bold text-white">Send Request</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
