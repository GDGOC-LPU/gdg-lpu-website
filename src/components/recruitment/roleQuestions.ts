export interface RoleQuestion {
  key: string;
  label: string;
  placeholder?: string;
  type: "text" | "textarea" | "select";
  options?: string[];
  required?: boolean;
}

export const MOTIVATION_QUESTIONS: {
  key:
    | "why_join"
    | "why_department"
    | "suitability"
    | "skills_contribution"
    | "previous_team_work"
    | "proud_project"
    | "hope_to_learn"
    | "weekly_hours"
    | "handle_deadlines"
    | "additional_notes";
  label: string;
  required: boolean;
  maxLength: number;
  placeholder: string;
}[] = [
  { key: "why_join", label: "1. Why do you want to join GDG LPU?", required: true, maxLength: 2000, placeholder: "Share your motivation for joining GDG LPU..." },
  { key: "why_department", label: "2. Why have you selected this particular department?", required: true, maxLength: 2000, placeholder: "Explain why this department aligns with your interests..." },
  { key: "suitability", label: "3. What makes you a suitable candidate for this role?", required: true, maxLength: 2000, placeholder: "Highlight your strengths and mindset..." },
  { key: "skills_contribution", label: "4. What skills or experience can you contribute to the team?", required: true, maxLength: 2000, placeholder: "List relevant skills, tools, or past work..." },
  { key: "previous_team_work", label: "5. Have you previously worked in a team, club, organization or project?", required: true, maxLength: 2000, placeholder: "Describe your teamwork experience..." },
  { key: "proud_project", label: "6. Tell us about one project, achievement or experience you are proud of.", required: true, maxLength: 2000, placeholder: "Share what you built or accomplished..." },
  { key: "hope_to_learn", label: "7. What do you hope to learn from GDG LPU?", required: true, maxLength: 1500, placeholder: "What skills or growth are you looking for?" },
  { key: "weekly_hours", label: "8. How much time can you realistically dedicate each week?", required: true, maxLength: 200, placeholder: "e.g., 6-8 hours/week" },
  { key: "handle_deadlines", label: "9. How would you handle a responsibility or deadline when working with a team?", required: true, maxLength: 1500, placeholder: "Describe your approach to ownership and deadlines..." },
  { key: "additional_notes", label: "10. Is there anything else you would like the recruitment team to know?", required: false, maxLength: 2000, placeholder: "Optional notes..." },
];

