// components/CompanyProposalView.jsx
"use client";

import { useState } from "react";
import Swal from "sweetalert2";
import {
  MessageSquare, Mail, Phone, Check, X, Clock, DollarSign, Calendar,
  Briefcase, Star, Users, Eye, CheckCircle, XCircle, Building, Award, 
  Loader2, ExternalLink, MessageCircle, Edit, Send
} from "lucide-react";
import Link from "next/link";
import CheckoutButton from "@/components/CheckoutButton";

const CompanyProposalView = ({ proposal, handleStatusUpdate, handleRequestChanges, handleRequestContact }) => {
  const [updatingMilestoneId, setUpdatingMilestoneId] = useState(null);
  const [paymentMilestone, setPaymentMilestone] = useState(null);
  const [showCommentForm, setShowCommentForm] = useState(null);
  const [comment, setComment] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);
  console.log('proposal ==<<<>>>', proposal)
  if (!proposal) return null;

  const handleMilestoneAction = async (milestoneId, milestoneStatus, commentText = "") => {
    setUpdatingMilestoneId(milestoneId);
    const token = localStorage.getItem("token");

    try {
      const requestBody = { status: milestoneStatus };
      if (commentText.trim()) {
        requestBody.comments = commentText.trim();
      }

      console.log('requestBody ==<<<>>', requestBody)

      const response = await fetch(`http://localhost:8000/api/milestones/${milestoneId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) throw new Error("Failed to update milestone status");

      Swal.fire({
        icon: "success",
        title: "Milestone Updated",
        text: `Milestone status changed to "${milestoneStatus}"${commentText ? " with comment" : ""}`,
        timer: 2000,
        showConfirmButton: false,
      });

      // Reset comment form
      setShowCommentForm(null);
      setComment("");
      window.location.reload();
    } catch (error) {
      console.error("Error updating milestone:", error);
      Swal.fire({
        icon: "error",
        title: "Update Failed",
        text: "There was an error updating the milestone. Please try again.",
      });
    } finally {
      setUpdatingMilestoneId(null);
    }
  };

  const handleRequestChangesWithComment = (milestoneId) => {
    setShowCommentForm(milestoneId);
  };

  const submitChangesWithComment = async (milestoneId) => {
    if (!comment.trim()) {
      Swal.fire({
        icon: "warning",
        title: "Comment Required",
        text: "Please add a comment explaining what changes are needed.",
      });
      return;
    }

    setSubmittingComment(true);
    await handleMilestoneAction(milestoneId, "CHANGES", comment);
    setSubmittingComment(false);
  };

  const cancelComment = () => {
    setShowCommentForm(null);
    setComment("");
  };

  const handleMakePayment = (milestone) => setPaymentMilestone(milestone);

  const getStatusStyle = (status) => {
    const styles = {
      approved: "border-green-300 bg-gradient-to-r from-green-50 to-emerald-50 text-green-600",
      rejected: "border-red-300 bg-gradient-to-r from-red-50 to-pink-50 text-red-600",
      changes: "border-amber-300 bg-gradient-to-r from-amber-50 to-yellow-50 text-amber-600",
      paid: "border-blue-300 bg-gradient-to-r from-blue-50 to-indigo-50 text-blue-600",
    };
    return styles[status?.toLowerCase()] || "border-gray-200 bg-gradient-to-r from-gray-50 to-slate-50 text-gray-600";
  };

  const renderMilestoneActions = (milestone) => {
    if (!["detailed_submitted", "Negotiation", "Accepted", "Hired"].includes(proposal.status)) return null;

    const status = milestone.status?.toLowerCase();

    if (status === "paid") {
      return (
        <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex justify-between items-center text-blue-700">
            <div className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5" />
              <span className="text-sm font-medium">This milestone has been successfully paid.</span>
            </div>
            {milestone.stripe_payment_url && (
              <a
                href={milestone.stripe_payment_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-xs font-semibold px-3 py-1 rounded-full bg-blue-100 text-blue-800 hover:bg-blue-200 transition"
              >
                View in Stripe <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
        </div>
      );
    }

    if (status === "approved") {
      return (
        <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
          <div className="flex items-center gap-2 text-green-700">
            <CheckCircle className="w-5 h-5" />
            <span className="text-sm font-medium">This milestone has been approved. You can now make a payment.</span>
          </div>
        </div>
      );
    }

    if (status === "rejected") {
      return (
        <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-center gap-2 text-red-700">
            <XCircle className="w-5 h-5" />
            <span className="text-sm font-medium">This milestone was rejected.</span>
          </div>
        </div>
      );
    }

    if (status === "changes") {
      return (
        <div className="mt-4 p-4 bg-amber-50 border border-amber-200 rounded-lg">
          <div className="flex items-center gap-2 text-amber-700">
            <Clock className="w-5 h-5" />
            <span className="text-sm font-medium">Changes requested for this milestone.</span>
          </div>
          {milestone.comment && (
            <div className="mt-3 p-3 bg-white rounded-lg border border-amber-200">
              <div className="flex items-start gap-2">
                <MessageCircle className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs text-amber-600 font-medium mb-1">Requested Changes:</p>
                  <p className="text-sm text-gray-700">{milestone.comment}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      );
    }

    // Show comment form if this milestone is selected for changes
    if (showCommentForm === milestone.id) {
      return (
        <div className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <h5 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
            <Edit className="w-4 h-4" />
            Request Changes - Add Comment:
          </h5>
          <div className="space-y-3">
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent resize-none"
              rows="3"
              placeholder="Explain what changes are needed for this milestone..."
              maxLength="500"
            />
            <div className="flex justify-between items-center">
              <p className="text-xs text-gray-500">{comment.length}/500 characters</p>
              <div className="flex gap-2">
                <button
                  onClick={cancelComment}
                  className="px-3 py-1 bg-gray-300 text-gray-700 text-sm rounded-lg hover:bg-gray-400 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => submitChangesWithComment(milestone.id)}
                  disabled={!comment.trim() || submittingComment}
                  className="px-4 py-1 bg-gradient-to-r from-yellow-600 to-amber-600 text-white text-sm rounded-lg hover:from-yellow-700 hover:to-amber-700 disabled:opacity-50 transition-all flex items-center gap-2"
                >
                  {submittingComment ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                  {submittingComment ? "Submitting..." : "Request Changes"}
                </button>
              </div>
            </div>
          </div>
        </div>
      );
    }

    const actions = [
      { 
        text: "Approve", 
        action: "APPROVED", 
        icon: Check, 
        className: "from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700",
        onClick: () => handleMilestoneAction(milestone.id, "APPROVED")
      },
      { 
        text: "Reject", 
        action: "REJECTED", 
        icon: X, 
        className: "from-red-600 to-pink-600 hover:from-red-700 hover:to-pink-700",
        onClick: () => handleMilestoneAction(milestone.id, "REJECTED")
      },
      { 
        text: "Request Changes", 
        action: "CHANGES", 
        icon: Edit, 
        className: "from-yellow-600 to-amber-600 hover:from-yellow-700 hover:to-amber-700",
        onClick: () => handleRequestChangesWithComment(milestone.id)
      },
    ];

    return (
      <div className="mt-4 p-4 bg-gray-50 border border-gray-200 rounded-lg">
        <h5 className="text-sm font-semibold text-gray-700 mb-3">Review Milestone:</h5>
        <div className="flex gap-3 flex-wrap">
          {actions.map(({ text, action, icon: Icon, className, onClick }) => (
            <button
              key={action}
              onClick={onClick}
              disabled={updatingMilestoneId === milestone.id}
              className={`px-4 py-2 bg-gradient-to-r ${className} text-white text-sm rounded-lg transition-all shadow-md hover:shadow-lg disabled:opacity-50 flex items-center gap-2`}
            >
              {updatingMilestoneId === milestone.id ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Icon className="w-4 h-4" />
              )}
              {text}
            </button>
          ))}
        </div>
      </div>
    );
  };

  const SectionHeader = ({ icon: Icon, title, subtitle, count }) => (
    <div className="flex justify-between items-center mb-6">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-blue-100 rounded-lg">
          <Icon className="w-5 h-5 text-blue-600" />
        </div>
        <div>
          <h3 className="text-xl font-semibold text-gray-800">{title}</h3>
          <p className="text-sm text-gray-600">{subtitle}</p>
        </div>
      </div>
      {count && (
        <div className="text-right">
          <span className="text-2xl font-bold text-blue-600">{count}</span>
          <p className="text-xs text-gray-500 uppercase tracking-wider">
            milestone{count !== 1 ? "s" : ""}
          </p>
        </div>
      )}
    </div>
  );

  const InfoCard = ({ icon: Icon, label, value, iconColor = "text-green-600" }) => (
    <div className="bg-white/70 p-4 rounded-lg border border-gray-100 shadow-sm">
      <div className="flex items-center gap-2 mb-2">
        <Icon className={`w-5 h-5 ${iconColor}`} />
        <p className="text-gray-500 text-xs font-semibold uppercase tracking-wider">{label}</p>
      </div>
      <p className="text-gray-800 font-bold text-2xl">{value}</p>
    </div>
  );

  const renderMilestones = () => {
    if (!proposal.milestones?.length) return null;

    return (
      <div className="mb-8 bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-xl border border-blue-200 shadow-sm">
  <SectionHeader 
    icon={Briefcase} 
    title="Project Milestones" 
    subtitle="Review and approve project milestones"
    count={proposal.milestones.length}
  />
  <div className="space-y-4">
    {proposal.milestones.map((milestone, index) => {
      const statusStyle = getStatusStyle(milestone.status);
      return (
        <div
          key={milestone.id || index}
          className={`border rounded-xl p-6 bg-white shadow-sm transition-all hover:shadow-md ${statusStyle}`}
        >
          {/* Milestone Header */}
          <div className="flex justify-between items-start mb-4">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${statusStyle.split(" ").slice(-2).join(" ")}`}>
                  {index + 1}
                </div>
                <h4 className="font-semibold text-gray-800 text-lg">
                  {milestone.name || `Milestone ${index + 1}`}
                </h4>
              </div>
              {milestone.description && (
                <p className="text-gray-600 ml-11 text-sm leading-relaxed">{milestone.description}</p>
              )}
            </div>
            <span
              className={`px-4 py-2 text-xs rounded-full font-semibold uppercase tracking-wider shadow-sm border ${statusStyle.split(" ").slice(-2).join(" ")}`}
            >
              {milestone.status?.toUpperCase() || "PENDING"}
            </span>
          </div>

          {/* Milestone Info */}
          <div className="grid grid-cols-2 gap-4 mb-4">
            <InfoCard icon={DollarSign} label="Amount" value={`$${milestone.amount?.toLocaleString()}`} />
            <InfoCard 
              icon={Calendar} 
              label="Due Date" 
              value={milestone.due_date ? new Date(milestone.due_date).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" }) : "Not specified"}
              iconColor="text-blue-600"
            />
          </div>

          {/* Render Milestone Actions */}
          {renderMilestoneActions(milestone)}

          {/* Render Comments if available */}
          {milestone.comments && milestone.comments.length > 0 && (
            <div className="mt-4 p-4 bg-gray-50 border border-gray-200 rounded-lg">
              <h5 className="text-sm font-semibold text-gray-700 mb-2">Comments:</h5>
              <p className="text-gray-700 text-sm whitespace-pre-wrap">{milestone.comments}</p>
            </div>
          )}

          {/* Payment Button */}
          {milestone.status?.toLowerCase() === "approved" && (
            <div className="mt-4 flex justify-end">
              <button
                onClick={() => handleMakePayment(milestone)}
                className="px-5 py-2 text-sm rounded-lg bg-gradient-to-r from-green-600 to-emerald-600 text-white hover:from-green-700 hover:to-emerald-700 transition-all shadow-md hover:shadow-lg"
              >
                💳 Make Payment
              </button>
            </div>
          )}
        </div>
      );
    })}
  </div>
