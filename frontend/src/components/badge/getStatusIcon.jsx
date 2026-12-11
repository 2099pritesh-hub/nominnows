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
} from "lucide-react";

const statusMap = {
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
  default: {
    color: "gray",
    icon: Circle,
    text: "Unknown",
  },
};

const getStatusBadge = (status) => {
  const s = status?.toLowerCase?.();
  const { color, icon: Icon, text } = statusMap[s] || statusMap.default;

  const colorClassMap = {
    slate: "bg-gradient-to-r from-slate-50 to-slate-100 text-slate-800 border-slate-300 shadow-sm",
    blue: "bg-gradient-to-r from-blue-50 to-sky-100 text-blue-800 border-blue-300 shadow-sm",
    amber: "bg-gradient-to-r from-amber-50 to-yellow-100 text-amber-800 border-amber-300 shadow-sm",
    cyan: "bg-gradient-to-r from-cyan-50 to-teal-100 text-cyan-800 border-cyan-300 shadow-sm",
    purple: "bg-gradient-to-r from-purple-50 to-violet-100 text-purple-800 border-purple-300 shadow-sm",
    orange: "bg-gradient-to-r from-orange-50 to-red-100 text-orange-800 border-orange-300 shadow-sm",
    emerald: "bg-gradient-to-r from-emerald-50 to-green-100 text-emerald-800 border-emerald-300 shadow-sm",
    green: "bg-gradient-to-r from-green-50 to-lime-100 text-green-800 border-green-300 shadow-sm",
    red: "bg-gradient-to-r from-red-50 to-rose-100 text-red-800 border-red-300 shadow-sm",
    gray: "bg-gradient-to-r from-gray-50 to-slate-100 text-gray-800 border-gray-300 shadow-sm",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border ${
        colorClassMap[color] || colorClassMap.gray
      } transition-all duration-300 hover:shadow-md hover:scale-105 transform`}
    >
      <Icon className="w-3.5 h-3.5" />
      {text}
    </span>
  );
};

export default getStatusBadge;