export interface RoleQuestion {
  key: string;
  label: string;
  placeholder?: string;
  type: "text" | "textarea" | "select" | "multiselect";
  options?: string[];
  required?: boolean;
}

export const MOTIVATION_QUESTIONS: {
  key:
    | "why_join_and_department"
    | "suitability"
    | "proud_project"
    | "contribute_and_learn"
    | "weekly_time_and_deadlines";
  label: string;
  required: boolean;
  maxLength: number;
  placeholder: string;
}[] = [
  {
    key: "why_join_and_department",
    label: "1. Why do you want to join GDG LPU, and what interests you about your selected department?",
    required: true,
    maxLength: 2000,
    placeholder: "Share your motivation and why this department excites you...",
  },
  {
    key: "suitability",
    label: "2. What skills, experience, or projects make you suitable for this role?",
    required: true,
    maxLength: 2000,
    placeholder: "Highlight your relevant skills, experience, or projects...",
  },
  {
    key: "proud_project",
    label: "3. Tell us about a project, achievement, or teamwork experience you are proud of.",
    required: true,
    maxLength: 2000,
    placeholder: "Describe what you built or accomplished with a team...",
  },
  {
    key: "contribute_and_learn",
    label: "4. What do you hope to contribute and learn as a GDG LPU team member?",
    required: true,
    maxLength: 2000,
    placeholder: "What value will you bring and what do you want to learn?",
  },
  {
    key: "weekly_time_and_deadlines",
    label: "5. How much time can you dedicate weekly, and how do you manage responsibilities and deadlines?",
    required: true,
    maxLength: 1500,
    placeholder: "e.g., 6-8 hours/week; I break tasks into milestones and communicate early...",
  },
];

export function getRoleSpecificQuestions(department: string, role: string): RoleQuestion[] {
  const r = role.toLowerCase();

  if (department === "Technical Team") {
    if (r.includes("backend")) {
      return [
        {
          key: "be_languages",
          label: "1. Which programming languages and backend technologies do you know?",
          type: "multiselect",
          options: ["Python", "Java", "JavaScript", "TypeScript", "Node.js", "PHP", "Go"],
          required: true,
        },
        {
          key: "be_skill_level",
          label: "2. What is your current technical skill level?",
          type: "select",
          options: ["Beginner", "Intermediate", "Advanced"],
          required: true,
        },
        {
          key: "be_projects_built",
          label: "3. Have you built any projects or worked with databases and APIs?",
          type: "select",
          options: ["Yes", "Currently learning", "No"],
          required: true,
        },
        {
          key: "be_projects_desc",
          label: "Briefly describe your relevant backend/API/database experience",
          type: "textarea",
          placeholder: "Describe APIs, schemas, or services you have built...",
          required: true,
        },
        {
          key: "be_github_repos",
          label: "4. Share your GitHub profile and your best project repository links.",
          type: "textarea",
          placeholder: "https://github.com/username/project-1, ...",
          required: true,
        },
        {
          key: "be_frameworks_tools",
          label: "5. Which backend frameworks, databases, and development tools have you used?",
          type: "text",
          placeholder: "e.g., Express.js, FastAPI, Django, Spring Boot, MongoDB, PostgreSQL, Redis",
          required: true,
        },
        {
          key: "be_problem_solved",
          label: "6. Describe one technical problem you solved and how you approached it.",
          type: "textarea",
          required: true,
        },
        {
          key: "be_git_comfort",
          label: "7. Are you comfortable collaborating through Git and GitHub?",
          type: "select",
          options: ["Yes", "Learning Git workflows", "Need experience"],
          required: true,
        },
        {
          key: "be_open_source",
          label: "8. Are you interested in contributing to open-source projects?",
          type: "select",
          options: ["Yes", "Maybe", "Would like to learn"],
          required: true,
        },
      ];
    }

    const base: RoleQuestion[] = [
      { key: "tech_languages", label: "Which programming languages and technologies do you know?", type: "text", required: true },
      { key: "tech_level", label: "What is your current technical skill level?", type: "select", options: ["Beginner", "Intermediate", "Advanced"], required: true },
      { key: "tech_repo_urls", label: "Share your best project repository URLs", type: "textarea", required: true },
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
      { key: "design_tools", label: "Which design tools do you use (Figma, Canva, Photoshop, Illustrator, etc.)?", type: "text", required: true },
      { key: "design_interest", label: "What type of design work interests you?", type: "text", required: true },
      { key: "design_best_links", label: "Share links to your best designs or Behance/Dribbble", type: "textarea", required: true },
      { key: "design_brief_approach", label: "How do you approach a new design brief?", type: "textarea", required: true },
    ];
    if (r.includes("ui/ux")) {
      base.push({ key: "uiux_casestudy", label: "Share a UI/UX case study or prototype link and describe your process", type: "textarea", required: true });
    } else if (r.includes("video") || r.includes("motion")) {
      base.push({ key: "video_samples", label: "Share your video editing / motion graphics sample links", type: "textarea", required: true });
    }
    return base;
  }

  if (department === "Social Media & Marketing") {
    return [
      { key: "social_platforms", label: "Which social media platforms have you actively managed?", type: "text", required: true },
      { key: "social_links_managed", label: "Share links to social media pages, posts, reels, or campaigns you created (Mandatory)", type: "textarea", required: true },
      { key: "social_calendars", label: "Have you worked with content calendars and analytics?", type: "select", options: ["Yes", "No, eager to learn"], required: true },
      { key: "social_campus_promo", label: "How would you promote a GDG LPU event across campus and increase engagement?", type: "textarea", required: true },
    ];
  }

  if (department === "Management & Operations") {
    return [
      { key: "mgmt_example", label: "Describe an event, team, or project you helped organize or coordinate.", type: "textarea", required: true },
      { key: "mgmt_problems", label: "How would you handle unexpected problems during an event?", type: "textarea", required: true },
      { key: "mgmt_smooth_run", label: "How do you manage deadlines and ensure an event runs smoothly?", type: "textarea", required: true },
      { key: "mgmt_evidence", label: "Optional evidence links (event photos, reports, leadership docs)", type: "textarea", required: false },
    ];
  }

  if (department === "Content & Documentation") {
    const base: RoleQuestion[] = [
      { key: "content_types", label: "What type of content do you enjoy creating?", type: "text", required: true },
      { key: "content_samples", label: "Share links to your published articles, docs, or writing samples", type: "textarea", required: true },
      { key: "content_languages", label: "Which languages are you comfortable writing in?", type: "text", required: true },
    ];
    if (r.includes("photography") || r.includes("videography")) {
      base.push({ key: "photo_portfolio", label: "Share your photography/videography portfolio and camera/editing tools", type: "textarea", required: true });
    }
    return base;
  }

  return [
    { key: "comm_clubs", label: "Have you been involved in student communities or clubs?", type: "textarea", required: true },
    { key: "comm_encourage", label: "How would you encourage students to participate and make newcomers feel welcome?", type: "textarea", required: true },
    { key: "comm_disagreement", label: "How would you handle a disagreement between community members?", type: "textarea", required: true },
  ];
}
