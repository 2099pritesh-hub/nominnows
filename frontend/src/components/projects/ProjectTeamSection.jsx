"use client";
import React from "react";
import { Users } from "lucide-react";

const ProjectTeamSection = () => {
  return (
    <div className="text-center py-12 bg-gray-50 rounded-lg border border-dashed border-gray-200">
      <Users className="w-16 h-16 mx-auto text-gray-400 mb-4" />
      <h3 className="text-xl font-medium text-gray-700 mb-2">
        Collaborate with Your Team
      </h3>
      <p className="text-gray-500 max-w-lg mx-auto leading-relaxed">
        Assign team members to this project to track their contributions and manage
        access. They'll appear here once added.
      </p>
    </div>
  );
};

export default ProjectTeamSection;
