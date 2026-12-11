"use client";

import {
  FileText,
  PlayCircle,
  PauseCircle,
  Search,
  CheckCircle2,
  XCircle,
  Archive,
  Circle,
} from "lucide-react";

const projectStatusMap = {
  draft: {
    color: "slate",
    icon: FileText,
    text: "Draft",
  },
  active: {
    color: "blue",
    icon: PlayCircle,
    text: "Active",
  },

  hired: {
    color: "green",
    icon: PlayCircle,
    text: "Hired",
  },
  paused: {
    color: "amber",
    icon: PauseCircle,
    text: "Paused",
  },
  under_review: {
    color: "blue",
    icon: Search,
    text: "Under Review",
  },
  completed: {
    color: "emerald",
    icon: CheckCircle2,
    text: "Completed",
  },
  cancelled: {
    color: "red",
    icon: XCircle,
    text: "Cancelled",
  },
  archived: {
    color: "gray",
    icon: Archive,
    text: "Archived",
  },
  default: {
    color: "gray",
    icon: Circle,
    text: "Unknown",
  },
};

const getProjectStatusBadge = (status) => {
  const s = status?.toLowerCase?.();
  const { color, icon: Icon, text } = projectStatusMap[s] || projectStatusMap.default;

  const colorClassMap = {
    slate: "bg-slate-100 text-slate-700 border-slate-200",
    green: "bg-green-100 text-green-700 border-green-200",
    amber: "bg-amber-100 text-amber-700 border-amber-200",
    blue: "bg-blue-100 text-blue-700 border-blue-200",
    emerald: "bg-emerald-100 text-emerald-700 border-emerald-200",
    red: "bg-red-100 text-red-700 border-red-200",
    gray: "bg-gray-100 text-gray-700 border-gray-200",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border ${colorClassMap[color]} transition-all duration-200 hover:shadow-sm`}
    >
      <Icon className="w-3.5 h-3.5" />
      {text}
    </span>
  );
};

export default getProjectStatusBadge;
