"use client";

import { useMemo, useState } from "react";
import { Users } from "lucide-react";
import { ProfileCard } from "@/components/ProfileCard";
import type { OrganiserItem, TeamDepartment, TeamMember } from "@/lib/types";

interface TeamProps {
  organisers: OrganiserItem[];
  departments: TeamDepartment[];
  members: TeamMember[];
  backendOrigin: string;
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
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {organisers.map((org) => (
              <ProfileCard
                key={org.id}
                name={org.full_name}
                role={org.role}
                department={org.department}
                bio={org.bio}
                profilePicture={org.profile_picture}
                linkedinUrl={org.linkedin_url}
                githubUrl={org.github_url}
                portfolioUrl={org.website_url}
                instagramUrl={org.instagram_url}
                isOrganizer
                backendOrigin={backendOrigin}
              />
            ))}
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
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {filteredMembers.map((member) => (
              <ProfileCard
                key={member.id}
                name={member.full_name}
                role={member.designation}
                department={member.department_name}
                bio={member.bio}
                profilePicture={member.profile_picture}
                linkedinUrl={member.linkedin_url}
                githubUrl={member.github_url}
                portfolioUrl={member.portfolio_url || member.website_url}
                instagramUrl={member.instagram_url}
                backendOrigin={backendOrigin}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
