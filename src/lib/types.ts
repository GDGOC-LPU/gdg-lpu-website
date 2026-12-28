export interface EventSpeakerItem {
  name: string;
  role?: string | null;
  organization?: string | null;
  avatar_url?: string | null;
  linkedin_url?: string | null;
}

export interface EventItem {
  id: string;
  title: string;
  slug: string;
  short_description: string;
  full_description: string;
  cover_image_url?: string | null;
  banner_focal_point?: string | null;
  start_datetime: string;
  end_datetime?: string | null;
  timezone?: string;
  venue: string;
  location_details?: string | null;
  category: string;
  tags: string[];
  what_you_will_learn: string[];
  speakers: EventSpeakerItem[];
  organiser_ids: string[];
  assigned_team_member_ids?: string[];
  assigned_team?: {
    id: string;
    full_name: string;
    designation: string;
    department_name?: string | null;
    profile_picture?: string | null;
  }[];
  registration_url?: string | null;
  status: "draft" | "published" | "completed" | "cancelled";
  publication_status: "draft" | "published" | "scheduled";
  scheduled_publish_at?: string | null;
  is_featured: boolean;
  is_archived: boolean;
  created_at: string;
  updated_at: string;
}

export interface OrganiserItem {
  id: string;
  full_name: string;
  role: string;
  bio?: string | null;
  department?: string | null;
  profile_picture?: string | null;
  github_url?: string | null;
  linkedin_url?: string | null;
  instagram_url?: string | null;
  twitter_url?: string | null;
  website_url?: string | null;
  display_order: number;
  is_active: boolean;
  is_visible: boolean;
  created_at: string;
  updated_at: string;
}

export interface TeamDepartment {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface TeamMember {
  id: string;
  full_name: string;
  designation: string;
  department_id?: string | null;
  department_name?: string | null;
  bio?: string | null;
  profile_picture?: string | null;
  linkedin_url?: string | null;
  github_url?: string | null;
  instagram_url?: string | null;
  twitter_url?: string | null;
  portfolio_url?: string | null;
  website_url?: string | null;
  display_order: number;
  is_active: boolean;
  is_visible: boolean;
  created_at: string;
  updated_at: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  short_description: string;
  category: string;
  tech_stack: string[];
  contributors: string[];
  thumbnail_url?: string | null;
  github_url?: string | null;
  live_demo_url?: string | null;
  is_published: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface ResourceItem {
  id: string;
  topic: string;
  category: string;
  description: string;
  resource_url: string;
  skill_level: string;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface AnnouncementItem {
  id: string;
  title: string;
  message: string;
  link_url?: string | null;
  link_label?: string | null;
  is_active: boolean;
  priority: number;
  created_at: string;
  updated_at: string;
}

export interface SiteContent {
  about_summary: string;
  mission: string;
  vision: string;
  join_us_url: string;
  contact_email: string;
  stats_members: string;
  stats_events: string;
  stats_projects: string;
  stats_workshops: string;
  social_links: {
    instagram: string;
    linkedin: string;
    github: string;
    facebook: string;
    twitter: string;
    whatsapp?: string;
    gdg_community?: string;
  };
}

export interface ActivityLogItem {
  id: string;
  action: string;
  entity_type: string;
  entity_title: string;
  actor_name: string;
  created_at?: string | null;
}

export interface DashboardOverview {
  total_events: number;
  upcoming_events: number;
  past_events: number;
  published_events: number;
  draft_events: number;
  total_organisers: number;
  total_team_members: number;
  total_projects: number;
  total_resources: number;
  pending_applications?: number;
  approved_applications?: number;
  rejected_applications?: number;
  recent_activity: ActivityLogItem[];
}

export interface TeamApplicationItem {
  id: string;
  full_name: string;
  university_email: string;
  personal_email?: string | null;
  phone: string;
  registration_number: string;
  course: string;
  academic_year: string;
  department: string;
  github_url?: string | null;
  linkedin_url?: string | null;
  instagram_url?: string | null;
  portfolio_url?: string | null;
  other_links?: string | null;
  preferred_department: string;
  preferred_role: string;
  skills: string;
  previous_experience?: string | null;
  why_join: string;
  contribution: string;
  availability: string;
  profile_picture?: string | null;
  status: string;
  assigned_department?: string | null;
  assigned_designation?: string | null;
  assigned_role?: string | null;
  assigned_permissions: string[];
  rejection_reason?: string | null;
  info_request_message?: string | null;
  internal_notes?: string | null;
  created_at: string;
  updated_at: string;
}

export interface AuditLogItem {
  id: string;
  actor_id: string;
  actor_name: string;
  actor_email?: string | null;
  action: string;
  target_type: string;
  target_id: string;
  target_label: string;
  details: Record<string, unknown>;
  created_at?: string | null;
}

export interface UserItem {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  profile_picture?: string | null;
  bio?: string | null;
  designation?: string | null;
  socials?: Record<string, string | null> | null;
  roles: string[];
  permissions?: string[];
  is_active: boolean;
  is_blocked: boolean;
  force_password_reset?: boolean;
  registration_number?: string | null;
  blocked_reason?: string | null;
  email_verified: boolean;
  created_at: string;
}
