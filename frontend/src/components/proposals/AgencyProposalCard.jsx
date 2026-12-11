"use client";

import React from "react";
import Link from "next/link";

const AgencyProposalCard = ({ proposalData }) => {
  const {
    agency_name,
    company_name,
    project_name,
    project_id,
    project_status,
    min_budget,
    max_budget,
    timeline,
    tech_stack,
    message,
    created_at,
    proposal_content,
  } = proposalData;

  const getRatingStars = (rating) => {
    const stars = [];
    for (let i = 0; i < 5; i++) {
      stars.push(
        <span
          key={i}
          className={`text-lg ${i < Math.floor(rating) ? "text-yellow-400" : "text-gray-300"}`}
        >
          ★
        </span>
      );
    }
    return stars;
  };

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm hover:shadow-md transition-all p-5 flex flex-col sm:flex-row justify-between gap-4">
      {/* Left Section */}
      <div className="flex gap-4">
        {/* Profile Image (using a UI-avatars API for a dynamic placeholder) */}
        <img
          src={`https://ui-avatars.com/api/?name=${encodeURIComponent(agency_name || "Agency")}&background=random&color=fff`}
          alt={agency_name || "Agency"}
          className="w-14 h-14 rounded-full object-cover border border-gray-300"
        />

        <div className="flex-1">
          {/* Agency Name and Handle */}
          <h2 className="text-base sm:text-lg font-semibold text-gray-800">
            {agency_name || "Unknown Agency"}{" "}
            <span className="text-gray-500 font-normal">@{agency_name?.toLowerCase().replace(/\s/g, "") || "agency"}</span>
            <span className="ml-1 text-blue-500" title="Verified">✔️</span>
          </h2>

          {/* Ratings and Stats */}
          <div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
            <div className="flex items-center">
              {/* This is hardcoded for now, you should replace with real data if available */}
              {getRatingStars(4.8)}
              <span className="ml-1 text-gray-700 font-medium">4.8</span>
            </div>
            <span>•</span>
            <span>💬 104 reviews</span>
            <span>•</span>
            <span>🛠 89% success</span>
            <span>•</span>
            <span>🌐 India</span>
          </div>
          
          {/* Proposal Introduction / Message */}
          <div className="mt-2 text-sm text-gray-700 leading-snug">
            {proposal_content ? (
              <div
                dangerouslySetInnerHTML={{ __html: proposal_content }}
                className="prose max-w-none line-clamp-2"
              />
            ) : (
              <span className="italic text-gray-500">
                No description provided.
              </span>
            )}
          </div>

          {/* Tech Stack / Badges */}
          <div className="mt-2 flex flex-wrap gap-1 text-xs font-medium">
            {tech_stack?.length > 0 ? (
              tech_stack.map((tech, i) => (
                <span
                  key={i}
                  className="bg-green-100 text-green-800 px-2 py-0.5 rounded-full border border-green-200"
                >
                  ✅ {tech}
                </span>
              ))
            ) : (
              <span className="bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full border border-gray-200">
                No tech stack listed
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Right Section */}
      <div className="flex flex-col items-end justify-between text-right">
        {/* Budget and Timeline */}
        <div className="text-indigo-700 font-bold text-xl">
          {min_budget && max_budget
            ? `₹${parseInt(min_budget).toLocaleString("en-IN")} - ₹${parseInt(max_budget).toLocaleString("en-IN")}`
            : min_budget
            ? `₹${parseInt(min_budget).toLocaleString("en-IN")}`
            : max_budget
            ? `₹${parseInt(max_budget).toLocaleString("en-IN")}`
            : "Budget not specified"}
        </div>
        <div className="text-sm text-gray-500">
          {timeline ? `in ${timeline} days` : "Timeline not specified"}
        </div>
        
        {/* Reply Time & Links */}
        <div className="mt-2 text-xs text-gray-500">Replies within a few hours</div>

        <Link
          href={`/proposals/${proposalData.proposal_id}`}
          className="mt-3 text-blue-600 hover:text-blue-800 text-sm font-medium underline"
        >
          View Proposal
        </Link>
      </div>
    </div>
  );
};

export default AgencyProposalCard;