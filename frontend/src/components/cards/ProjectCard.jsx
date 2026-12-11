"use client";
import React from "react";
import {
  MapPin,
  Briefcase,
  DollarSign,
  Clock,
  ArrowRight,
  CheckCircle,
  Megaphone,
  Star,
  Users,
  Eye,
  Calendar,
  Award,
  TrendingUp,
  Heart,
  MessageCircle,
  Share2,
  Bookmark,
  MoreHorizontal,
  Settings,
  Tag,
  ShieldCheck,
  Handshake,
  Zap,
  TrashIcon,
} from "lucide-react";

import DaysFormate from "../Dayformate";

const Link = ({ href, className, children }) => {
  return (
    <a href={href} className={className}>
      {children}
    </a>
  );
};

const ProjectCard = ({
  project,
  roleId,
  linkedinStyle,
  enhancedStyle,
  hasSubmittedProposal,
}) => {
  const {
    id,
    project_name,
    status,
    description,
    min_budget,
    max_budget,
    tech_stack,
    timeline,
    region,
    created_at,
    project_type,
    proposal_count,
    commission_model,
  } = project;


  const formatBudget = (amount) => {
    if (amount === undefined || amount === null) return "Negotiable";
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const getBudgetRange = () => {
    if (min_budget && max_budget) {
      return `${formatBudget(min_budget)} - ${formatBudget(max_budget)}`;
    } else if (min_budget) {
      return `From ${formatBudget(min_budget)}`;
    } else if (max_budget) {
      return `Up to ${formatBudget(max_budget)}`;
    }
    return "Budget negotiable";
  };

  const getStatusColor = (currentStatus) => {
    switch (currentStatus?.toLowerCase()) {
      case "active":
        return "bg-green-100 text-green-800 border-green-200";
      case "completed":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "pending":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "draft":
        return "bg-gray-100 text-gray-800 border-gray-200";
      default:
        return "bg-purple-100 text-purple-800 border-purple-200";
    }
  };

  return (
    <div className="">
      {/* Header Section */}
      <div className="p-5 pb-3">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center space-x-4">
            {/* Company/Client Avatar */}
            <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-xl shadow-md">
              {project_name?.charAt(0)?.toUpperCase() || "P"}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <Link href={`/projects/${id}`} className="block group mb-3">
                  <h2 className="text-2xl font-extrabold text-gray-900 leading-tight group-hover:text-blue-700 transition-colors cursor-pointer">
                    <Zap className="inline-block w-6 h-6 mr-2 text-yellow-500 transform -rotate-12" />
                    {project_name}
                  </h2>
                </Link>
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusColor(
                    status
                  )}`}
                >
                  {status
                    ? status.charAt(0).toUpperCase() + status.slice(1)
                    : "Active"}
                </span>
              </div>
              <p className="text-sm text-gray-600 flex items-center mt-1">
                <Calendar className="w-3.5 h-3.5 mr-1.5 text-gray-500" />
                <DaysFormate created_at={created_at} />
                {region && (
                  <>
                    <span className="mx-2 text-gray-400">•</span>
                    <MapPin className="w-3.5 h-3.5 mr-1.5 text-gray-500" />
                    <span className="font-medium">{region}</span>
                  </>
                )}
              </p>
            </div>
          </div>
          {/* <button className="text-gray-400 hover:text-gray-700 p-2 rounded-full hover:bg-gray-100 transition-colors">
            <MoreHorizontal className="w-5 h-5" />
          </button> */}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="px-5 pb-4">
        {/* Description */}
        <div className="mb-5">
          <p className="text-gray-700 leading-relaxed text-base line-clamp-3">
            {description ||
              "Exciting new project opportunity! We're looking for talented developers to join our team and make an impact. This project involves cutting-edge technology and offers a chance to work with a dynamic and innovative team."}
          </p>
        </div>

        {/* Key Project Info Grid */}
        <div className="bg-gray-50 rounded-lg p-5 mb-5 border border-gray-100 grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Budget */}
          <div className="flex items-center p-3 rounded-lg bg-white shadow-sm border border-gray-100">
            <div className="bg-green-100 p-3 rounded-full mr-3 flex-shrink-0">
              <DollarSign className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <div className="text-sm text-gray-600">Budget Range</div>
              <div className="font-bold text-green-700 text-lg">
                {getBudgetRange()}
              </div>
            </div>
          </div>

          {/* Timeline */}
          <div className="flex items-center p-3 rounded-lg bg-white shadow-sm border border-gray-100">
            <div className="bg-blue-100 p-3 rounded-full mr-3 flex-shrink-0">
              <Clock className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <div className="text-sm text-gray-600">Timeline</div>
              <div className="font-bold text-blue-700 text-lg">
                {timeline ? `${timeline} weeks` : "Flexible"}
              </div>
            </div>
          </div>

          {/* Project Type */}
          <div className="flex items-center p-3 rounded-lg bg-white shadow-sm border border-gray-100">
            <div className="bg-purple-100 p-3 rounded-full mr-3 flex-shrink-0">
              <Briefcase className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <div className="text-sm text-gray-600">Project Type</div>
              <div className="font-bold text-purple-700 text-lg">
                {project_type
                  ? project_type
                      .replace("-", " ")
                      .split(" ")
                      .map(
                        (word) => word.charAt(0).toUpperCase() + word.slice(1)
                      )
                      .join(" ")
                  : "N/A"}
              </div>
            </div>
          </div>

          {/* Proposals Count */}
          <div className="flex items-center p-3 rounded-lg bg-white shadow-sm border border-gray-100">
            <div className="bg-red-100 p-3 rounded-full mr-3 flex-shrink-0">
              <Users className="w-5 h-5 text-red-600" />
            </div>
            <div>
              <div className="text-sm text-gray-600">Proposals</div>
              <div className="font-bold text-red-700 text-lg">
                {proposal_count !== undefined ? proposal_count : "0"} received
              </div>
            </div>
          </div>
        </div>

        {/* Tech Stack */}
        {tech_stack && tech_stack.length > 0 && (
          <div className="mb-5">
            <h4 className="text-gray-700 font-semibold mb-3 flex items-center">
              <Tag className="w-4 h-4 mr-2 text-gray-500" />
              Technology Stack
            </h4>
            <div className="flex flex-wrap gap-2">
              {tech_stack.slice(0, 6).map((tech, index) => (
                <span
                  key={index}
                  className="inline-flex items-center px-4 py-2 text-sm font-medium text-blue-800 bg-blue-50 rounded-full shadow-sm hover:bg-blue-100 transition-colors cursor-pointer"
                >
                  #{tech.replace(/\s+/g, "")}
                </span>
              ))}
              {tech_stack.length > 6 && (
                <span className="inline-flex items-center px-4 py-2 text-sm text-gray-600 bg-gray-100 rounded-full shadow-sm">
                  +{tech_stack.length - 6} more
                </span>
              )}
            </div>
          </div>
        )}

        {/* Commission Model Badge */}
        <div className="mb-5">
          {commission_model === "escrow" ? (
            <div className="inline-flex items-center px-4 py-2.5 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg text-sm shadow-md">
              <ShieldCheck className="w-4 h-4 mr-2 text-blue-600" />
              <span className="font-bold text-blue-800">Escrow Protected</span>
              <span className="text-blue-600 ml-1">(15% platform fee)</span>
            </div>
          ) : (
            <div className="inline-flex items-center px-4 py-2.5 bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-lg text-sm shadow-md">
              <Handshake className="w-4 h-4 mr-2 text-green-600" />
              <span className="font-bold text-green-800">Direct Deal</span>
              <span className="text-green-600 ml-1">(0% platform fee)</span>
            </div>
          )}
        </div>
      </div>

      {/* Action Bar */}
      <div className="border-t border-gray-100 px-5 py-4 bg-gray-50 flex items-center justify-between">
        <div className="flex items-center space-x-6">
          <button className="flex items-center space-x-2 text-gray-600 hover:text-blue-700 transition-colors group">
            <div className="p-2 rounded-full group-hover:bg-blue-100 transition-colors">
              <Heart className="w-4 h-4" />
            </div>
            <span className="text-sm font-medium hidden sm:block">Like</span>
          </button>

          <button className="flex items-center space-x-2 text-gray-600 hover:text-green-700 transition-colors group">
            <div className="p-2 rounded-full group-hover:bg-green-100 transition-colors">
              <MessageCircle className="w-4 h-4" />
            </div>
            <span className="text-sm font-medium hidden sm:block">Comment</span>
          </button>

          <button className="flex items-center space-x-2 text-gray-600 hover:text-purple-700 transition-colors group">
            <div className="p-2 rounded-full group-hover:bg-purple-100 transition-colors">
              <Share2 className="w-4 h-4" />
            </div>
            <span className="text-sm font-medium hidden sm:block">Share</span>
          </button>
        </div>

        <div className="flex items-center space-x-3">
          <button className="text-gray-500 hover:text-gray-700 p-2 rounded-full hover:bg-gray-100 transition-colors">
            <Bookmark className="w-4 h-4" />
          </button>

          {/* Conditional Action Button */}
          {roleId !== 1 && !hasSubmittedProposal  &&  status !== "hired"? (
            <Link
              href={`/projects/${id}`}
              className="inline-flex items-center px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow-md transition-colors group"
            >
              Apply Now
              <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
            </Link>
          ) : (
            roleId === 1 && (
              <div className="flex justify-around gap-6">
                <Link
                  href={`/projects/${id}`}
                  className="inline-flex items-center px-5 py-2.5 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg shadow-md transition-colors group"
                >
                  Manage Project
                  <Settings className="w-4 h-4 ml-2 group-hover:rotate-45 transition-transform" />
                </Link>

                <Link
                  href={`/projects/${id}`}
                  className="inline-flex items-center px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg shadow-md transition-colors group"
                >
                  Delete Project
                  <TrashIcon className="w-4 h-4 ml-2 group-hover:rotate-45 transition-transform" />
                </Link>
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
};

export default ProjectCard;
