"use client";

import { useMemo, useState } from "react";
import { ExternalLink, GitBranch, Globe, Share2, Users } from "lucide-react";
import type { OrganiserItem, TeamDepartment, TeamMember } from "@/lib/types";

interface TeamProps {
  organisers: OrganiserItem[];
  departments: TeamDepartment[];
  members: TeamMember[];
  backendOrigin: string;
}

function resolveImg(url: string | null | undefined, backendOrigin: string) {
  if (!url) return null;
  if (url.startsWith("http://") || url.startsWith("https://") || url.startsWith("data:")) return url;
  if (url.startsWith("/uploads/")) return `${backendOrigin}${url}`;
  return url;
}

function InitialsAvatar({ name }: { name: string }) {
  const initials = name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("");
  return (
    <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-[#4285F4] to-[#34A853] text-xl font-bold text-white shadow-xs">
      {initials || "GD"}
    </div>
  );
}

export function Team({ organisers, departments, members, backendOrigin }: TeamProps) {
  const [selectedDept, setSelectedDept] = useState<string>("all");

  const filteredMembers = useMemo(() => {
    if (selectedDept === "all") return members;
    return members.filter(
      (m) => m.department_id === selectedDept || m.department_name === selectedDept
    );
  }, [members, selectedDept]);

  return (
    <div className="space-y-20">
      {/* Organisers Section */}
      <section>
        <div className="flex items-center gap-3">
          <span className="h-3 w-3 rounded-full bg-[#4285F4]" />
          <h2 className="text-2xl font-bold tracking-tight text-[#202124] sm:text-3xl">
            Chapter Organisers & Leadership
          </h2>
        </div>
        <p className="mt-2 text-sm text-[#5F6368]">
          Student leaders and mentors guiding GDG on Campus LPU.
        </p>

        {organisers.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-[#DADCE0] bg-[#F8F9FA] p-10 text-center">
            <Users className="mx-auto h-8 w-8 text-[#5F6368]" />
            <p className="mt-3 text-sm font-medium text-[#5F6368]">
              Organiser profiles added in the GDG LPU CRM will appear here automatically.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {organisers.map((org) => {
              const avatar = resolveImg(org.profile_picture, backendOrigin);
              return (
                <div
                  key={org.id}
                  className="flex flex-col rounded-2xl border border-[#E8EAED] bg-white p-6 shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="flex items-center gap-4">
                    {avatar ? (
                      <img
                        src={avatar}
                        alt={org.full_name}
                        className="h-20 w-20 rounded-2xl border border-[#E8EAED] object-cover"
                      />
                    ) : (
                      <InitialsAvatar name={org.full_name} />
                    )}
                    <div>
                      <h3 className="text-lg font-bold text-[#202124]">{org.full_name}</h3>
                      <p className="text-sm font-semibold text-[#4285F4]">{org.role}</p>
                      {org.department && (
                        <p className="mt-0.5 text-xs text-[#5F6368]">{org.department}</p>
                      )}
                    </div>
                  </div>
                  {org.bio && (
                    <p className="mt-4 flex-1 text-sm leading-relaxed text-[#5F6368]">
                      {org.bio}
                    </p>
                  )}
                  <div className="mt-5 flex items-center gap-3 border-t border-[#F1F3F4] pt-4">
                    {org.linkedin_url && (
                      <a
                        href={org.linkedin_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-lg p-2 text-[#5F6368] transition-colors hover:bg-[#E8F0FE] hover:text-[#1967D2]"
                        aria-label={`${org.full_name} LinkedIn`}
                      >
                        <ExternalLink className="h-4 w-4" />
                      </a>
                    )}
                    {org.github_url && (
                      <a
                        href={org.github_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-lg p-2 text-[#5F6368] transition-colors hover:bg-[#F1F3F4] hover:text-[#202124]"
                        aria-label={`${org.full_name} GitHub`}
                      >
                        <GitBranch className="h-4 w-4" />
                      </a>
                    )}
                    {org.instagram_url && (
                      <a
                        href={org.instagram_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-lg p-2 text-[#5F6368] transition-colors hover:bg-[#FCE8E6] hover:text-[#EA4335]"
                        aria-label={`${org.full_name} Instagram`}
                      >
                        <Share2 className="h-4 w-4" />
                      </a>
                    )}
                    {org.website_url && (
                      <a
                        href={org.website_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-lg p-2 text-[#5F6368] transition-colors hover:bg-[#E6F4EA] hover:text-[#137333]"
                        aria-label={`${org.full_name} Website`}
                      >
                        <Globe className="h-4 w-4" />
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Team Members Section */}
      <section>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="flex items-center gap-3">
              <span className="h-3 w-3 rounded-full bg-[#34A853]" />
              <h2 className="text-2xl font-bold tracking-tight text-[#202124] sm:text-3xl">
                Core & Domain Teams
              </h2>
            </div>
            <p className="mt-2 text-sm text-[#5F6368]">
              Filter by department to meet the people powering GDG LPU.
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedDept("all")}
            className={`rounded-full px-4 py-2 text-xs font-bold transition-colors ${
              selectedDept === "all"
                ? "bg-[#202124] text-white"
                : "border border-[#DADCE0] bg-white text-[#5F6368] hover:border-[#202124]"
            }`}
          >
            All Teams
          </button>
          {departments.map((dept) => (
            <button
              key={dept.id}
              type="button"
              onClick={() => setSelectedDept(dept.id)}
              className={`rounded-full px-4 py-2 text-xs font-bold transition-colors ${
                selectedDept === dept.id
                  ? "bg-[#4285F4] text-white"
                  : "border border-[#DADCE0] bg-white text-[#5F6368] hover:border-[#4285F4]"
              }`}
            >
              {dept.name}
            </button>
          ))}
        </div>

        {filteredMembers.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-[#DADCE0] bg-[#F8F9FA] p-10 text-center">
            <Users className="mx-auto h-8 w-8 text-[#5F6368]" />
            <p className="mt-3 text-sm font-medium text-[#5F6368]">
              No team members published in this category yet.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredMembers.map((member) => {
              const avatar = resolveImg(member.profile_picture, backendOrigin);
              return (
                <div
                  key={member.id}
                  className="flex flex-col rounded-2xl border border-[#E8EAED] bg-white p-6 shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="flex items-center gap-4">
                    {avatar ? (
                      <img
                        src={avatar}
                        alt={member.full_name}
                        className="h-16 w-16 rounded-2xl border border-[#E8EAED] object-cover"
                      />
                    ) : (
                      <InitialsAvatar name={member.full_name} />
                    )}
                    <div>
                      <h3 className="text-base font-bold text-[#202124]">{member.full_name}</h3>
                      <p className="text-xs font-semibold text-[#34A853]">{member.designation}</p>
                      {member.department_name && (
                        <span className="mt-1 inline-block rounded-full bg-[#F1F3F4] px-2.5 py-0.5 text-[11px] font-medium text-[#5F6368]">
                          {member.department_name}
                        </span>
                      )}
                    </div>
                  </div>
                  {member.bio && (
                    <p className="mt-4 flex-1 text-sm leading-relaxed text-[#5F6368]">
                      {member.bio}
                    </p>
                  )}
                  <div className="mt-4 flex items-center gap-2 border-t border-[#F1F3F4] pt-3">
                    {member.linkedin_url && (
                      <a
                        href={member.linkedin_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-lg p-1.5 text-[#5F6368] hover:bg-[#E8F0FE] hover:text-[#1967D2]"
                        aria-label={`${member.full_name} LinkedIn`}
                      >
                        <ExternalLink className="h-4 w-4" />
                      </a>
                    )}
                    {member.github_url && (
                      <a
                        href={member.github_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-lg p-1.5 text-[#5F6368] hover:bg-[#F1F3F4] hover:text-[#202124]"
                        aria-label={`${member.full_name} GitHub`}
                      >
                        <GitBranch className="h-4 w-4" />
                      </a>
                    )}
                    {member.instagram_url && (
                      <a
                        href={member.instagram_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-lg p-1.5 text-[#5F6368] hover:bg-[#FCE8E6] hover:text-[#EA4335]"
                        aria-label={`${member.full_name} Instagram`}
                      >
                        <Share2 className="h-4 w-4" />
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
