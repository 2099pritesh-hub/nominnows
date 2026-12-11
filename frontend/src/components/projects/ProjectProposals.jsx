import React, { useState } from "react";
import Swal from "sweetalert2";
import getStatusBadge from "@/components/badge/StatusBadge";
import {
  User,
  Clock,
  DollarSign,
  Code,
  FileText,
  CheckCircle,
  XCircle,
  ArrowRight,
  Send,
  FileCheck2,
} from "lucide-react";
import Link from "next/link";

const ProjectProposals = ({
  proposals,
  roleId,
  onProposalUpdated,
  projectId,
  projectDetails,
}) => {

  console.log('projectId ==<<<>>', projectId)

  if (!proposals || proposals.length === 0) {
    return (
      <div className="bg-gray-50 p-6 rounded-xl text-center text-gray-500 italic">
        No proposals have been submitted for this project yet.
      </div>
    );
  }

  const handleStatusUpdate = async (proposalId, newStatus) => {
    const token = localStorage.getItem("token");
    if (!token || !proposalId)
      return Swal.fire("Error", "Missing token or proposal ID.", "error");

    const confirm = await Swal.fire({
      title: `Change proposal status to '${newStatus}'?`,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: `Yes, ${newStatus}`,
    });

    if (!confirm.isConfirmed) return;

    try {
      const response = await fetch(
        `http://localhost:8000/api/proposals/${proposalId}/status`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status: newStatus }),
        }
      );

      const updated = await response.json();
      if (!response.ok)
        throw new Error(updated.detail || "Could not update status");

      Swal.fire("Success", `Status updated to '${newStatus}'`, "success");
    } catch (error) {
      Swal.fire("Error", error.message || "Failed to update status", "error");
    }
  };

  return (
    <div className="space-y-6">
      <h3 className="text-2xl font-bold text-gray-900 mb-4">
        Submitted Proposals ({proposals.length})
      </h3>
      {proposals.map((proposal) => (
        <div
          key={proposal.id}
          className="bg-gray-50 p-6 rounded-xl shadow-md border border-gray-100"
        >
          <div className="flex justify-between items-start mb-4">
            <div>
              <div className="flex items-center gap-2 text-gray-700">
                <User className="w-5 h-5 text-gray-500" />
                <span>
                  Submitted by: {proposal.created_user.user_name} Agency
                </span>
              </div>
              <div className="flex items-center gap-2 text-gray-700">
                <Clock className="w-5 h-5 text-gray-500" />
                Submitted On: {new Date(proposal.created_at).toLocaleString()}
              </div>
              {proposal.status === "Negotiating" && (
                <div className="flex items-center gap-2 text-gray-700">
                  <Clock className="w-5 h-5 text-gray-500" />
                  Negotiation Started:{" "}
                  {new Date(proposal.negotiation_started_at).toLocaleString()}
                </div>
              )}
            </div>
            {getStatusBadge(proposal.status)}
          </div>

          <div className="prose prose-sm max-w-none text-gray-700 leading-relaxed border-t border-b border-gray-200 py-4 mb-4">
            <h4 className="font-semibold text-gray-800 mb-2">
              Proposal Content:
            </h4>
            {proposal.content ? (
              <div dangerouslySetInnerHTML={{ __html: proposal.content }} />
            ) : (
              <p className="text-gray-500 italic">
                No content provided for this proposal.
              </p>
            )}
          </div>

            <div className="flex flex-wrap gap-2 mt-4">
              {proposal.status === "Applied" && (
                <>
                  <button
                    onClick={() =>
                      handleStatusUpdate(proposal.id, "Shortlisted")
                    }
                    className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 text-sm font-medium"
                  >
                    Shortlist
                  </button>
                  <button
                    onClick={() => handleStatusUpdate(proposal.id, "Rejected")}
                    className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 text-sm font-medium"
                  >
                    Reject
                  </button>
                </>
              )}
              {proposal.status === "Shortlisted" && (
                <>
                  <Link
                    href={`/proposals/${proposal.id}`}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md shadow hover:bg-blue-700 text-sm font-medium transition"
                  >
                    <Send className="w-4 h-4" />
                    Start Negotiation
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <button
                    onClick={() => handleStatusUpdate(proposal.id, "Rejected")}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-md shadow hover:bg-red-700 text-sm font-medium transition"
                  >
                    <XCircle className="w-4 h-4" />
                    Rejected
                  </button>
                </>
              )}

              {proposal.status === "detailed_requested" && (
                <>
                  <Link
                    href={`/proposals/${proposal.id}`}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-md shadow hover:bg-indigo-700 text-sm font-medium transition"
                  >
                    <FileText className="w-4 h-4" />
                    View Requested Details
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <button
                    onClick={() => handleStatusUpdate(proposal.id, "Rejected")}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-md shadow hover:bg-red-700 text-sm font-medium transition"
                  >
                    <XCircle className="w-4 h-4" />
                    Rejected
                  </button>
                </>
              )}

              {proposal.status === "detailed_submitted" && (
                <>
                  <Link
                    href={`/proposals/${proposal.id}`}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-md shadow hover:bg-green-700 text-sm font-medium transition"
                  >
                    <FileCheck2 className="w-4 h-4" />
                    Review Detailed Submitted Proposal
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <button
                    onClick={() => handleStatusUpdate(proposal.id, "Rejected")}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-md shadow hover:bg-red-700 text-sm font-medium transition"
                  >
                    <XCircle className="w-4 h-4" />
                    Rejected
                  </button>
                </>
              )}

              {proposal.status === "Accepted" || proposal.status === "Hired" && (
                <Link
                  href={`/proposals/${proposal.id}`}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-md shadow hover:bg-emerald-700 text-sm font-medium transition"
                >
                  <FileCheck2 className="w-4 h-4" />
                  Go to Accepted Proposal
                  <ArrowRight className="w-4 h-4" />
                </Link>
              )}
              {(
                proposal.status === "Rejected") && (
                <p className="text-sm text-gray-500 italic">
                  No further actions available for this status.
                </p>
              )}
            </div>
          
        </div>
      ))}
    </div>
  );
};

export default ProjectProposals;
