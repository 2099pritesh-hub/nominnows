"use client";

import {
  Send,
  FileText,
  AlertCircle,
  ClipboardCheck,
  Star,
  MessageSquare,
  Briefcase,
  XCircle,
  CheckCircle2,
  Circle,
  Clock,
  CheckCircle,
} from "lucide-react";

const statusMap = {
  // Proposal statuses
  applied: {
    color: "slate",
    icon: Send,
    text: "Applied",
  },
  submitted: {
    color: "blue",
    icon: FileText,
    text: "Submitted",
  },
  detailed_requested: {
    color: "amber",
    icon: AlertCircle,
    text: "Details Requested",
  },
  detailed_submitted: {
    color: "cyan",
    icon: ClipboardCheck,
    text: "Details Submitted",
  },
  shortlisted: {
    color: "purple",
    icon: Star,
    text: "Shortlisted",
  },
  negotiation: {
    color: "orange",
    icon: MessageSquare,
    text: "In Negotiation",
  },
  hired: {
    color: "emerald",
    icon: Briefcase,
    text: "Hired",
  },
  rejected: {
    color: "red",
    icon: XCircle,
    text: "Rejected",
  },
  accepted: {
    color: "green",
    icon: CheckCircle2,
    text: "Accepted",
  },

  // Payment statuses
  completed: {
    color: "green",
    icon: CheckCircle,
    text: "Completed",
  },
  pending: {
    color: "amber",
    icon: Clock,
    text: "Pending",
  },
  failed: {
    color: "red",
    icon: XCircle,
    text: "Failed",
  },

  default: {
    color: "gray",
    icon: Circle,
    text: "Unknown",
  },
};

const colorClassMap = {
  slate: "bg-slate-100 text-slate-700 border-slate-200",
  blue: "bg-blue-100 text-blue-700 border-blue-200",
  amber: "bg-amber-100 text-amber-700 border-amber-200",
  cyan: "bg-indigo-100 text-indigo-700 border-indigo-200",
  purple: "bg-purple-100 text-purple-700 border-purple-200",
  orange: "bg-orange-100 text-orange-700 border-orange-200",
  emerald: "bg-emerald-100 text-emerald-700 border-emerald-200",
  green: "bg-green-100 text-green-700 border-green-200",
  red: "bg-red-100 text-red-700 border-red-200",
  gray: "bg-gray-100 text-gray-700 border-gray-200",
};

const getStatusBadge = (status) => {
  const s = status?.toLowerCase?.();
  const { color, icon: Icon, text } = statusMap[s] || statusMap.default;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border ${
        colorClassMap[color]
      } transition-all duration-200 hover:shadow-sm`}
    >
      <Icon className="w-3.5 h-3.5" />
      {text}
    </span>
  );
};

export default getStatusBadge;
