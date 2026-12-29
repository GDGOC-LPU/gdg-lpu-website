"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  Award,
  BarChart3,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Edit3,
  Eye,
  EyeOff,
  FileText,
  FolderKanban,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  Menu,
  Plus,
  Search,
  Settings,
  Shield,
  Trash2,
  Upload,
  User,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import type {
  AnnouncementItem,
  AuditLogItem,
  DashboardOverview,
  EventItem,
  OrganiserItem,
  ProjectItem,
  ResourceItem,
  SiteContent,
  TeamApplicationItem,
  TeamDepartment,
  TeamMember,
  UserItem,
} from "@/lib/types";
import { DEFAULT_SITE_CONTENT } from "@/lib/api";
import { formatIsoInTimezone, toIsoFromTimezone } from "@/lib/eventTime";
import { formatApiError } from "@/lib/formatApiError";
import { EventPublicView } from "@/components/EventPublicView";
import { AccountSecurityPanel } from "./AccountSecurityPanel";
import { ApplicationsTab } from "./ApplicationsTab";
import { BulkMailTab } from "./BulkMailTab";
import { CertificatesTab } from "./CertificatesTab";
import { EventAnalyticsPanel } from "./EventAnalyticsPanel";
import { EventModal, type EventFormState } from "./EventModal";
import { ProfileTab } from "./ProfileTab";
import { RecruitmentTab } from "./RecruitmentTab";
import { SiteCmsTab } from "./SiteCmsTab";

type TabId = "overview" | "recruitment" | "applications" | "events" | "certificates" | "organisers" | "team" | "cms" | "bulk_mail" | "users" | "security" | "audit" | "profile";

const TAB_TO_HREF: Record<TabId, string> = {
  overview: "/organizer",
  recruitment: "/organizer/recruitment",
  applications: "/organizer/applications",
  events: "/organizer/events",
  certificates: "/organizer/certificates",
  organisers: "/organizer/organisers",
  team: "/organizer/team",
  cms: "/organizer/cms",
  bulk_mail: "/organizer/bulk-mail",
  users: "/organizer/users",
  security: "/organizer/security",
  audit: "/organizer/audit",
  profile: "/organizer/profile",
};

function pathnameToTab(pathname: string | null): TabId | null {
  if (!pathname || !pathname.startsWith("/organizer")) return null;
  const rest = pathname.slice("/organizer".length).replace(/^\/+/, "");
  if (!rest || rest.startsWith("overview")) return "overview";
  const seg = rest.split("/")[0]?.toLowerCase();
  const map: Record<string, TabId> = {
    recruitment: "recruitment",
    applications: "applications",
    events: "events",
    certificates: "certificates",
    organisers: "organisers",
    organizers: "organisers",
    team: "team",
    cms: "cms",
    "bulk-mail": "bulk_mail",
    bulk_mail: "bulk_mail",
    users: "users",
    security: "security",
    audit: "audit",
    profile: "profile",
  };
  return map[seg] || null;
}

interface CrmDashboardProps {
  initialUser: UserItem;
  backendOrigin: string;
  initialTab?: TabId;
}

function resolveImg(url: string | null | undefined, backendOrigin: string) {
  if (!url) return null;
  if (url.startsWith("http://") || url.startsWith("https://") || url.startsWith("data:")) return url;
  if (url.startsWith("/uploads/")) return `${backendOrigin}${url}`;
  return url;
}

