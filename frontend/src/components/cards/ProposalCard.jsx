"use client";

import React from "react";
import { Briefcase, Clock, MessageSquare, CheckCircle, XCircle } from "lucide-react";
import Link from "next/link";

const statusStyles = {
  pending: "text-yellow-500",
  shortlisted: "text-blue-500",
  hired: "text-green-600",
  rejected: "text-red-500",
};

const ProposalCard = ({ proposal }) => {
  if (!proposal) return null;

  const {
    project_title,
    submitted_on,
    status,
    last_message,
    project_id,
    budget,
  } = proposal;

  return (
    <div className="bg-white rounded-2xl shadow p-5 w-full hover:shadow-md transition">
      <div className="flex justify-between items-start">
        <div>
          <h3 className="text-lg font-semibold text-gray-800">
            <Link href={`/projects/${project_id}`} className="hover:underline">
              {project_title}
            </Link>
          </h3>
          <div className="text-sm text-gray-500 mt-1 flex items-center gap-2">
            <Briefcase size={16} />
            Budget: <strong>${budget?.toLocaleString() || "N/A"}</strong>
          </div>
        </div>

        <span className={`text-sm font-medium ${statusStyles[status] || "text-gray-500"}`}>
          {status.charAt(0).toUpperCase() + status.slice(1)}
        </span>
      </div>

      <div className="mt-3 text-sm text-gray-600 flex items-center gap-2">
        <Clock size={16} />
        Submitted: {new Date(submitted_on).toLocaleDateString()}
      </div>

      {last_message && (
        <div className="mt-2 flex items-center text-sm text-gray-600 gap-2">
          <MessageSquare size={16} />
          Last Message: {last_message}
        </div>
      )}
    </div>
  );
};

export default ProposalCard;
