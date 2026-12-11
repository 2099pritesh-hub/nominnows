import { useEffect, useMemo, useState } from "react";
import {
  MessageSquare,
  Check,
  X,
  Clock,
  Edit,
  DollarSign,
  Calendar,
  Briefcase,
  Star,
  Plus,
} from "lucide-react";
import Link from "next/link";

import MilestoneModal from "@/components/modals/MilestoneModal";
import MilestoneUpdateModal from "./MilestoneUpdateModal";

const AgencyProposalView = ({
  proposal,
  setShowDetailedProposalModal,
  setIsDetailedProposalUpdate,
  handleStatusUpdate,
  handleMilestoneUpdate,
}) => {
  const [showModal, setShowModal] = useState(false);
  const [updatingMilestoneId, setUpdatingMilestoneId] = useState(null);
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [selectedMilestone, setSelectedMilestone] = useState(null);

  console.log("proposal ==<<<>>>", proposal);

  if (!proposal) return null;

  const handleMilestoneAction = async (milestoneId, action) => {
    if (action === "UPDATE") {
      setSelectedMilestone(
        proposal.milestones.find((m) => m.id === milestoneId)
      );
      setShowUpdateModal(true);
      return;
    }
    setUpdatingMilestoneId(milestoneId);
    try {
      await handleMilestoneUpdate?.(milestoneId, action);
    } catch (error) {
      console.error("Error updating milestone:", error);
    } finally {
      setUpdatingMilestoneId(null);
    }
  };

  console.log("proposal ==<<<<>>", proposal);

  // Ensure proposal object
  if (!proposal) return null;

  // Auto-suggest adding a milestone if none exist
  const hasNoMilestones = useMemo(
    () => !proposal.milestones || proposal.milestones.length === 0,
    [proposal.milestones]
  );
  useEffect(() => {
    // Open the modal automatically if no milestones exist
    if (hasNoMilestones) setSelectedMilestone(null);
  }, [hasNoMilestones]);

  const handleOpenCreate = () => {
    setSelectedMilestone(null);
    setShowModal(true);
  };

  const handleOpenEdit = (milestone) => {
    setSelectedMilestone(milestone);
    setShowModal(true);
  };

  const getStatusStyle = (status) => {
    const styles = {
      approved:
        "border-green-300 bg-gradient-to-r from-green-50 to-emerald-50 bg-green-100 text-green-600",
      rejected:
        "border-red-300 bg-gradient-to-r from-red-50 to-pink-50 bg-red-100 text-red-600",
      changes:
        "border-amber-300 bg-gradient-to-r from-amber-50 to-yellow-50 bg-amber-100 text-amber-600",
    };
    return (
      styles[status] ||
      "border-gray-200 bg-gradient-to-r from-gray-50 to-slate-50 bg-gray-100 text-gray-600"
    );
  };

  const SectionHeader = ({ icon: Icon, title, subtitle, count }) => (
    <div className="mb-6 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="rounded-lg bg-blue-100 p-2">
          <Icon className="h-5 w-5 text-blue-600" />
        </div>
        <div>
          <h3 className="text-xl font-semibold text-gray-800">{title}</h3>
          <p className="text-sm text-gray-600">{subtitle}</p>
        </div>
      </div>
      {typeof count === "number" && (
        <div className="text-right">
          <span className="text-2xl font-bold text-blue-600">{count}</span>
          <p className="text-xs uppercase tracking-wider text-gray-500">
            milestone{count !== 1 ? "s" : ""}
          </p>
        </div>
      )}
    </div>
  );

  const renderMilestoneActions = (milestone) => {
    if (
      !["detailed_submitted", "Negotiation", "Accepted", "Hired"].includes(
        proposal.status
      )
    )
      return null;

    const actions = {
      approved: {
        bg: "bg-green-50",
        border: "border-green-200",
        text: "text-green-700",
        message: "Milestone Approved - No actions required",
        icon: Check,
      },
      changes: {
        bg: "bg-amber-50",
        border: "border-amber-200",
        text: "text-amber-700",
        message: "Changes Requested",
        hasButton: true,
      },
      rejected: {
        bg: "bg-red-50",
        border: "border-red-200",
        text: "text-red-700",
        message: "Milestone Rejected - Contact client for clarification",
        icon: X,
      },
      pending: {
        bg: "bg-gray-50",
        border: "border-gray-200",
        text: "text-gray-600",
        message: "Waiting for company review - No actions available",
        icon: Clock,
      },
    };

    const action = actions[milestone.status];
    if (!action) return null;

    return (
      <div
        className={`mt-3 p-3 ${action.bg} border ${action.border} rounded-lg`}
      >
        <div
          className={`flex items-center ${
            action.hasButton ? "justify-between" : "gap-2"
          } ${action.text}`}
        >
          <div className="flex items-center gap-2">
            {action.icon && <action.icon className="w-4 h-4" />}
            <span className="text-sm font-medium">{action.message}</span>
          </div>
          {action.hasButton && (
            <button
              onClick={() => handleMilestoneAction(milestone.id, "UPDATE")}
              disabled={updatingMilestoneId === milestone.id}
              className="px-4 py-2 bg-amber-600 text-white text-sm rounded-lg hover:bg-amber-700 transition-colors disabled:opacity-50 flex items-center gap-2"
            >
              {updatingMilestoneId === milestone.id ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Updating...
                </>
              ) : (
                <>
                  <Edit className="w-4 h-4" />
                  Update Milestone
                </>
              )}
            </button>
          )}
        </div>
      </div>
    );
  };

  const InfoCard = ({
    icon: Icon,
    label,
    value,
    iconColor = "text-green-600",
  }) => (
    <div className="rounded-lg border border-gray-100 bg-white/70 p-4 shadow-sm">
      <div className="mb-2 flex items-center gap-2">
        <Icon className={`h-4 w-4 ${iconColor}`} />
        <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
          {label}
        </p>
      </div>
      <p className="text-lg font-bold text-gray-800">{value}</p>
    </div>
  );

  const renderMilestones = () => {
    const list = proposal.milestones || [];

    return (
      <div className="mb-8 rounded-xl border border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50 p-6 shadow-sm">
        {proposal.status === "Hired" && (
          <div className="mb-4 flex items-center justify-between">
            <SectionHeader
              icon={Briefcase}
              title="Project Milestones"
              subtitle="Track your proposal progress"
              count={list.length}
            />
            <button
              onClick={handleOpenCreate}
              className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-indigo-600 to-purple-600 px-4 py-2 text-sm font-medium text-white shadow-md hover:from-indigo-700 hover:to-purple-700"
            >
              <Plus className="h-4 w-4" /> Add Milestone
            </button>
          </div>
        )}

        {proposal.status === "Hired" && list.length === 0 && (
          <div className="rounded-xl border border-amber-300 bg-amber-50 p-5 text-amber-800">
            <p className="mb-3 font-medium">No milestones yet</p>
            <p className="text-sm">
              At least <span className="font-semibold">one milestone</span> is
              required. Payments are released only after a milestone is
              approved.
            </p>
            <div className="mt-4">
              <button
                onClick={handleOpenCreate}
                className="inline-flex items-center gap-2 rounded-lg bg-amber-600 px-4 py-2 text-sm font-medium text-white hover:bg-amber-700"
              >
                <Plus className="h-4 w-4" /> Create First Milestone
              </button>
            </div>
          </div>
        )}

        {list.length > 0 && proposal.status === "Hired" && (
          <div className="space-y-4">
            {list.map((milestone, index) => {
              const statusStyle = getStatusStyle(milestone.status);
              const badgeTone = statusStyle.split(" ").slice(-2).join(" ");
              const borderClass =
                statusStyle.match(/border-\w+-\d+/)?.[0] || "border-gray-200";

              return (
                <div
                  key={milestone.id || index}
                  className={`rounded-xl border p-6 shadow-sm transition-all hover:shadow-md ${statusStyle} bg-white`}
                >
                  <div className="mb-4 flex items-start justify-between">
                    <div className="flex-1">
                      <div className="mb-2 flex items-center gap-3">
                        <div
                          className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${badgeTone}`}
                        >
                          {index + 1}
                        </div>
                        <h4 className="text-lg font-semibold text-gray-800">
                          {milestone.name || `Milestone ${index + 1}`}
                        </h4>
                      </div>
                      {milestone.description && (
                        <p className="ml-11 text-sm leading-relaxed text-gray-600">
                          {milestone.description}
                        </p>
                      )}
                    </div>
                    <span
                      className={`rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-wider shadow-sm border ${badgeTone} ${borderClass}`}
                    >
                      {(milestone.status || "pending").toUpperCase()}
                    </span>
                  </div>

                  <div className="mb-4 grid grid-cols-2 gap-4">
                    <InfoCard
                      icon={DollarSign}
                      label="Amount"
                      value={`$${Number(
                        milestone.amount || 0
                      ).toLocaleString()}`}
                    />
                    <InfoCard
                      icon={Calendar}
                      label="Due Date"
                      value={
                        milestone.due_date
                          ? new Date(milestone.due_date).toLocaleDateString(
                              "en-US",
                              {
                                year: "numeric",
                                month: "short",
                                day: "numeric",
                              }
                            )
                          : "Not specified"
                      }
                      iconColor="text-blue-600"
                    />
                  </div>
                  {/* Render Comments if available */}
                  {milestone.comments && milestone.comments.length > 0 && (
                    <div className="mb-4 ml-11 p-4 rounded-lg border border-gray-200 bg-gray-50">
                      <h5 className="mb-1 text-sm font-semibold text-gray-700">
                        Comments:
                      </h5>
                      <p className="text-gray-700 text-sm whitespace-pre-wrap">
                        {milestone.comments}
                      </p>
                    </div>
                  )}

                  {renderMilestoneActions(milestone)}
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  const renderProposalSummary = () => (
    <div className="mb-8 rounded-xl border border-purple-200 bg-gradient-to-r from-purple-50 to-pink-50 p-6 shadow-sm">
      <SectionHeader
        icon={Star}
        title="Your Proposal Summary"
        subtitle="Overview of your submitted proposal"
      />
      <div className="mb-4 grid grid-cols-1 gap-4 md:grid-cols-3">
        <InfoCard
          icon={DollarSign}
          label="Total Cost"
          value={`$${proposal.cost?.toLocaleString?.() || "N/A"}`}
        />
        <InfoCard
          icon={Clock}
          label="Timeline"
          value={`${proposal.timeline || "N/A"}${
            proposal.timeline ? " Weeks" : ""
          }`}
          iconColor="text-blue-600"
        />
        <InfoCard
          icon={Briefcase}
          label="Project"
          value={proposal.project_name || "N/A"}
          iconColor="text-purple-600"
        />
      </div>
      {Array.isArray(proposal.tech_stack) && proposal.tech_stack.length > 0 && (
        <div className="rounded-lg border border-purple-100 bg-white/70 p-4 shadow-sm">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-500">
            Tech Stack
          </p>
          <div className="flex flex-wrap gap-2">
            {proposal.tech_stack.map((tech, i) => (
              <span
                key={i}
                className="rounded-full bg-purple-100 px-3 py-1 text-sm font-medium text-purple-700"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  const ActionButton = ({ onClick, className, children }) => (
    <button
      onClick={onClick}
      className={`rounded-lg px-5 py-2 font-medium shadow-md transition-all hover:-translate-y-0.5 hover:shadow-lg ${className}`}
    >
      {children}
    </button>
  );

  const renderActions = () => {
    const actionConfigs = {
      Hired: {
        title: "🎉 Congratulations! The company has hired you.",
        description:
          "Congratulations! Your proposal has been hired. The project is now active and you can begin communication with the client..",
        link: {
          href: "/messages",
          text: "Start Messaging Client",
          icon: MessageSquare,
        },
        style: "border-blue-300 bg-gradient-to-r from-blue-50 to-cyan-50",
      },
      detailed_requested: {
        title:
          "🎉 Congratulations! The company has requested detailed proposal.",
        description:
          "Please submit your detailed milestone and cost breakdown to proceed with the project.",
        button: {
          text: "Submit Detailed Proposal",
          onClick: () => {
            setIsDetailedProposalUpdate(false);
            setShowDetailedProposalModal(true);
          },
        },
        style: "border-blue-300 bg-gradient-to-r from-blue-50 to-cyan-50",
      },
      Negotiation: {
        title: "Negotiation in Progress",
        description:
          "The client has provided feedback. Choose your next action.",
        buttons: [
          {
            text: "Accept Final Offer",
            onClick: () => handleStatusUpdate("Accepted"),
            className:
              "bg-gradient-to-r from-green-600 to-emerald-600 text-white hover:from-green-700 hover:to-emerald-700",
          },
          {
            text: "Propose Counter Changes",
            onClick: () => {
              setIsDetailedProposalUpdate(true);
              setShowDetailedProposalModal(true);
            },
            className:
              "bg-gradient-to-r from-yellow-600 to-amber-600 text-white hover:from-yellow-700 hover:to-amber-700",
          },
          {
            text: "Cancel Negotiation",
            onClick: () => handleStatusUpdate("Cancelled"),
            className:
              "bg-gradient-to-r from-red-600 to-pink-600 text-white hover:from-red-700 hover:to-pink-700",
          },
        ],
        style: "border-amber-300 bg-gradient-to-r from-amber-50 to-orange-50",
      },

      detailed_submitted: {
        title: "Proposal Details Submitted!",
        description:
          "Your proposal details have been submitted successfully. The company is now reviewing your submission, and you will be notified once a decision is made.",
        link: {
          href: "/messages",
          text: "Start Messaging Client",
          icon: MessageSquare,
        },
        style: "border-green-300 bg-gradient-to-r from-green-50 to-emerald-50",
      },

      Accepted: {
        title: "🎉 Proposal Accepted!",
        description:
          "Congratulations! Your proposal has been accepted. The project is now active and you can begin communication with the client.",
        link: {
          href: "/messages",
          text: "Start Messaging Client",
          icon: MessageSquare,
        },
        style: "border-green-300 bg-gradient-to-r from-green-50 to-emerald-50",
      },
      Rejected: {
        title: "Proposal Rejected",
        description:
          "This proposal has been rejected. Consider reviewing the client's feedback and improving your future proposals.",
        style: "border-red-300 bg-gradient-to-r from-red-50 to-pink-50",
      },
      Cancelled: {
        title: "Proposal Cancelled",
        description: "This proposal has been cancelled.",
        style: "border-red-300 bg-gradient-to-r from-red-50 to-pink-50",
      },
    };

    const config = actionConfigs[proposal.status];
    if (!config) return null;

    return (
      <div
        className={`border p-6 text-gray-700 ${config.style} rounded-xl shadow-sm`}
      >
        <div className="flex items-start gap-4">
          <div className="rounded-lg bg-blue-100 p-2">
            <Briefcase className="h-5 w-5 text-blue-600" />
          </div>
          <div className="flex-1">
            <p className="mb-3 text-lg font-semibold">{config.title}</p>
            <p className="mb-4">{config.description}</p>
            {config.button && (
              <ActionButton
                onClick={config.button.onClick}
                className="transform bg-gradient-to-r from-green-600 to-emerald-600 text-white hover:from-green-700 hover:to-emerald-700"
              >
                {config.button.text}
              </ActionButton>
            )}
            {config.buttons && (
              <div className="flex flex-wrap gap-3">
                {config.buttons.map((btn, idx) => (
                  <ActionButton
                    key={idx}
                    onClick={btn.onClick}
                    className={btn.className}
                  >
                    {btn.text}
                  </ActionButton>
                ))}
              </div>
            )}
            {config.link && (
              <Link
                href={config.link.href}
                className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-3 text-sm font-medium text-white shadow-md transition-all hover:-translate-y-0.5 hover:from-indigo-700 hover:to-purple-700 hover:shadow-lg"
              >
                <config.link.icon className="h-4 w-4" />
                {config.link.text}
              </Link>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-6 pt-6">
      {renderProposalSummary()}
      {proposal.commission_model === "escrow" && renderMilestones()}

      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h3 className="mb-4 flex items-center gap-2 text-xl font-semibold text-gray-800">
          <MessageSquare className="h-5 w-5 text-blue-600" />
          Your Actions (Agency)
        </h3>
        {renderActions()}
      </div>

      <MilestoneUpdateModal
        isOpen={showUpdateModal}
        onClose={() => setShowUpdateModal(false)}
        milestone={selectedMilestone}
        onUpdate={handleMilestoneUpdate}
      />

      {/* Inline modal for create/update */}
      <MilestoneModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        milestone={selectedMilestone}
        proposalId={proposal.id}
      />
    </div>
  );
};

export default AgencyProposalView;