export function CrmDashboard({ initialUser, backendOrigin, initialTab = "overview" }: CrmDashboardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [currentUser, setCurrentUser] = useState<UserItem>(initialUser);
  const currentAvatarUrl = resolveImg(currentUser.profile_picture, backendOrigin);
  const [activeTab, setActiveTab] = useState<TabId>(initialTab);

  useEffect(() => {
    const resolved = pathnameToTab(pathname);
    if (resolved && resolved !== activeTab) {
      setActiveTab(resolved);
    }
  }, [pathname, activeTab]);

  const navigateToTab = useCallback(
    (tab: TabId) => {
      setActiveTab(tab);
      setSidebarOpen(false);
      const href = TAB_TO_HREF[tab];
      if (pathname !== href) {
        router.push(href);
      }
    },
    [pathname, router]
  );
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const [overview, setOverview] = useState<DashboardOverview | null>(null);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [organisers, setOrganisers] = useState<OrganiserItem[]>([]);
  const [departments, setDepartments] = useState<TeamDepartment[]>([]);
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [resources, setResources] = useState<ResourceItem[]>([]);
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>([]);
  const [siteContent, setSiteContent] = useState<SiteContent>(DEFAULT_SITE_CONTENT);
  const [users, setUsers] = useState<UserItem[]>([]);
  const [applications, setApplications] = useState<TeamApplicationItem[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([]);
  const [manualUserModal, setManualUserModal] = useState(false);
  const [manualUserForm, setManualUserForm] = useState({
    first_name: "",
    last_name: "",
    email: "",
    phone: "+91",
    password: "",
    account_type: "team_member" as "organizer" | "team_member",
    role: "team_member" as "admin" | "organizer" | "event_manager" | "content_manager" | "team_member",
    department_id: "",
    department_name: "",
    designation: "Team Member",
    registration_number: "",
    initial_status: "APPROVED" as "APPROVED" | "PENDING_APPROVAL",
    is_active: true,
  });

  // Event modal state
  const [eventModalOpen, setEventModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<EventItem | null>(null);
  const [previewEvent, setPreviewEvent] = useState<EventItem | null>(null);
  const [eventsSubView, setEventsSubView] = useState<"list" | "analytics">("list");
  const [eventSearch, setEventSearch] = useState("");
  const [eventForm, setEventForm] = useState<EventFormState>({
    title: "",
    short_description: "",
    full_description: "",
    start_date: "",
    start_time: "10:00",
    end_date: "",
    end_time: "12:00",
    timezone: "Asia/Kolkata",
    venue: "",
    location_details: "",
    category: "Workshop",
    tags: "",
    what_you_will_learn: "",
    speaker_name: "",
    speaker_role: "",
    registration_url: "",
    status: "draft",
    publication_status: "draft",
    is_featured: false,
    banner_focal_point: "50% 50%",
    organiser_ids: [],
    assigned_team_member_ids: [],
  });
  const [eventCoverFile, setEventCoverFile] = useState<File | null>(null);
  const [eventCoverPreview, setEventCoverPreview] = useState<string | null>(null);

  // Organiser modal state
  const [orgModalOpen, setOrgModalOpen] = useState(false);
  const [editingOrg, setEditingOrg] = useState<OrganiserItem | null>(null);
  const [orgSearch, setOrgSearch] = useState("");
  const [memberSearch, setMemberSearch] = useState("");
  const [userSearch, setUserSearch] = useState("");
  const [pickerUserSearch, setPickerUserSearch] = useState("");
  const [orgForm, setOrgForm] = useState({
    user_id: "",
    full_name: "",
    role: "",
    bio: "",
    department: "",
    github_url: "",
    linkedin_url: "",
    instagram_url: "",
    twitter_url: "",
    website_url: "",
    display_order: 0,
    is_active: true,
    is_visible: true,
  });
  const [orgAvatarFile, setOrgAvatarFile] = useState<File | null>(null);
  const [orgAvatarPreview, setOrgAvatarPreview] = useState<string | null>(null);

  // Team modal state
  const [memberModalOpen, setMemberModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<TeamMember | null>(null);
  const [newDeptName, setNewDeptName] = useState("");
  const [memberForm, setMemberForm] = useState({
    user_id: "",
    full_name: "",
    designation: "",
    department_id: "",
    bio: "",
    linkedin_url: "",
    github_url: "",
    instagram_url: "",
    twitter_url: "",
    display_order: 0,
    is_active: true,
    is_visible: true,
  });
  const [memberAvatarFile, setMemberAvatarFile] = useState<File | null>(null);
  const [memberAvatarPreview, setMemberAvatarPreview] = useState<string | null>(null);

  const roles = useMemo(() => currentUser.roles || [], [currentUser.roles]);
  const perms = useMemo(() => currentUser.permissions || [], [currentUser.permissions]);
  const isStrictSuperAdmin = roles.includes("super_admin");
  const isSuperAdmin = roles.includes("super_admin") || roles.includes("admin");
  const canManageEvents =
    isSuperAdmin || roles.includes("organizer") || roles.includes("event_manager") || perms.includes("manage_events") || perms.includes("view_analytics");
  const canManageContent =
    isSuperAdmin || roles.includes("organizer") || roles.includes("content_manager") || perms.includes("manage_content");
  const canManageTeam = isSuperAdmin || roles.includes("organizer") || perms.includes("manage_team");
  const canManageRecruitment = isSuperAdmin || roles.includes("organizer") || perms.includes("manage_recruitment");
  const canSendBulkMail = isSuperAdmin || roles.includes("organizer") || perms.includes("send_bulk_mail");

  const notify = useCallback((type: "success" | "error", message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4000);
  }, []);

  const loadAllData = useCallback(async () => {
    try {
      const [ovRes, evRes, orgRes, deptRes, memRes, projRes, resRes, annRes, siteRes] =
        await Promise.all([
          fetch("/api/crm/cms/dashboard/overview"),
          fetch("/api/crm/events/admin/all"),
          fetch("/api/crm/organisers/admin/all"),
          fetch("/api/crm/team/departments"),
          fetch("/api/crm/team/members/admin/all"),
          fetch("/api/crm/cms/projects/admin/all"),
          fetch("/api/crm/cms/resources/admin/all"),
          fetch("/api/crm/cms/announcements/admin/all"),
          fetch("/api/crm/cms/site-content"),
        ]);

      if (ovRes.ok) setOverview(await ovRes.json());
      if (evRes.ok) setEvents(await evRes.json());
      if (orgRes.ok) setOrganisers(await orgRes.json());
      if (deptRes.ok) setDepartments(await deptRes.json());
      if (memRes.ok) setMembers(await memRes.json());
      if (projRes.ok) setProjects(await projRes.json());
      if (resRes.ok) setResources(await resRes.json());
      if (annRes.ok) setAnnouncements(await annRes.json());
      if (siteRes.ok) setSiteContent(await siteRes.json());

      if (isSuperAdmin || roles.includes("organizer")) {
        const [uRes, appRes, logRes] = await Promise.all([
          fetch("/api/crm/users"),
          fetch("/api/crm/team-portal/applications"),
          fetch("/api/crm/team-portal/audit-logs"),
        ]);
        if (uRes.ok) {
          const data = await uRes.json();
          setUsers(data.users || []);
        } else {
          const err = await uRes.json().catch(() => ({}));
          notify("error", formatApiError(err, "Failed to load users list."));
        }
        if (appRes.ok) setApplications(await appRes.json());
        if (logRes.ok) setAuditLogs(await logRes.json());
      }
    } catch {
      notify("error", "Failed to load CRM data from backend.");
    }
  }, [isSuperAdmin, notify, roles]);

  useEffect(() => {
    loadAllData();
  }, [loadAllData]);

  function validateImageFile(file: File): boolean {
    const allowed = ["image/png", "image/jpeg", "image/jpg", "image/webp"];
    if (!allowed.includes(file.type)) {
      notify("error", "Unsupported file type. Use PNG, JPG, or WebP.");
      return false;
    }
    if (file.size > 5 * 1024 * 1024) {
      notify("error", "Image must be 5 MB or smaller.");
      return false;
    }
    return true;
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  async function submitManualUser(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/crm/team-portal/users/manual", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(manualUserForm),
    });
    if (res.ok) {
      setManualUserModal(false);
      notify("success", "Account created.");
      await loadAllData();
    } else {
      const err = await res.json().catch(() => ({}));
      notify("error", formatApiError(err, "Failed to create user."));
    }
  }

  // Event handlers
  function openCreateEvent() {
    setEditingEvent(null);
    const today = new Date().toISOString().slice(0, 10);
    setEventForm({
      title: "",
      short_description: "",
      full_description: "",
      start_date: today,
      start_time: "10:00",
      end_date: today,
      end_time: "12:00",
      timezone: "Asia/Kolkata",
      venue: "",
      location_details: "",
      category: "Workshop",
      tags: "",
      what_you_will_learn: "",
      speaker_name: "",
      speaker_role: "",
      registration_url: "",
      status: "draft",
      publication_status: "draft",
      is_featured: false,
      banner_focal_point: "50% 50%",
      organiser_ids: [],
      assigned_team_member_ids: [],
    });
    setEventCoverFile(null);
    setEventCoverPreview(null);
    setEventModalOpen(true);
  }

  function openEditEvent(ev: EventItem) {
    setEditingEvent(ev);
    const tz = ev.timezone || "Asia/Kolkata";
    const startParts = formatIsoInTimezone(ev.start_datetime, tz);
    const endParts = formatIsoInTimezone(ev.end_datetime, tz);
    setEventForm({
      title: ev.title,
      short_description: ev.short_description,
      full_description: ev.full_description,
      start_date: startParts.date,
      start_time: startParts.time || "10:00",
      end_date: endParts.date,
      end_time: endParts.time || "12:00",
      timezone: tz,
      venue: ev.venue,
      location_details: ev.location_details || "",
      category: ev.category,
      tags: ev.tags.join(", "),
      what_you_will_learn: ev.what_you_will_learn.join("\n"),
      speaker_name: ev.speakers[0]?.name || "",
      speaker_role: ev.speakers[0]?.role || "",
      registration_url: ev.registration_url || "",
      status: ev.status,
      publication_status: ev.publication_status,
      is_featured: ev.is_featured,
      banner_focal_point: ev.banner_focal_point || "50% 50%",
      organiser_ids: ev.organiser_ids || [],
      assigned_team_member_ids: ev.assigned_team_member_ids || [],
    });
    setEventCoverFile(null);
    setEventCoverPreview(resolveImg(ev.cover_image_url, backendOrigin));
    setEventModalOpen(true);
  }

  async function submitEvent(e: React.FormEvent) {
    e.preventDefault();
    const tz = eventForm.timezone || "Asia/Kolkata";
    const startIso = toIsoFromTimezone(eventForm.start_date, eventForm.start_time || "00:00", tz);
    const endIso = eventForm.end_date
      ? toIsoFromTimezone(eventForm.end_date, eventForm.end_time || eventForm.start_time || "23:59", tz)
      : null;
    const payload = {
      title: eventForm.title,
      short_description: eventForm.short_description,
      full_description: eventForm.full_description,
      start_datetime: startIso,
      end_datetime: endIso,
      timezone: eventForm.timezone || "Asia/Kolkata",
      venue: eventForm.venue,
      location_details: eventForm.location_details || null,
      category: eventForm.category,
      tags: eventForm.tags.split(",").map((s) => s.trim()).filter(Boolean),
      what_you_will_learn: eventForm.what_you_will_learn.split("\n").map((s) => s.trim()).filter(Boolean),
      speakers: eventForm.speaker_name
        ? [{ name: eventForm.speaker_name, role: eventForm.speaker_role || null }]
        : [],
      organiser_ids: eventForm.organiser_ids,
      assigned_team_member_ids: eventForm.assigned_team_member_ids,
      registration_url: eventForm.registration_url || null,
      status: eventForm.status,
      publication_status: eventForm.publication_status,
      is_featured: eventForm.is_featured,
      banner_focal_point: eventForm.banner_focal_point || "50% 50%",
    };

    const url = editingEvent ? `/api/crm/events/${editingEvent.id}` : "/api/crm/events";
    const method = editingEvent ? "PATCH" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      notify("error", formatApiError(err, "Failed to save event."));
      return;
    }

    const saved: EventItem = await res.json();
    if (eventCoverFile) {
      const fd = new FormData();
      fd.append("file", eventCoverFile);
      await fetch(`/api/crm/events/${saved.id}/cover`, { method: "POST", body: fd });
    }

    setEventModalOpen(false);
    notify("success", editingEvent ? "Event updated." : "Event created.");
    await loadAllData();
  }

  async function togglePublishEvent(ev: EventItem) {
    const nextPub = ev.publication_status === "published" ? "draft" : "published";
    const nextStatus = nextPub === "published" && ev.status === "draft" ? "published" : ev.status;
    const res = await fetch(`/api/crm/events/${ev.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ publication_status: nextPub, status: nextStatus }),
    });
    if (res.ok) {
      notify("success", nextPub === "published" ? "Event published to website." : "Event moved to draft.");
      await loadAllData();
    }
  }

  async function deleteEvent(id: string) {
    if (!confirm("Delete this event permanently?")) return;
    const res = await fetch(`/api/crm/events/${id}`, { method: "DELETE" });
    if (res.ok) {
      notify("success", "Event deleted.");
      await loadAllData();
    }
  }

  // Organiser handlers
  function openCreateOrg() {
    setEditingOrg(null);
    setPickerUserSearch("");
    setOrgForm({
      user_id: "",
      full_name: "",
      role: "",
      bio: "",
      department: "",
      github_url: "",
      linkedin_url: "",
      instagram_url: "",
      twitter_url: "",
      website_url: "",
      display_order: organisers.length,
      is_active: true,
      is_visible: true,
    });
    setOrgAvatarFile(null);
    setOrgAvatarPreview(null);
    setOrgModalOpen(true);
  }

  function openEditOrg(org: OrganiserItem) {
    setEditingOrg(org);
    setOrgForm({
      user_id: "",
      full_name: org.full_name,
      role: org.role,
      bio: org.bio || "",
      department: org.department || "",
      github_url: org.github_url || "",
      linkedin_url: org.linkedin_url || "",
      instagram_url: org.instagram_url || "",
      twitter_url: org.twitter_url || "",
      website_url: org.website_url || "",
      display_order: org.display_order,
      is_active: org.is_active,
      is_visible: org.is_visible,
    });
    setOrgAvatarFile(null);
    setOrgAvatarPreview(resolveImg(org.profile_picture, backendOrigin));
    setOrgModalOpen(true);
  }

  async function submitOrganiser(e: React.FormEvent) {
    e.preventDefault();
    const url = editingOrg ? `/api/crm/organisers/${editingOrg.id}` : "/api/crm/organisers";
    const method = editingOrg ? "PATCH" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...orgForm,
        user_id: orgForm.user_id || undefined,
      }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      if (res.status === 401) {
        notify("error", "Session expired. Please sign in again.");
        router.push("/login");
        return;
      }
      notify("error", formatApiError(err, "Failed to save organiser."));
      return;
    }
    const saved: OrganiserItem = await res.json();
    if (orgAvatarFile) {
      const fd = new FormData();
      fd.append("file", orgAvatarFile);
      await fetch(`/api/crm/organisers/${saved.id}/avatar`, { method: "POST", body: fd });
    }
    setOrgModalOpen(false);
    notify("success", editingOrg ? "Organiser updated." : "Organiser added.");
    await loadAllData();
  }

  async function deleteOrganiser(id: string) {
    if (!confirm("Remove this organiser?")) return;
    const res = await fetch(`/api/crm/organisers/${id}`, { method: "DELETE" });
    if (res.ok) {
      notify("success", "Organiser removed.");
      await loadAllData();
    }
  }

  // Team & department handlers
  async function createDepartment(e: React.FormEvent) {
    e.preventDefault();
    if (!newDeptName.trim()) return;
    const res = await fetch("/api/crm/team/departments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newDeptName.trim(), display_order: departments.length + 1 }),
    });
    if (res.ok) {
      setNewDeptName("");
      notify("success", "Department created.");
      await loadAllData();
    } else {
      notify("error", "Department already exists or failed.");
    }
  }

  async function deleteDepartment(id: string) {
    if (!confirm("Delete this department?")) return;
    const res = await fetch(`/api/crm/team/departments/${id}`, { method: "DELETE" });
    if (res.ok) {
      notify("success", "Department deleted.");
      await loadAllData();
    }
  }

  function openCreateMember() {
    setEditingMember(null);
    setPickerUserSearch("");
    setMemberForm({
      user_id: "",
      full_name: "",
      designation: "",
      department_id: departments[0]?.id || "",
      bio: "",
      linkedin_url: "",
      github_url: "",
      instagram_url: "",
      twitter_url: "",
      display_order: members.length,
      is_active: true,
      is_visible: true,
    });
    setMemberAvatarFile(null);
    setMemberAvatarPreview(null);
    setMemberModalOpen(true);
  }

  function openEditMember(m: TeamMember) {
    setEditingMember(m);
    setMemberForm({
      user_id: "",
      full_name: m.full_name,
      designation: m.designation,
      department_id: m.department_id || "",
      bio: m.bio || "",
      linkedin_url: m.linkedin_url || "",
      github_url: m.github_url || "",
      instagram_url: m.instagram_url || "",
      twitter_url: m.twitter_url || "",
      display_order: m.display_order,
      is_active: m.is_active,
      is_visible: m.is_visible,
    });
    setMemberAvatarFile(null);
    setMemberAvatarPreview(resolveImg(m.profile_picture, backendOrigin));
    setMemberModalOpen(true);
  }

  async function submitMember(e: React.FormEvent) {
    e.preventDefault();
    const url = editingMember ? `/api/crm/team/members/${editingMember.id}` : "/api/crm/team/members";
    const method = editingMember ? "PATCH" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...memberForm,
        user_id: memberForm.user_id || undefined,
      }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      if (res.status === 401) {
        notify("error", "Session expired. Please sign in again.");
        router.push("/login");
        return;
      }
      notify("error", formatApiError(err, "Failed to save team member."));
      return;
    }
    const saved: TeamMember = await res.json();
    if (memberAvatarFile) {
      const fd = new FormData();
      fd.append("file", memberAvatarFile);
      await fetch(`/api/crm/team/members/${saved.id}/avatar`, { method: "POST", body: fd });
    }
    setMemberModalOpen(false);
    notify("success", editingMember ? "Team member updated." : "Team member added.");
    await loadAllData();
  }

  async function deleteMember(id: string) {
    if (!confirm("Remove this team member?")) return;
    const res = await fetch(`/api/crm/team/members/${id}`, { method: "DELETE" });
    if (res.ok) {
      notify("success", "Team member removed.");
      await loadAllData();
    }
  }

  async function toggleMemberVisibility(m: TeamMember) {
    const nextVisible = !m.is_visible;
    const res = await fetch(`/api/crm/team/members/${m.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_visible: nextVisible }),
    });
    if (res.ok) {
      notify("success", nextVisible ? `${m.full_name} is now visible on /our-team.` : `${m.full_name} is now hidden from /our-team.`);
      await loadAllData();
    } else {
      const err = await res.json().catch(() => ({}));
      notify("error", formatApiError(err, "Failed to update visibility."));
    }
  }

  const [accessModalUser, setAccessModalUser] = useState<UserItem | null>(null);
  const [accessRole, setAccessRole] = useState<string>("attendee");
  const [accessPerms, setAccessPerms] = useState<string[]>([]);
  const [savingAccess, setSavingAccess] = useState(false);

  async function updateUserRole(userId: string, role: string, permissions?: string[]) {
    const res = await fetch(`/api/crm/users/${userId}/roles`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(permissions ? { roles: [role], permissions } : { roles: [role] }),
    });
    if (res.ok) {
      notify("success", "User access & role updated.");
      await loadAllData();
      return true;
    } else {
      const err = await res.json().catch(() => ({}));
      notify("error", formatApiError(err, "Unable to update user role."));
      return false;
    }
  }

  function openAccessModal(u: UserItem) {
    setAccessModalUser(u);
    setAccessRole(u.roles[0] || "attendee");
    setAccessPerms(u.permissions || []);
  }

  async function saveAccessModal(e: React.FormEvent) {
    e.preventDefault();
    if (!accessModalUser) return;
    setSavingAccess(true);
    try {
      const ok = await updateUserRole(accessModalUser.id, accessRole, accessPerms);
      if (ok) setAccessModalUser(null);
    } finally {
      setSavingAccess(false);
    }
  }

  const filteredEvents = useMemo(() => {
    if (!eventSearch.trim()) return events;
    const q = eventSearch.trim().toLowerCase();
    return events.filter((e) =>
      `${e.title} ${e.venue} ${e.category}`.toLowerCase().includes(q)
    );
  }, [events, eventSearch]);

  const navItems: { id: TabId; label: string; icon: typeof LayoutDashboard; show?: boolean }[] = [
    { id: "overview", label: "Overview", icon: LayoutDashboard, show: true },
    { id: "recruitment", label: "Recruitment", icon: UserCheck, show: canManageRecruitment },
    { id: "applications", label: "Team Signups", icon: ClipboardList, show: canManageTeam || canManageRecruitment },
    { id: "events", label: "Events", icon: Calendar, show: true },
    { id: "certificates", label: "Certificates", icon: Award, show: canManageEvents },
    { id: "organisers", label: "Organisers", icon: UserCheck, show: true },
    { id: "team", label: "Team & Departments", icon: Users, show: true },
    { id: "cms", label: "Website Content", icon: FileText, show: true },
    { id: "bulk_mail", label: "Bulk Mail", icon: Mail, show: canSendBulkMail },
    { id: "users", label: "Users & Roles", icon: Shield, show: isSuperAdmin },
    { id: "security", label: "Account Security", icon: Lock, show: isStrictSuperAdmin },
    { id: "audit", label: "Audit Logs", icon: Activity, show: isSuperAdmin || roles.includes("organizer") },
    { id: "profile", label: "My Profile", icon: User, show: true },
  ];

  return (
    <div className="flex min-h-screen bg-[#F8F9FA] text-[#202124]">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 transform border-r border-[#E8EAED] bg-white transition-transform lg:static lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-[#E8EAED] px-5">
          <Link href="/" className="flex items-center gap-2.5">
            <Image
              src="/brand/gdg-lpu-logo.png"
              alt="GDG LPU"
              width={140}
              height={32}
              style={{ width: "auto" }}
              className="h-7 object-contain"
            />
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1 text-[#5F6368] lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="space-y-1 p-4 pb-28 overflow-y-auto max-h-[calc(100vh-11rem)]">
          {navItems
            .filter((i) => i.show)
            .map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              const href = TAB_TO_HREF[item.id];
              return (
                <Link
                  key={item.id}
                  href={href}
                  onClick={(e) => {
                    e.preventDefault();
                    navigateToTab(item.id);
                  }}
                  className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                    active
                      ? "bg-[#E8F0FE] text-[#1967D2]"
                      : "text-[#5F6368] hover:bg-[#F8F9FA] hover:text-[#202124]"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 border-t border-[#E8EAED] p-4">
          <Link
            href="/"
            className="mb-2 flex w-full items-center justify-center gap-2 rounded-xl border border-[#DADCE0] px-3 py-2 text-xs font-bold text-[#202124] hover:bg-[#F8F9FA]"
          >
            <Eye className="h-3.5 w-3.5" />
            View Public Site
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#FCE8E6] px-3 py-2 text-xs font-bold text-[#C5221F] hover:bg-[#F9D7D4]"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex flex-1 flex-col min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#E8EAED] bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-[#5F6368] hover:bg-[#F8F9FA] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <p className="text-[11px] font-medium text-[#5F6368]">
                <Link href="/organizer" className="hover:underline">Organizer CRM</Link>
                {activeTab !== "overview" && (
                  <> / <span className="text-[#202124]">{navItems.find((n) => n.id === activeTab)?.label || activeTab}</span></>
                )}
              </p>
              <h1 className="text-base font-bold sm:text-lg">
                {navItems.find((n) => n.id === activeTab)?.label || activeTab}
              </h1>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigateToTab("profile")}
            title="Edit My Profile"
            className="flex items-center gap-3 rounded-xl px-2 py-1 text-right transition-colors hover:bg-[#F8F9FA]"
          >
            <div>
              <p className="text-xs font-bold text-[#202124]">
                {currentUser.first_name} {currentUser.last_name}
              </p>
              <p className="text-[11px] text-[#5F6368]">{roles.join(", ")}</p>
            </div>
            {currentAvatarUrl ? (
              <img
                src={currentAvatarUrl}
                alt={`${currentUser.first_name} ${currentUser.last_name}`}
                className="h-9 w-9 rounded-full border border-[#FBBC04] object-cover"
              />
            ) : (
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#4285F4] text-xs font-bold text-white">
                {(currentUser.first_name?.[0] || "A").toUpperCase()}
              </span>
            )}
          </button>
        </header>

        {toast && (
          <div
            className={`fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-2xl px-4 py-3 text-xs font-bold text-white shadow-lg ${
              toast.type === "success" ? "bg-[#34A853]" : "bg-[#EA4335]"
            }`}
          >
            <CheckCircle2 className="h-4 w-4" />
            {toast.message}
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {currentUser.force_password_reset && (
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#FBBC04] bg-[#FEF7E0] px-5 py-4 text-xs text-[#B06000]">
              <span className="font-bold">
                Security Notice: A Super Admin requires you to update your password before accessing the CRM.
              </span>
              {activeTab !== "profile" && (
                <button
                  type="button"
                  onClick={() => navigateToTab("profile")}
                  className="rounded-full bg-[#B06000] px-4 py-1.5 font-bold text-white"
                >
                  Change Password Now
                </button>
              )}
            </div>
          )}
          {/* FORCE PASSWORD RESET LOCK */}
          {currentUser.force_password_reset ? (
            <ProfileTab
              user={currentUser}
              backendOrigin={backendOrigin}
              onUserUpdated={setCurrentUser}
              onNotify={notify}
            />
          ) : (
            <>
          {/* OVERVIEW TAB */}
          {activeTab === "overview" && (
            <div className="space-y-8">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  { label: "Pending Applications", value: overview?.pending_applications ?? 0, color: "border-t-[#FBBC04]" },
                  { label: "Approved Applications", value: overview?.approved_applications ?? 0, color: "border-t-[#34A853]" },
                  { label: "Rejected Applications", value: overview?.rejected_applications ?? 0, color: "border-t-[#EA4335]" },
                  { label: "Total Organisers", value: overview?.total_organisers ?? 0, color: "border-t-[#4285F4]" },
                  { label: "Active Team Members", value: overview?.total_team_members ?? 0, color: "border-t-[#34A853]" },
                  { label: "Upcoming Events", value: overview?.upcoming_events ?? 0, color: "border-t-[#4285F4]" },
                  { label: "Past Events", value: overview?.past_events ?? 0, color: "border-t-[#5F6368]" },
                  { label: "Total Events", value: overview?.total_events ?? 0, color: "border-t-[#FBBC04]" },
                ].map((m) => (
                  <div
                    key={m.label}
                    className={`rounded-2xl border border-[#E8EAED] border-t-4 ${m.color} bg-white p-5 shadow-2xs`}
                  >
                    <p className="text-2xl font-bold text-[#202124]">{m.value}</p>
                    <p className="mt-1 text-xs font-medium text-[#5F6368]">{m.label}</p>
                  </div>
                ))}
              </div>

              <div className="rounded-2xl border border-[#E8EAED] bg-white p-6 shadow-2xs">
                <h2 className="text-base font-bold text-[#202124]">Quick Shortcuts</h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  {canManageEvents && (
                    <button
                      type="button"
                      onClick={() => {
                        navigateToTab("events");
                        openCreateEvent();
                      }}
                      className="flex items-center justify-between rounded-xl border border-[#E8EAED] px-4 py-3 text-left text-sm font-semibold hover:border-[#4285F4]"
                    >
                      <span>Create New Event</span>
                      <Plus className="h-4 w-4 text-[#4285F4]" />
                    </button>
                  )}
                  {canManageTeam && (
                    <button
                      type="button"
                      onClick={() => {
                        navigateToTab("organisers");
                        openCreateOrg();
                      }}
                      className="flex items-center justify-between rounded-xl border border-[#E8EAED] px-4 py-3 text-left text-sm font-semibold hover:border-[#34A853]"
                    >
                      <span>Add Organiser</span>
                      <UserCheck className="h-4 w-4 text-[#34A853]" />
                    </button>
                  )}
                  {canManageContent && (
                    <button
                      type="button"
                      onClick={() => navigateToTab("cms")}
                      className="flex items-center justify-between rounded-xl border border-[#E8EAED] px-4 py-3 text-left text-sm font-semibold hover:border-[#FBBC04]"
                    >
                      <span>Update Website Content</span>
                      <Settings className="h-4 w-4 text-[#FBBC04]" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* CERTIFICATES TAB */}
          {activeTab === "certificates" && canManageEvents && (
            <CertificatesTab
              events={events}
              onNotify={(msg, isErr) => notify(isErr ? "error" : "success", msg)}
            />
          )}

          {/* RECRUITMENT TAB */}
          {activeTab === "recruitment" && canManageRecruitment && (
            <RecruitmentTab
              departments={departments}
              onNotify={notify}
              onRefreshAll={loadAllData}
            />
          )}

          {/* APPLICATIONS TAB */}
          {activeTab === "applications" && canManageRecruitment && (
            <ApplicationsTab
              applications={applications}
              departments={departments}
              backendOrigin={backendOrigin}
              onNotify={notify}
              onRefresh={loadAllData}
            />
          )}

          {/* EVENTS TAB */}
          {activeTab === "events" && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8EAED] pb-3">
                <div className="inline-flex rounded-full border border-[#DADCE0] bg-white p-1">
                  <button
                    type="button"
                    onClick={() => setEventsSubView("list")}
                    className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition-colors ${
                      eventsSubView === "list"
                        ? "bg-[#4285F4] text-white"
                        : "text-[#5F6368] hover:text-[#202124]"
                    }`}
                  >
                    <Calendar className="h-3.5 w-3.5" />
                    Events List
                  </button>
                  <button
                    type="button"
                    onClick={() => setEventsSubView("analytics")}
                    className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition-colors ${
                      eventsSubView === "analytics"
                        ? "bg-[#4285F4] text-white"
                        : "text-[#5F6368] hover:text-[#202124]"
                    }`}
                  >
                    <BarChart3 className="h-3.5 w-3.5" />
                    Event Analytics
                  </button>
                </div>
                {canManageEvents && eventsSubView === "list" && (
                  <button
                    type="button"
                    onClick={openCreateEvent}
                    className="inline-flex items-center gap-2 rounded-full bg-[#4285F4] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#1967D2]"
                  >
                    <Plus className="h-4 w-4" />
                    Create Event
                  </button>
                )}
              </div>

              {eventsSubView === "analytics" ? (
                <EventAnalyticsPanel backendOrigin={backendOrigin} />
              ) : (
                <>
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div className="relative w-full sm:w-80">
                      <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5F6368]" />
                      <input
                        type="search"
                        placeholder="Search events..."
                        value={eventSearch}
                        onChange={(e) => setEventSearch(e.target.value)}
                        className="w-full rounded-full border border-[#DADCE0] bg-white py-2 pl-10 pr-4 text-sm outline-none focus:border-[#4285F4]"
                      />
                    </div>
                  </div>

              <div className="overflow-x-auto rounded-2xl border border-[#E8EAED] bg-white shadow-2xs">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-[#E8EAED] bg-[#F8F9FA] text-xs uppercase text-[#5F6368]">
                    <tr>
                      <th className="px-5 py-3.5">Event</th>
                      <th className="px-5 py-3.5">Category</th>
                      <th className="px-5 py-3.5">Date</th>
                      <th className="px-5 py-3.5">Status</th>
                      <th className="px-5 py-3.5">Publication</th>
                      <th className="px-5 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1F3F4]">
                    {filteredEvents.map((ev) => (
                      <tr key={ev.id} className="hover:bg-[#F8F9FA]/60">
                        <td className="px-5 py-4">
                          <p className="font-bold text-[#202124]">{ev.title}</p>
                          <p className="text-xs text-[#5F6368]">{ev.venue}</p>
                        </td>
                        <td className="px-5 py-4 text-xs font-medium">{ev.category}</td>
                        <td className="px-5 py-4 text-xs text-[#5F6368]">
                          {new Date(ev.start_datetime).toLocaleDateString("en-IN")}
                        </td>
                        <td className="px-5 py-4">
                          <span className="rounded-full bg-[#F1F3F4] px-2.5 py-1 text-[11px] font-semibold capitalize">
                            {ev.status}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <button
                            type="button"
                            disabled={!canManageEvents}
                            onClick={() => togglePublishEvent(ev)}
                            className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                              ev.publication_status === "published"
                                ? "bg-[#E6F4EA] text-[#137333]"
                                : "bg-[#FEF7E0] text-[#B06000]"
                            }`}
                          >
                            {ev.publication_status}
                          </button>
                        </td>
                        <td className="px-5 py-4 text-right">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => setPreviewEvent(ev)}
                              className="rounded-lg p-1.5 text-[#5F6368] hover:bg-[#F1F3F4]"
                              title="Preview"
                            >
                              <Eye className="h-4 w-4" />
                            </button>
                            {canManageEvents && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => openEditEvent(ev)}
                                  className="rounded-lg p-1.5 text-[#4285F4] hover:bg-[#E8F0FE]"
                                  title="Edit"
                                >
                                  <Edit3 className="h-4 w-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => deleteEvent(ev.id)}
                                  className="rounded-lg p-1.5 text-[#EA4335] hover:bg-[#FCE8E6]"
                                  title="Delete"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
                </>
              )}

            </div>
          )}

          {/* ORGANISERS TAB */}
          {activeTab === "organisers" && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-bold">Chapter Organisers</h2>
                <div className="flex flex-wrap items-center gap-3">
                  <div className="relative">
                    <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#5F6368]" />
                    <input
                      value={orgSearch}
                      onChange={(e) => setOrgSearch(e.target.value)}
                      placeholder="Search organisers..."
                      className="rounded-xl border border-[#DADCE0] bg-white py-2 pl-9 pr-3 text-xs"
                    />
                  </div>
                  {canManageTeam && (
                    <button
                      type="button"
                      onClick={openCreateOrg}
                      className="inline-flex items-center gap-2 rounded-full bg-[#4285F4] px-5 py-2.5 text-xs font-bold text-white"
                    >
                      <Plus className="h-4 w-4" /> Add Organiser
                    </button>
                  )}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {organisers
                  .filter((org) => {
                    const q = orgSearch.trim().toLowerCase();
                    if (!q) return true;
                    return (
                      org.full_name.toLowerCase().includes(q) ||
                      org.role.toLowerCase().includes(q) ||
                      (org.department || "").toLowerCase().includes(q)
                    );
                  })
                  .map((org) => {
                  const avatar = resolveImg(org.profile_picture, backendOrigin);
                  return (
                    <div
                      key={org.id}
                      className="rounded-2xl border border-[#E8EAED] bg-white p-5 shadow-2xs"
                    >
                      <div className="flex items-center gap-3">
                        {avatar ? (
                          <img
                            src={avatar}
                            alt={org.full_name}
                            className="h-14 w-14 rounded-xl object-cover"
                          />
                        ) : (
                          <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-[#4285F4] text-sm font-bold text-white">
                            {org.full_name.slice(0, 2).toUpperCase()}
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-bold">{org.full_name}</p>
                          <p className="truncate text-xs font-semibold text-[#4285F4]">{org.role}</p>
                          <p className="text-[11px] text-[#5F6368]">
                            Order: {org.display_order} · {org.is_visible ? "Visible" : "Hidden"}
                          </p>
                        </div>
                      </div>
                      {canManageTeam && (
                        <div className="mt-4 flex justify-end gap-2 border-t border-[#F1F3F4] pt-3">
                          <button
                            type="button"
                            onClick={() => openEditOrg(org)}
                            className="rounded-lg px-3 py-1.5 text-xs font-bold text-[#4285F4] hover:bg-[#E8F0FE]"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteOrganiser(org.id)}
                            className="rounded-lg px-3 py-1.5 text-xs font-bold text-[#EA4335] hover:bg-[#FCE8E6]"
                          >
                            Remove
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TEAM & DEPARTMENTS TAB */}
          {activeTab === "team" && (
            <div className="space-y-8">
              <div className="rounded-2xl border border-[#E8EAED] bg-white p-6 shadow-2xs">
                <h2 className="text-base font-bold">Departments / Teams</h2>
                {canManageTeam && (
                  <form onSubmit={createDepartment} className="mt-3 flex gap-3">
                    <input
                      type="text"
                      value={newDeptName}
                      onChange={(e) => setNewDeptName(e.target.value)}
                      placeholder="New department name (e.g., AI/ML Team)"
                      className="flex-1 rounded-xl border border-[#DADCE0] px-4 py-2 text-sm"
                    />
                    <button
                      type="submit"
                      className="rounded-xl bg-[#202124] px-5 py-2 text-xs font-bold text-white"
                    >
                      Add Department
                    </button>
                  </form>
                )}
                <div className="mt-4 flex flex-wrap gap-2">
                  {departments.map((d) => (
                    <div
                      key={d.id}
                      className="inline-flex items-center gap-2 rounded-full border border-[#E8EAED] bg-[#F8F9FA] px-4 py-1.5 text-xs font-semibold"
                    >
                      <span>{d.name}</span>
                      {canManageTeam && (
                        <button
                          type="button"
                          onClick={() => deleteDepartment(d.id)}
                          className="text-[#EA4335] hover:opacity-75"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-lg font-bold">Team Members</h2>
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="relative">
                      <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#5F6368]" />
                      <input
                        value={memberSearch}
                        onChange={(e) => setMemberSearch(e.target.value)}
                        placeholder="Search team members..."
                        className="rounded-xl border border-[#DADCE0] bg-white py-2 pl-9 pr-3 text-xs"
                      />
                    </div>
                    {canManageTeam && (
                      <button
                        type="button"
                        onClick={openCreateMember}
                        className="inline-flex items-center gap-2 rounded-full bg-[#34A853] px-5 py-2.5 text-xs font-bold text-white"
                      >
                        <Plus className="h-4 w-4" /> Add Team Member
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {members
                    .filter((m) => {
                      const q = memberSearch.trim().toLowerCase();
                      if (!q) return true;
                      return (
                        m.full_name.toLowerCase().includes(q) ||
                        m.designation.toLowerCase().includes(q) ||
                        (m.department_name || "").toLowerCase().includes(q)
                      );
                    })
                    .map((m) => {
                    const avatar = resolveImg(m.profile_picture, backendOrigin);
                    return (
                      <div
                        key={m.id}
                        className="rounded-2xl border border-[#E8EAED] bg-white p-5 shadow-2xs"
                      >
                        <div className="flex items-center gap-3">
                          {avatar ? (
                            <img
                              src={avatar}
                              alt={m.full_name}
                              className="h-14 w-14 rounded-xl object-cover"
                            />
                          ) : (
                            <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-[#34A853] text-sm font-bold text-white">
                              {m.full_name.slice(0, 2).toUpperCase()}
                            </div>
                          )}
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-bold">{m.full_name}</p>
                            <p className="truncate text-xs font-semibold text-[#34A853]">
                              {m.designation}
                            </p>
                            <p className="truncate text-[11px] text-[#5F6368]">
                              {m.department_name || "Unassigned"} · {m.is_visible ? "Visible" : "Hidden"}
                            </p>
                          </div>
                        </div>
                        {canManageTeam && (
                          <div className="mt-4 flex flex-wrap justify-end gap-2 border-t border-[#F1F3F4] pt-3">
                            <button
                              type="button"
                              onClick={() => toggleMemberVisibility(m)}
                              className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold ${
                                m.is_visible
                                  ? "text-[#5F6368] hover:bg-[#F1F3F4]"
                                  : "text-[#34A853] hover:bg-[#E6F4EA]"
                              }`}
                              title={m.is_visible ? "Hide from /our-team" : "Show on /our-team"}
                            >
                              {m.is_visible ? (
                                <>
                                  <EyeOff className="h-3.5 w-3.5" />
                                  Hide
                                </>
                              ) : (
                                <>
                                  <Eye className="h-3.5 w-3.5" />
                                  Show
                                </>
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => openEditMember(m)}
                              className="rounded-lg px-3 py-1.5 text-xs font-bold text-[#4285F4] hover:bg-[#E8F0FE]"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteMember(m.id)}
                              className="rounded-lg px-3 py-1.5 text-xs font-bold text-[#EA4335] hover:bg-[#FCE8E6]"
                            >
                              Remove
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* WEBSITE CONTENT CMS TAB */}
          {activeTab === "cms" && (
            <SiteCmsTab
              key={JSON.stringify(siteContent)}
              siteContent={siteContent}
              announcements={announcements}
              projects={projects}
              resources={resources}
              canEditContent={canManageContent}
              onNotify={notify}
              onRefresh={loadAllData}
            />
          )}

          {/* MY PROFILE TAB */}
          {activeTab === "profile" && (
            <ProfileTab
              user={currentUser}
              backendOrigin={backendOrigin}
              onUserUpdated={setCurrentUser}
              onNotify={notify}
            />
          )}

          {/* BULK MAIL TAB */}
          {activeTab === "bulk_mail" && (isSuperAdmin || roles.includes("organizer")) && (
            <BulkMailTab departments={departments} onNotify={notify} />
          )}

          {/* USERS & RBAC TAB */}
          {activeTab === "users" && isSuperAdmin && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-bold">Users & Role Management</h2>
                <div className="flex flex-wrap items-center gap-3">
                  <div className="relative">
                    <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#5F6368]" />
                    <input
                      value={userSearch}
                      onChange={(e) => setUserSearch(e.target.value)}
                      placeholder="Search registered users..."
                      className="rounded-xl border border-[#DADCE0] bg-white py-2 pl-9 pr-3 text-xs"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setManualUserModal(true)}
                    className="inline-flex items-center gap-2 rounded-full bg-[#4285F4] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#1967D2]"
                  >
                    <Plus className="h-4 w-4" />
                    Add User
                  </button>
                </div>
              </div>
              <div className="overflow-x-auto rounded-2xl border border-[#E8EAED] bg-white shadow-2xs">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-[#E8EAED] bg-[#F8F9FA] text-xs uppercase text-[#5F6368]">
                    <tr>
                      <th className="px-5 py-3.5">User</th>
                      <th className="px-5 py-3.5">Contact & Bio</th>
                      <th className="px-5 py-3.5">Current Role</th>
                      <th className="px-5 py-3.5">Assign Role</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1F3F4]">
                    {users
                      .filter((u) => {
                        const q = userSearch.trim().toLowerCase();
                        if (!q) return true;
                        return (
                          `${u.first_name} ${u.last_name}`.toLowerCase().includes(q) ||
                          u.email.toLowerCase().includes(q) ||
                          (u.designation || "").toLowerCase().includes(q) ||
                          u.roles.join(" ").toLowerCase().includes(q)
                        );
                      })
                      .map((u) => {
                        const uAvatar = resolveImg(u.profile_picture, backendOrigin);
                        return (
                      <tr key={u.id}>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            {uAvatar ? (
                              <img
                                src={uAvatar}
                                alt={`${u.first_name} ${u.last_name}`}
                                className="h-10 w-10 rounded-full border border-[#FBBC04] object-cover"
                              />
                            ) : (
                              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#E8F0FE] text-xs font-bold text-[#1967D2]">
                                {(u.first_name?.[0] || "U").toUpperCase()}
                              </span>
                            )}
                            <div>
                              <p className="font-bold">
                                {u.first_name} {u.last_name}
                              </p>
                              {u.designation && (
                                <p className="text-[11px] font-semibold text-[#4285F4]">
                                  {u.designation}
                                </p>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-4 text-xs text-[#5F6368]">
                          <p className="font-medium text-[#202124]">{u.email}</p>
                          <p>{u.phone}</p>
                          {u.bio && <p className="mt-1 line-clamp-1 max-w-xs text-[11px]">{u.bio}</p>}
                        </td>
                        <td className="px-5 py-4">
                          <span className="rounded-full bg-[#E8F0FE] px-3 py-1 text-xs font-bold text-[#1967D2]">
                            {u.roles.join(", ")}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex flex-wrap items-center gap-2">
                            <select
                              value={u.roles[0] || "attendee"}
                              onChange={(e) => updateUserRole(u.id, e.target.value)}
                              className="rounded-xl border border-[#DADCE0] px-3 py-1.5 text-xs"
                            >
                              {isStrictSuperAdmin && <option value="super_admin">Super Admin</option>}
                              <option value="admin">Admin</option>
                              <option value="organizer">Organizer</option>
                              <option value="event_manager">Event Manager</option>
                              <option value="content_manager">Content Manager</option>
                              <option value="team_member">Team Member</option>
                              <option value="attendee">Community Member (Public User)</option>
                              <option value="viewer">Viewer</option>
                            </select>
                            <button
                              type="button"
                              onClick={() => openAccessModal(u)}
                              className="rounded-xl border border-[#DADCE0] bg-white px-3 py-1.5 text-xs font-bold text-[#4285F4] hover:border-[#4285F4]"
                            >
                              Access
                            </button>
                          </div>
                        </td>
                      </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ACCOUNT SECURITY TAB (SUPER ADMIN ONLY) */}
          {activeTab === "security" && isStrictSuperAdmin && (
            <AccountSecurityPanel
              users={users}
              onRefreshUsers={loadAllData}
              onNotify={notify}
            />
          )}

          {/* AUDIT LOGS TAB */}
          {activeTab === "audit" && canManageRecruitment && (
            <div className="overflow-x-auto rounded-2xl border border-[#E8EAED] bg-white shadow-2xs">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#E8EAED] bg-[#F8F9FA] text-xs uppercase text-[#5F6368]">
                  <tr>
                    <th className="px-5 py-3.5">Timestamp</th>
                    <th className="px-5 py-3.5">Actor</th>
                    <th className="px-5 py-3.5">Action</th>
                    <th className="px-5 py-3.5">Target</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F3F4]">
                  {auditLogs.map((log) => (
                    <tr key={log.id}>
                      <td className="px-5 py-3.5 text-xs text-[#5F6368]">
                        {log.created_at ? new Date(log.created_at).toLocaleString("en-IN") : ""}
                      </td>
                      <td className="px-5 py-3.5 text-xs font-bold">{log.actor_name}</td>
                      <td className="px-5 py-3.5 text-xs font-mono">{log.action}</td>
                      <td className="px-5 py-3.5 text-xs">
                        {log.target_type}: <strong>{log.target_label}</strong>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
            </>
          )}
        </main>
      </div>

      {/* EVENT CREATE/EDIT MODAL */}
      {accessModalUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#202124]">
                Manage Portal Access
              </h2>
              <button type="button" onClick={() => setAccessModalUser(null)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-1 text-xs text-[#5F6368]">
              {accessModalUser.first_name} {accessModalUser.last_name} ({accessModalUser.email})
            </p>
            <form onSubmit={saveAccessModal} className="mt-4 space-y-4">
              <div>
                <label className="text-xs font-bold text-[#202124]">Portal Role</label>
                <select
                  value={accessRole}
                  onChange={(e) => setAccessRole(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
                >
                  {isStrictSuperAdmin && <option value="super_admin">Super Admin (Full Control)</option>}
                  <option value="admin">Admin (Organizer CRM)</option>
                  <option value="organizer">Organizer (Organizer CRM)</option>
                  <option value="event_manager">Event Manager (Events &amp; Analytics)</option>
                  <option value="content_manager">Content Manager (Website CMS)</option>
                  <option value="team_member">Team Member (Team Portal)</option>
                  <option value="attendee">Community Member (Public Portal)</option>
                  <option value="viewer">Viewer (Read-Only)</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-[#202124]">Granular Feature Access</label>
                <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
                  {[
                    { id: "manage_events", label: "Manage Events" },
                    { id: "manage_recruitment", label: "Manage Recruitment" },
                    { id: "manage_team", label: "Manage Team" },
                    { id: "manage_content", label: "Manage Website CMS" },
                    { id: "send_bulk_mail", label: "Send Bulk Mail" },
                    { id: "view_analytics", label: "View Analytics" },
                  ].map((perm) => {
                    const checked = accessPerms.includes(perm.id);
                    return (
                      <label key={perm.id} className="flex items-center gap-2 rounded-xl border border-[#E8EAED] px-3 py-2">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            setAccessPerms((prev) =>
                              checked ? prev.filter((x) => x !== perm.id) : [...prev, perm.id]
                            )
                          }
                          className="accent-[#4285F4]"
                        />
                        <span>{perm.label}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAccessModalUser(null)}
                  className="rounded-full border border-[#DADCE0] px-4 py-2 text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingAccess}
                  className="rounded-full bg-[#4285F4] px-5 py-2 text-xs font-bold text-white hover:bg-[#1967D2] disabled:opacity-60"
                >
                  {savingAccess ? "Saving..." : "Save Access"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {eventModalOpen && (
        <EventModal
          editingEvent={editingEvent}
          form={eventForm}
          setForm={setEventForm}
          members={members}
          organisers={organisers}
          coverPreview={eventCoverPreview}
          onCoverConfirmed={(file, previewUrl) => {
            setEventCoverFile(file);
            setEventCoverPreview(previewUrl);
          }}
          validateImageFile={validateImageFile}
          onClose={() => setEventModalOpen(false)}
          onSubmit={submitEvent}
          backendOrigin={backendOrigin}
        />
      )}

      {/* EVENT PREVIEW MODAL */}
      {previewEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-3xl bg-[#F8F9FA] p-4 shadow-xl sm:p-6">
            <div className="mb-4 flex items-center justify-between">
              <span className="rounded-full bg-[#E8F0FE] px-3 py-1 text-xs font-bold text-[#1967D2]">
                Public Event Page Preview
              </span>
              <button type="button" onClick={() => setPreviewEvent(null)}>
                <X className="h-5 w-5 text-[#5F6368]" />
              </button>
            </div>
            <EventPublicView
              isPreview
              event={{
                ...previewEvent,
                cover_image_url: resolveImg(previewEvent.cover_image_url, backendOrigin),
              }}
            />
          </div>
        </div>
      )}

      {/* ORGANISER MODAL */}
      {orgModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E8EAED] pb-4">
              <h2 className="text-lg font-bold">
                {editingOrg ? "Edit Organiser" : "Add Organiser"}
              </h2>
              <button type="button" onClick={() => setOrgModalOpen(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={submitOrganiser} className="mt-5 space-y-3">
              {!editingOrg && users.length > 0 && (
                <div className="space-y-2 rounded-2xl border border-[#E8EAED] bg-[#F8F9FA] p-3">
                  <label className="text-xs font-bold text-[#5F6368]">
                    Search & Select Registered User from DB (auto-fills all details & assigns organizer role)
                  </label>
                  <input
                    value={pickerUserSearch}
                    onChange={(e) => setPickerUserSearch(e.target.value)}
                    placeholder="Search user by name or email..."
                    className="w-full rounded-xl border border-[#DADCE0] bg-white px-3 py-2 text-xs"
                  />
                  <select
                    value={orgForm.user_id}
                    onChange={(e) => {
                      const uid = e.target.value;
                      const picked = users.find((u) => u.id === uid);
                      if (!picked) {
                        setOrgForm({ ...orgForm, user_id: "" });
                        return;
                      }
                      const socials = (picked.socials || {}) as Record<string, string | undefined>;
                      setOrgForm({
                        ...orgForm,
                        user_id: picked.id,
                        full_name: `${picked.first_name} ${picked.last_name}`.trim(),
                        role: picked.designation || orgForm.role || "Organizer",
                        bio: picked.bio || orgForm.bio,
                        linkedin_url: socials.linkedin || orgForm.linkedin_url,
                        github_url: socials.github || orgForm.github_url,
                        instagram_url: socials.instagram || orgForm.instagram_url,
                        twitter_url: socials.twitter || orgForm.twitter_url,
                        website_url: socials.website || orgForm.website_url,
                      });
                      if (picked.profile_picture) {
                        setOrgAvatarPreview(resolveImg(picked.profile_picture, backendOrigin));
                      }
                    }}
                    className="w-full rounded-xl border border-[#DADCE0] bg-white px-3 py-2 text-sm"
                  >
                    <option value="">-- Or enter manually below --</option>
                    {users
                      .filter((u) => {
                        const q = pickerUserSearch.trim().toLowerCase();
                        if (!q) return true;
                        return (
                          `${u.first_name} ${u.last_name}`.toLowerCase().includes(q) ||
                          u.email.toLowerCase().includes(q)
                        );
                      })
                      .map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.first_name} {u.last_name} ({u.email})
                        </option>
                      ))}
                  </select>
                </div>
              )}
              <input
                required
                placeholder="Full Name"
                value={orgForm.full_name}
                onChange={(e) => setOrgForm({ ...orgForm, full_name: e.target.value })}
                className="w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
              />
              <input
                required
                placeholder="Role / Designation"
                value={orgForm.role}
                onChange={(e) => setOrgForm({ ...orgForm, role: e.target.value })}
                className="w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
              />
              <textarea
                rows={2}
                placeholder="Short Bio"
                value={orgForm.bio}
                onChange={(e) => setOrgForm({ ...orgForm, bio: e.target.value })}
                className="w-full rounded-xl border border-[#DADCE0] p-3 text-sm"
              />
              <div className="grid grid-cols-3 gap-3">
                <input
                  placeholder="LinkedIn URL"
                  value={orgForm.linkedin_url}
                  onChange={(e) => setOrgForm({ ...orgForm, linkedin_url: e.target.value })}
                  className="w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
                />
                <input
                  placeholder="GitHub URL"
                  value={orgForm.github_url}
                  onChange={(e) => setOrgForm({ ...orgForm, github_url: e.target.value })}
                  className="w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
                />
                <input
                  placeholder="Instagram URL"
                  value={orgForm.instagram_url}
                  onChange={(e) => setOrgForm({ ...orgForm, instagram_url: e.target.value })}
                  className="w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="number"
                  placeholder="Display Order"
                  value={orgForm.display_order}
                  onChange={(e) =>
                    setOrgForm({ ...orgForm, display_order: Number(e.target.value) })
                  }
                  className="w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
                />
                <label className="flex items-center gap-2 text-xs font-bold">
                  <input
                    type="checkbox"
                    checked={orgForm.is_visible}
                    onChange={(e) => setOrgForm({ ...orgForm, is_visible: e.target.checked })}
                  />
                  Visible on Public Site
                </label>
              </div>
              <div className="flex items-center gap-4">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#DADCE0] px-4 py-2 text-xs font-bold">
                  <Upload className="h-4 w-4" />
                  Profile Photo
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file && validateImageFile(file)) {
                        setOrgAvatarFile(file);
                        setOrgAvatarPreview(URL.createObjectURL(file));
                      }
                    }}
                  />
                </label>
                {orgAvatarPreview && (
                  <img
                    src={orgAvatarPreview}
                    alt="Preview"
                    className="h-12 w-12 rounded-xl object-cover"
                  />
                )}
              </div>
              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setOrgModalOpen(false)}
                  className="rounded-full border border-[#DADCE0] px-5 py-2 text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-full bg-[#4285F4] px-6 py-2 text-xs font-bold text-white"
                >
                  Save Organiser
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* TEAM MEMBER MODAL */}
      {memberModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E8EAED] pb-4">
              <h2 className="text-lg font-bold">
                {editingMember ? "Edit Team Member" : "Add Team Member"}
              </h2>
              <button type="button" onClick={() => setMemberModalOpen(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={submitMember} className="mt-5 space-y-3">
              {!editingMember && users.length > 0 && (
                <div className="space-y-2 rounded-2xl border border-[#E8EAED] bg-[#F8F9FA] p-3">
                  <label className="text-xs font-bold text-[#5F6368]">
                    Search & Select Registered User from DB (auto-fills all details & assigns role)
                  </label>
                  <input
                    value={pickerUserSearch}
                    onChange={(e) => setPickerUserSearch(e.target.value)}
                    placeholder="Search user by name or email..."
                    className="w-full rounded-xl border border-[#DADCE0] bg-white px-3 py-2 text-xs"
                  />
                  <select
                    value={memberForm.user_id}
                    onChange={(e) => {
                      const uid = e.target.value;
                      const picked = users.find((u) => u.id === uid);
                      if (!picked) {
                        setMemberForm({ ...memberForm, user_id: "" });
                        return;
                      }
                      const socials = (picked.socials || {}) as Record<string, string | undefined>;
                      setMemberForm({
                        ...memberForm,
                        user_id: picked.id,
                        full_name: `${picked.first_name} ${picked.last_name}`.trim(),
                        designation: picked.designation || memberForm.designation || "Team Member",
                        bio: picked.bio || memberForm.bio,
                        linkedin_url: socials.linkedin || memberForm.linkedin_url,
                        github_url: socials.github || memberForm.github_url,
                        instagram_url: socials.instagram || memberForm.instagram_url,
                        twitter_url: socials.twitter || memberForm.twitter_url,
                      });
                      if (picked.profile_picture) {
                        setMemberAvatarPreview(resolveImg(picked.profile_picture, backendOrigin));
                      }
                    }}
                    className="w-full rounded-xl border border-[#DADCE0] bg-white px-3 py-2 text-sm"
                  >
                    <option value="">-- Or enter manually below --</option>
                    {users
                      .filter((u) => {
                        const q = pickerUserSearch.trim().toLowerCase();
                        if (!q) return true;
                        return (
                          `${u.first_name} ${u.last_name}`.toLowerCase().includes(q) ||
                          u.email.toLowerCase().includes(q)
                        );
                      })
                      .map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.first_name} {u.last_name} ({u.email})
                        </option>
                      ))}
                  </select>
                </div>
              )}
              <input
                required
                placeholder="Full Name"
                value={memberForm.full_name}
                onChange={(e) => setMemberForm({ ...memberForm, full_name: e.target.value })}
                className="w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
              />
              <input
                required
                placeholder="Designation"
                value={memberForm.designation}
                onChange={(e) => setMemberForm({ ...memberForm, designation: e.target.value })}
                className="w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
              />
              <select
                value={memberForm.department_id}
                onChange={(e) => setMemberForm({ ...memberForm, department_id: e.target.value })}
                className="w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
              >
                <option value="">Select Department</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
              <textarea
                rows={2}
                placeholder="Short Bio"
                value={memberForm.bio}
                onChange={(e) => setMemberForm({ ...memberForm, bio: e.target.value })}
                className="w-full rounded-xl border border-[#DADCE0] p-3 text-sm"
              />
              <div className="grid grid-cols-3 gap-3">
                <input
                  placeholder="LinkedIn URL"
                  value={memberForm.linkedin_url}
                  onChange={(e) => setMemberForm({ ...memberForm, linkedin_url: e.target.value })}
                  className="w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
                />
                <input
                  placeholder="GitHub URL"
                  value={memberForm.github_url}
                  onChange={(e) => setMemberForm({ ...memberForm, github_url: e.target.value })}
                  className="w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
                />
                <input
                  placeholder="Instagram URL"
                  value={memberForm.instagram_url}
                  onChange={(e) => setMemberForm({ ...memberForm, instagram_url: e.target.value })}
                  className="w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
                />
              </div>
              <div className="flex items-center gap-4">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#DADCE0] px-4 py-2 text-xs font-bold">
                  <Upload className="h-4 w-4" />
                  Profile Photo
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file && validateImageFile(file)) {
                        setMemberAvatarFile(file);
                        setMemberAvatarPreview(URL.createObjectURL(file));
                      }
                    }}
                  />
                </label>
                {memberAvatarPreview && (
                  <img
                    src={memberAvatarPreview}
                    alt="Preview"
                    className="h-12 w-12 rounded-xl object-cover"
                  />
                )}
              </div>
              <label className="flex items-center gap-2 text-xs font-semibold text-[#202124]">
                <input
                  type="checkbox"
                  checked={memberForm.is_visible}
                  onChange={(e) => setMemberForm({ ...memberForm, is_visible: e.target.checked })}
                />
                Visible on /our-team (Public Site)
              </label>
              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setMemberModalOpen(false)}
                  className="rounded-full border border-[#DADCE0] px-5 py-2 text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-full bg-[#34A853] px-6 py-2 text-xs font-bold text-white"
                >
                  Save Member
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* MANUAL USER CREATION MODAL */}
      {manualUserModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E8EAED] pb-4">
              <h2 className="text-lg font-bold">Add Organizer or Team Member</h2>
              <button type="button" onClick={() => setManualUserModal(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={submitManualUser} className="mt-4 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <input
                  required
                  placeholder="First Name"
                  value={manualUserForm.first_name}
                  onChange={(e) => setManualUserForm({ ...manualUserForm, first_name: e.target.value })}
                  className="rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
                />
                <input
                  required
                  placeholder="Last Name"
                  value={manualUserForm.last_name}
                  onChange={(e) => setManualUserForm({ ...manualUserForm, last_name: e.target.value })}
                  className="rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
                />
              </div>
              <input
                type="email"
                required
                placeholder="Email"
                value={manualUserForm.email}
                onChange={(e) => setManualUserForm({ ...manualUserForm, email: e.target.value })}
                className="w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  required
                  placeholder="Phone (+91...)"
                  value={manualUserForm.phone}
                  onChange={(e) => setManualUserForm({ ...manualUserForm, phone: e.target.value })}
                  className="rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
                />
                <input
                  type="password"
                  required
                  minLength={12}
                  placeholder="Initial Password (min 12 chars)"
                  value={manualUserForm.password}
                  onChange={(e) => setManualUserForm({ ...manualUserForm, password: e.target.value })}
                  className="rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={manualUserForm.account_type}
                  onChange={(e) =>
                    setManualUserForm({
                      ...manualUserForm,
                      account_type: e.target.value as "organizer" | "team_member",
                      role: e.target.value === "organizer" ? "organizer" : "team_member",
                    })
                  }
                  className="rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
                >
                  <option value="team_member">Team Member</option>
                  <option value="organizer">Organizer</option>
                </select>
                <select
                  value={manualUserForm.role}
                  onChange={(e) =>
                    setManualUserForm({
                      ...manualUserForm,
                      role: e.target.value as typeof manualUserForm.role,
                    })
                  }
                  className="rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
                >
                  <option value="team_member">Team Member</option>
                  <option value="organizer">Organizer</option>
                  <option value="event_manager">Event Manager</option>
                  <option value="content_manager">Content Manager</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={manualUserForm.department_id}
                  onChange={(e) => {
                    const dept = departments.find((d) => d.id === e.target.value);
                    setManualUserForm({
                      ...manualUserForm,
                      department_id: e.target.value,
                      department_name: dept?.name || "",
                    });
                  }}
                  className="rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
                >
                  <option value="">Select Department</option>
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>
                <input
                  placeholder="Designation"
                  value={manualUserForm.designation}
                  onChange={(e) => setManualUserForm({ ...manualUserForm, designation: e.target.value })}
                  className="rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
                />
              </div>
              <select
                value={manualUserForm.initial_status}
                onChange={(e) =>
                  setManualUserForm({
                    ...manualUserForm,
                    initial_status: e.target.value as "APPROVED" | "PENDING_APPROVAL",
                  })
                }
                className="w-full rounded-xl border border-[#DADCE0] px-3 py-2 text-sm"
              >
                <option value="APPROVED">Approved & Active</option>
                <option value="PENDING_APPROVAL">Pending Approval</option>
              </select>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setManualUserModal(false)} className="rounded-full border px-4 py-2 text-xs font-bold">Cancel</button>
                <button type="submit" className="rounded-full bg-[#4285F4] px-5 py-2 text-xs font-bold text-white">Create User</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