export function getRoleSpecificQuestions(department: string, role: string): RoleQuestion[] {
  const r = role.toLowerCase();

  if (department === "Technical Team") {
    const base: RoleQuestion[] = [
      { key: "tech_languages", label: "Which programming languages and technologies do you know?", type: "text", required: true },
      { key: "tech_level", label: "What is your current technical skill level?", type: "select", options: ["Beginner", "Intermediate", "Advanced"], required: true },
      { key: "tech_built_projects", label: "Have you built any projects?", type: "select", options: ["Yes", "No, currently learning"], required: true },
      { key: "tech_github_url", label: "Share your GitHub profile URL", type: "text", placeholder: "https://github.com/username", required: true },
      { key: "tech_repo_urls", label: "Share your best project repository URLs", type: "textarea", required: true },
      { key: "tech_deployed_links", label: "Share your portfolio or deployed project links", type: "text", required: false },
      { key: "tech_frameworks", label: "Which frameworks and tools have you worked with?", type: "text", required: true },
      { key: "tech_challenge", label: "Describe a technical challenge you solved.", type: "textarea", required: true },
      { key: "tech_collab_github", label: "Are you comfortable collaborating on GitHub?", type: "select", options: ["Yes", "Learning Git workflows"], required: true },
      { key: "tech_open_source", label: "Are you interested in contributing to open-source projects?", type: "select", options: ["Yes", "Maybe"], required: true },
    ];
    if (r.includes("frontend")) {
      base.push(
        { key: "fe_frameworks", label: "Which frontend frameworks have you used?", type: "text", required: true },
        { key: "fe_live_project", label: "Share a live website or frontend project URL", type: "text", required: true }
      );
    } else if (r.includes("backend")) {
      base.push(
        { key: "be_tech", label: "Which backend technologies have you used?", type: "text", required: true },
        { key: "be_db_apis", label: "Have you worked with databases or APIs? Describe briefly.", type: "textarea", required: true }
      );
    } else if (r.includes("ai") || r.includes("machine learning")) {
      base.push(
        { key: "aiml_frameworks", label: "Which ML frameworks or libraries have you used?", type: "text", required: true },
        { key: "aiml_notebooks", label: "Share notebooks, repositories or experiments", type: "textarea", required: true }
      );
    } else if (r.includes("cloud") || r.includes("devops")) {
      base.push(
        { key: "cloud_platforms", label: "Which cloud platforms or deployment tools have you used?", type: "text", required: true },
        { key: "cloud_deployed", label: "Have you deployed any applications? Share details.", type: "textarea", required: true }
      );
    } else if (r.includes("app")) {
      base.push(
        { key: "app_tech", label: "Which mobile development technologies have you used?", type: "text", required: true },
        { key: "app_demos", label: "Share any published or demo applications", type: "textarea", required: true }
      );
    }
    return base;
  }

  if (department === "Design Team") {
    const base: RoleQuestion[] = [
      { key: "design_tools", label: "Which design tools do you use?", type: "text", required: true },
      { key: "design_software", label: "Do you work with Figma, Canva, Photoshop, Illustrator or other tools?", type: "text", required: true },
      { key: "design_interest", label: "What type of design work interests you?", type: "text", required: true },
      { key: "design_portfolio", label: "Share your portfolio URL", type: "text", required: true },
      { key: "design_behance_dribbble", label: "Share your Behance or Dribbble profile if available", type: "text", required: false },
      { key: "design_best_links", label: "Share links to your best designs", type: "textarea", required: true },
      { key: "design_posters_ui", label: "Have you designed posters, social media creatives or UI interfaces?", type: "textarea", required: true },
      { key: "design_brief_approach", label: "How do you approach a new design brief?", type: "textarea", required: true },
    ];
    if (r.includes("ui/ux")) {
      base.push(
        { key: "uiux_casestudy", label: "Share a UI/UX case study or prototype link", type: "text", required: true },
        { key: "uiux_process", label: "Describe your design process and user research experience", type: "textarea", required: true }
      );
    } else if (r.includes("graphic")) {
      base.push(
        { key: "graphic_samples", label: "Share at least two graphic design sample links", type: "textarea", required: true },
        { key: "graphic_branding", label: "Describe your experience with visual branding", type: "textarea", required: true }
      );
    } else if (r.includes("video") || r.includes("motion")) {
      base.push(
        { key: "video_samples", label: "Share your video editing or motion graphics samples", type: "textarea", required: true },
        { key: "video_tools", label: "Mention the video/motion tools you use", type: "text", required: true }
      );
    }
    return base;
  }

  if (department === "Social Media & Marketing") {
    const base: RoleQuestion[] = [
      { key: "social_platforms", label: "Which social media platforms have you actively managed?", type: "text", required: true },
      { key: "social_accounts", label: "Have you managed any Instagram, LinkedIn, Facebook or X accounts?", type: "text", required: true },
      { key: "social_links_managed", label: "Share links to social media pages you have managed or contributed to (Mandatory)", type: "textarea", required: true },
      { key: "campaign_samples", label: "Share links to posts, reels or campaigns you created", type: "textarea", required: true },
      { key: "social_calendars", label: "Have you worked with content calendars?", type: "select", options: ["Yes", "No, eager to learn"], required: true },
      { key: "social_analytics", label: "Have you used analytics or social media insights?", type: "textarea", required: true },
      { key: "social_engagement_strategy", label: "What strategies would you use to increase engagement?", type: "textarea", required: true },
      { key: "social_campus_promo", label: "How would you promote a GDG LPU event across campus?", type: "textarea", required: true },
    ];
    if (r.includes("social media")) {
      base.push({ key: "smm_planning", label: "Share account management experience and content planning examples", type: "textarea", required: true });
    } else if (r.includes("digital marketing")) {
      base.push({ key: "dm_seo_ads", label: "Describe your SEO, advertising, or analytics experience and campaign results", type: "textarea", required: true });
    } else if (r.includes("public relations")) {
      base.push({ key: "pr_outreach", label: "Describe your communication/outreach experience and past collaborations", type: "textarea", required: true });
    }
    return base;
  }

  if (department === "Management & Operations") {
    return [
      { key: "mgmt_organized_events", label: "Have you organized any events or activities?", type: "textarea", required: true },
      { key: "mgmt_coordinated_teams", label: "Have you coordinated teams before?", type: "textarea", required: true },
      { key: "mgmt_example", label: "Describe an event or project you helped manage.", type: "textarea", required: true },
      { key: "mgmt_problems", label: "How would you handle unexpected problems during an event?", type: "textarea", required: true },
      { key: "mgmt_deadlines", label: "How do you manage deadlines and responsibilities?", type: "textarea", required: true },
      { key: "mgmt_communication", label: "How comfortable are you with communicating with different people?", type: "text", required: true },
      { key: "mgmt_smooth_run", label: "How would you ensure that an event runs smoothly?", type: "textarea", required: true },
      { key: "mgmt_evidence", label: "Optional evidence links (event photos, reports, leadership docs)", type: "textarea", required: false },
    ];
  }

  if (department === "Content & Documentation") {
    const base: RoleQuestion[] = [
      { key: "content_types", label: "What type of content do you enjoy creating?", type: "text", required: true },
      { key: "content_exp", label: "Do you have writing, blogging or documentation experience?", type: "textarea", required: true },
      { key: "content_samples", label: "Share links to your published articles or writing samples", type: "textarea", required: true },
      { key: "content_tech_docs", label: "Have you written technical documentation?", type: "select", options: ["Yes", "No, interested in learning"], required: true },
      { key: "content_portfolio", label: "Share your writing portfolio URL", type: "text", required: false },
      { key: "content_languages", label: "Which languages are you comfortable writing in?", type: "text", required: true },
      { key: "content_seo", label: "Have you worked with SEO or content strategy?", type: "text", required: false },
    ];
    if (r.includes("photography") || r.includes("videography")) {
      base.push(
        { key: "photo_portfolio", label: "Share your photography/videography portfolio or social work link", type: "text", required: true },
        { key: "photo_gear", label: "Mention the camera and editing tools you use", type: "text", required: true }
      );
    }
    return base;
  }

  return [
    { key: "comm_clubs", label: "Have you been involved in student communities or clubs?", type: "textarea", required: true },
    { key: "comm_encourage", label: "How would you encourage students to participate in GDG LPU activities?", type: "textarea", required: true },
    { key: "comm_disagreement", label: "How would you handle a disagreement between community members?", type: "textarea", required: true },
    { key: "comm_welcome", label: "How would you make newcomers feel welcome?", type: "textarea", required: true },
    { key: "comm_managed", label: "Have you managed student groups or online communities?", type: "textarea", required: true },
    { key: "comm_examples", label: "Share examples of community activities you have contributed to.", type: "textarea", required: true },
  ];
}
