"use client";
import React from "react";

const ProjectRequirements = ({ requirements }) => {
  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-bold text-gray-800">Detailed Requirements</h2>
      <div className="prose prose-indigo max-w-none text-gray-700 leading-relaxed">
        {requirements ? (
          <div
            dangerouslySetInnerHTML={{
              __html: requirements.replace(/\n/g, "<br />"),
            }}
          />
        ) : (
          <p className="text-gray-500 italic">
            No detailed requirements have been added to this project yet.
          </p>
        )}
      </div>
    </div>
  );
};

export default ProjectRequirements;