</div>

    );
  };

  const ActionButton = ({ onClick, className, children, ...props }) => (
    <button onClick={onClick} className={`px-6 py-3 rounded-lg transition-all shadow-md hover:shadow-lg font-medium ${className}`} {...props}>
      {children}
    </button>
  );

  const ActionLink = ({ href, className, children, ...props }) => (
    <Link href={href} className={`inline-flex items-center gap-2 px-6 py-3 rounded-lg transition-all shadow-md hover:shadow-lg font-medium ${className}`} {...props}>
      {children}
    </Link>
  );

  const renderProposalSummary = () => (
    <div className="mb-8 bg-gradient-to-r from-purple-50 to-pink-50 p-6 rounded-xl border border-purple-200 shadow-sm">
      <SectionHeader icon={Award} title="Proposal Overview" subtitle="Review the agency's proposal details" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
        <InfoCard icon={DollarSign} label="Total Cost" value={`$${proposal.cost?.toLocaleString() || 'N/A'}`} />
        <InfoCard icon={Clock} label="Timeline" value={`${proposal.timeline || 'N/A'} ${proposal.timeline ? 'days' : ''}`} iconColor="text-blue-600" />
        <InfoCard icon={Building} label="Agency" value={proposal.agency_name || 'N/A'} iconColor="text-purple-600" />
      </div>
      {proposal.tech_stack?.length > 0 && (
        <div className="bg-white/70 p-4 rounded-lg border border-purple-100 shadow-sm">
          <p className="text-gray-500 text-xs font-semibold uppercase tracking-wider mb-2">Tech Stack</p>
          <div className="flex flex-wrap gap-2">
            {proposal.tech_stack.map((tech, index) => (
              <span key={index} className="px-3 py-1 bg-purple-100 text-purple-700 text-sm rounded-full font-medium">
                {tech}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  const renderActions = () => {
    const actionConfigs = {
      "Applied": {
        icon: Eye,
        title: "New Proposal Received",
        description: "Review this proposal and take action. You can shortlist, hire directly, or reject the proposal.",
        style: "border-blue-300 bg-gradient-to-r from-blue-50 to-cyan-50",
        buttons: [
          { type: "button", text: "📋 Shortlist", onClick: () => handleStatusUpdate("Shortlisted"), className: "bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700" },
          { type: "button", text: "✅ Hire (Direct)", onClick: () => handleStatusUpdate("Hired"), className: "bg-gradient-to-r from-green-600 to-emerald-600 text-white hover:from-green-700 hover:to-emerald-700" },
          { type: "button", text: "❌ Reject", onClick: () => handleStatusUpdate("Rejected"), className: "bg-gradient-to-r from-red-600 to-pink-600 text-white hover:from-red-700 hover:to-pink-700" }
        ]
      },
      "Shortlisted": {
        icon: Star,
        title: "Proposal Shortlisted",
        description: "This proposal has been shortlisted. You can now communicate with the agency, request contact details, or proceed with hiring.",
        style: "border-yellow-300 bg-gradient-to-r from-yellow-50 to-amber-50",
        buttons: [
          { type: "link", href: "/messages", className: "bg-gradient-to-r from-yellow-600 to-amber-600 text-white hover:from-yellow-700 hover:to-amber-700", text: "💬 Initiate Chat", icon: MessageSquare },
          { type: "button", text: "📞 Request Contact", onClick: handleRequestContact, className: "bg-gradient-to-r from-purple-600 to-indigo-600 text-white hover:from-purple-700 hover:to-indigo-700 flex items-center gap-2", icons: [Mail, Phone] },
          { type: "button", text: "✅ Hire Now", onClick: () => handleStatusUpdate("Hired"), className: "bg-gradient-to-r from-green-600 to-emerald-600 text-white hover:from-green-700 hover:to-emerald-700" },
          { type: "button", text: "📋 Request Detailed Proposal", onClick: () => handleStatusUpdate("detailed_requested"), className: "bg-gradient-to-r from-blue-600 to-cyan-600 text-white hover:from-blue-700 hover:to-cyan-700" },
          { type: "button", text: "❌ Reject", onClick: () => handleStatusUpdate("Rejected"), className: "bg-gradient-to-r from-red-600 to-pink-600 text-white hover:from-red-700 hover:to-pink-700" }
        ]
      },
      "Hired": {
        icon: CheckCircle,
        title: "🎉 Agency Hired!",
        description: "Excellent! The proposal has been accepted and the project is now active. You can now communicate directly with the agency and track project progress.",
        style: "border-green-300 bg-gradient-to-r from-green-50 to-emerald-50",
        link: { href: "/messages", text: "💬 Start Project Communication", className: "text-sm bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:from-indigo-700 hover:to-purple-700 transform hover:-translate-y-0.5" }
      },
      "detailed_requested": {
        icon: Clock,
        title: "📋 Detailed Proposal Requested",
        description: "Your request for a detailed proposal has been sent. The agency will submit their detailed milestone and cost breakdown soon.",
        style: "border-blue-300 bg-gradient-to-r from-blue-50 to-indigo-50",
        link: { href: "/messages", text: "💬 Start Project Communication", className: "text-sm bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:from-indigo-700 hover:to-purple-700 transform hover:-translate-y-0.5" }
      },
      "detailed_submitted": {
        icon: CheckCircle,
        title: "📋 Detailed Proposal Received",
        description: "The agency has submitted their detailed proposal with milestones and cost breakdown. Review the details above and take action.",
        style: "border-green-300 bg-gradient-to-r from-green-50 to-emerald-50",
        buttons: [
          { type: "button", text: "✅ Accept & Finalize", onClick: () => handleStatusUpdate("Hired"), className: "bg-gradient-to-r from-green-600 to-emerald-600 text-white hover:from-green-700 hover:to-emerald-700" },
          { type: "link", href: "/messages", className: "bg-gradient-to-r from-yellow-600 to-amber-600 text-white hover:from-yellow-700 hover:to-amber-700", text: "💬 Discuss Details", icon: MessageSquare },
          { type: "button", text: "📞 Request Contact", onClick: handleRequestContact, className: "bg-gradient-to-r from-purple-600 to-indigo-600 text-white hover:from-purple-700 hover:to-indigo-700 flex items-center gap-2", icons: [Mail, Phone] },
          { type: "button", text: "❌ Reject Proposal", onClick: () => handleStatusUpdate("Rejected"), className: "bg-gradient-to-r from-red-600 to-pink-600 text-white hover:from-red-700 hover:to-pink-700" }
        ]
      },
      "Accepted": {
        icon: CheckCircle,
        title: "🎉 Project Active!",
        description: "Excellent! The proposal has been accepted and the project is now active. You can now communicate directly with the agency and track project progress.",
        style: "border-blue-300 bg-gradient-to-r from-blue-50 to-indigo-50",
        link: { href: "/messages", text: "💬 Start Project Communication", className: "text-sm bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:from-indigo-700 hover:to-purple-700 transform hover:-translate-y-0.5" }
      },
      "Rejected": {
        icon: XCircle,
        title: "Proposal Rejected",
        description: "This proposal has been rejected. You can review other proposals or post a new project requirement.",
        style: "border-red-300 bg-gradient-to-r from-red-50 to-pink-50"
      },
      "Cancelled": {
        icon: XCircle,
        title: "Proposal Cancelled",
        description: "This proposal has been cancelled.",
        style: "border-red-300 bg-gradient-to-r from-red-50 to-pink-50"
      }
    };

    const config = actionConfigs[proposal.status];
    if (!config) return null;

    return (
      <div className={`border p-6 rounded-xl shadow-sm ${config.style}`}>
        <div className="flex items-start gap-4">
          <div className="p-2 bg-blue-100 rounded-lg">
            <config.icon className="w-5 h-5 text-blue-600" />
          </div>
          <div className="flex-1">
            <h4 className="text-lg font-semibold mb-1 text-blue-700">{config.title}</h4>
            <p className="mb-4 leading-relaxed text-gray-700">{config.description}</p>
            
            {config.waitingMessage && (
              <div className="mt-3 flex items-center gap-2 text-blue-600">
                <div className="w-2 h-2 bg-blue-600 rounded-full animate-pulse"></div>
                <span className="text-sm font-medium">{config.waitingMessage}</span>
              </div>
            )}
            
            {config.buttons && (
              <div className="flex flex-wrap gap-3">
                {config.buttons.map((button, index) => {
                  if (button.type === "link") {
                    return (
                      <ActionLink key={index} href={button.href} className={button.className}>
                        {button.icon && <button.icon className="w-4 h-4" />}
                        {button.text}
                      </ActionLink>
                    );
                  }
                  return (
                    <ActionButton key={index} onClick={button.onClick} className={button.className}>
                      {button.icons ? (
                        <>
                          {button.icons.map((Icon, iconIndex) => (
                            <Icon key={iconIndex} className="w-4 h-4" />
                          ))}
                          {button.text}
                        </>
                      ) : (
                        button.text
                      )}
                    </ActionButton>
                  );
                })}
              </div>
            )}
            
            {config.link && (
              <ActionLink href={config.link.href} className={config.link.className}>
                <MessageSquare className="w-4 h-4" />
                {config.link.text}
              </ActionLink>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="pt-6 flex flex-col gap-6">
      {renderProposalSummary()}
      {renderMilestones()}
      
      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
        <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <Users className="w-5 h-5 text-blue-600" />
          Company Actions
        </h3>
        {renderActions()}
      </div>
      
      {/* Payment Modal */}
      {paymentMilestone && (
        <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex justify-center items-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm p-6 text-center space-y-4">
            <p className="text-lg font-semibold text-gray-800">
              You are about to pay for:
            </p>
            <p className="text-2xl font-bold text-blue-600">
              {paymentMilestone.name}
            </p>
            <p className="text-4xl font-bold text-green-600">
              ${paymentMilestone.amount}
            </p>
            <div className="flex gap-4 justify-center mt-6">
              <button
                onClick={() => setPaymentMilestone(null)}
                className="px-6 py-3 rounded-lg bg-gray-200 text-gray-800 font-medium hover:bg-gray-300 transition"
              >
                Cancel
              </button>
              <CheckoutButton
                milestone={paymentMilestone}
                proposal={proposal}
                onClose={() => setPaymentMilestone(null)}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CompanyProposalView;