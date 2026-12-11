"use client";
import React, { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import Swal from "sweetalert2";
import {
  Calendar,
  Clock,
  DollarSign,
  FileText,
  Layers,
  Settings,
  ArrowLeft,
  Edit,
  Share2,
  Users,
  Award,
  StickyNote,
  Plus,
  BadgePercent,
  Shield,
  Handshake,
  MapPin,
  Briefcase,
} from "lucide-react";

import Header from "@/components/header/Header";
import Sidebar from "@/components/sidebar/Sidebar";
import ProjectRequirements from "@/components/projects/ProjectRequirements";
import ProjectTeamSection from "@/components/projects/ProjectTeamSection";
import ProjectSettings from "@/components/projects/ProjectSettings";
import ProposalForm from "@/components/proposals/ProposalForm";
import ProjectProposals from "@/components/projects/ProjectProposals";
import PageLoader from "@/components/ui/PageLoader";
import PageError from "@/components/ui/PageError";
import getStatusBadge from "@/components/badge/StatusBadge";
import getProjectStatusBadge from "@/components/badge/getProjectStatusBadge";
import getStatusIcon from "@/components/badge/getStatusIcon";
import { formatCurrency, formatDate, fetchProjectDetails } from "@/utils/api";

import { getCommissionModelDisplay } from "@/components/cards/CommissionModelCard";

const ProjectDetailsPage = () => {
  const router = useRouter();
  const { id } = router.query;

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("proposals");
  const [showProposalModal, setShowProposalModal] = useState(false);
  const [roleId, setRoleId] = useState(null);
  const [proposalData, setProposalData] = useState({
    approach: "<p>Write your proposal content here...</p>",
  });

  const loadProject = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem("token");
      const data = await fetchProjectDetails(id, token);
      setProject(data);

      if (data && data.proposals && data.proposals.length > 0) {
        data.proposals.forEach((proposal, index) => {
          console.log(`Proposal ${index + 1} content:`, proposal.content);
        });
      }
    } catch (err) {
      console.error("Error loading project:", err);
      setError(err.message || "Failed to load project");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (id) {
      setRoleId(parseInt(localStorage.getItem("role_id"), 10) || null);
      setProposalData((prev) => ({ ...prev, projectId: id }));
      loadProject();
    }
  }, [id, loadProject]);

  const handleDeleteProject = async (projectId) => {
    const token = localStorage.getItem("token");
    try {
      const result = await Swal.fire({
        title: "Are you sure?",
        text: "You won't be able to revert this!",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#dc2626",
        cancelButtonColor: "#6b7280",
        confirmButtonText: "Yes, delete it!",
      });

      if (result.isConfirmed) {
        const res = await fetch(
          `http://localhost:8000/api/projects/${projectId}`,
          {
            method: "DELETE",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
          }
        );
        if (!res.ok)
          throw new Error((await res.json()).message || "Delete failed");
        Swal.fire("Deleted!", "Project deleted successfully.", "success");
        router.push("/projects");
      }
    } catch (err) {
      Swal.fire("Error", err.message || "Delete failed", "error");
    }
  };

  // Check if user can submit proposal (roleId 2 and no existing proposals)
  const canSubmitProposal = () => {
    return roleId === 2 && (
      !project?.proposals || 
      project.proposals.length === 0 || 
      !project?.proposal_status || 
      project?.proposal_status === "" || 
      project?.proposal_status === "Unknown"
    );
  };

  console.log('project ==<<<>>', project)
  

  const commissionDisplay = getCommissionModelDisplay(project);

  if (loading) return <PageLoader message="Loading project details..." />;
  if (error || !project)
    return <PageError message={error || "Project not found."} />;

  const tabs = [
    { id: "requirements", label: "Requirements", icon: Layers },
    { id: "team", label: "Team", icon: Users },
  ];

  if (Number(roleId) === 1) {
    tabs.unshift({ id: "proposals", label: "Proposals", icon: Award });
  }

  tabs.push({ id: "settings", label: "Settings", icon: Settings });

  console.log("roleId type ==>", typeof roleId);
  console.log("Check Number(roleId) !== 2:", Number(roleId) !== 2);

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50">
      {/* Mobile sidebar toggle button */}
      <div className="lg:hidden fixed top-4 left-4 z-50">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="text-white bg-gray-800 p-2 rounded"
        >
          ☰
        </button>
      </div>

      {/* Fixed Sidebar */}
      <aside
        className={`bg-gray-900 text-white w-64 fixed z-40 inset-y-0 left-0 transform lg:translate-x-0 transition-transform duration-200 ease-in-out ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <Sidebar />
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col lg:ml-64">
        {/* Fixed Header */}
        <header className="fixed top-0 right-0 left-0 lg:left-64 z-20 bg-white shadow h-16">
          <Header
            title={
              <span className="hidden sm:inline">
                {project.projectName || "Project Details"}
              </span>
            }
          />
        </header>

        {/* Scrollable Content */}
        <main className="flex-1 overflow-y-auto pt-20 px-4 sm:px-6 lg:px-8 bg-gray-100">
          <div className="max-w-7xl mx-auto">
            <div className="bg-white rounded-2xl shadow-xl p-6 lg:p-8 mb-8 border border-gray-100">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div className="flex-1">
                  <button
                    onClick={() => router.back()}
                    className="flex items-center text-gray-500 hover:text-indigo-600 text-sm font-medium mb-4 transition-colors"
                  >
                    <ArrowLeft className="w-4 h-4 mr-1" /> Back to projects
                  </button>
                  <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-4">
                    <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 leading-tight">
                      {project.projectName}
                    </h1>
                    {getProjectStatusBadge(project.status)}
                  </div>
                </div>

                {/* Action buttons based on role */}
                {roleId === 1 && (
                  <div className="flex flex-col sm:flex-row gap-3">
                    <Link
                      href={`/projects/edit/${id}`}
                      className="flex items-center justify-center px-5 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                    >
                      <Edit className="w-4 h-4 mr-2" /> Update Project
                    </Link>
                    <button className="flex items-center justify-center px-5 py-2.5 bg-sky-500 text-white rounded-lg hover:bg-sky-600 transition-colors">
                      <Share2 className="w-4 h-4 mr-2" /> Share
                    </button>
                  </div>
                )}

                    {roleId === 2 && (
                      <div className="flex flex-col sm:flex-row gap-3 items-center">
                        {project.status === "hired" ? (
                          <div className="text-red-600 font-medium">
                            🚫 Project already hired → no proposals allowed
                          </div>
                        ) : project.proposals &&
                          project.proposals.length > 0 &&
                          project.proposal_status &&
                          project.proposal_status !== "" &&
                          project.proposal_status !== "Unknown" ? (
                          // ✅ Show proposal status if user has already applied
                          <div className="flex text-gray-800 font-medium items-center gap-2">
                            Proposal Status: {getStatusIcon(project?.proposal_status)}
                          </div>
                        ) : (
                          // 🟢 Otherwise allow submitting new proposal
                          <button
                            onClick={() => setShowProposalModal(true)}
                            className="flex items-center justify-center px-5 py-2.5 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors duration-200 font-medium"
                          >
                            <Plus className="w-4 h-4 mr-2" /> Submit Proposal
                          </button>
                        )}
                      </div>
                    )}

              </div>

              {/* Enhanced Project Info Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mt-8 border-t pt-6 border-gray-100">
                {/* Budget Range Card */}
                <div className="bg-gradient-to-br from-emerald-50 to-emerald-100 p-5 rounded-xl border border-emerald-200 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-center mb-3">
                    <DollarSign className="w-6 h-6 text-emerald-600 mr-2" />
                    <span className="text-emerald-800 text-sm font-semibold">Budget Range</span>
                  </div>
                  <div className="text-emerald-900">
                    <p className="text-lg font-bold">{formatCurrency(project.min_budget)}</p>
                    <p className="text-sm opacity-75">to {formatCurrency(project.max_budget)}</p>
                  </div>
                </div>

                {/* Timeline Card */}
                <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-5 rounded-xl border border-blue-200 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-center mb-3">
                    <Calendar className="w-6 h-6 text-blue-600 mr-2" />
                    <span className="text-blue-800 text-sm font-semibold">Timeline</span>
                  </div>
                  <div className="text-blue-900">
                    <p className="text-2xl font-bold">{project.timeline}</p>
                    <p className="text-sm opacity-75">Weeks</p>
                  </div>
                </div>

                {/* Commission Model Card */}
                <div className={`${commissionDisplay.bgColor} p-5 rounded-xl border ${commissionDisplay.borderColor} shadow-sm hover:shadow-md transition-shadow`}>
                  <div className="flex items-center mb-3">
                    <commissionDisplay.icon className={`w-6 h-6 ${commissionDisplay.iconColor} mr-2`} />
                    <span className={`${commissionDisplay.textColor} text-sm font-semibold`}>Commission Model</span>
                  </div>
                  <div className={commissionDisplay.textColor}>
                    <p className="text-lg font-bold">{commissionDisplay.text}</p>
                    <p className="text-sm opacity-75">{commissionDisplay.subtext}</p>
                  </div>
                </div>

                {/* Project Type Card */}
                <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-5 rounded-xl border border-purple-200 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-center mb-3">
                    <Briefcase className="w-6 h-6 text-purple-600 mr-2" />
                    <span className="text-purple-800 text-sm font-semibold">Project Type</span>
                  </div>
                  <div className="text-purple-900">
                    <p className="text-lg font-bold capitalize">
                      {project.project_type?.replace('-', ' ') || "Standard"}
                    </p>
                    <p className="text-sm opacity-75">Contract</p>
                  </div>
                </div>

                {/* Created Date Card */}
                <div className="bg-gradient-to-br from-amber-50 to-amber-100 p-5 rounded-xl border border-amber-200 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-center mb-3">
                    <Clock className="w-6 h-6 text-amber-600 mr-2" />
                    <span className="text-amber-800 text-sm font-semibold">Created On</span>
                  </div>
                  <div className="text-amber-900">
                    <p className="text-lg font-bold">{formatDate(project.created_at)}</p>
                  </div>
                </div>

                {/* Created By Card */}
                <div className="bg-gradient-to-br from-indigo-50 to-indigo-100 p-5 rounded-xl border border-indigo-200 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-center mb-3">
                    <Users className="w-6 h-6 text-indigo-600 mr-2" />
                    <span className="text-indigo-800 text-sm font-semibold">Project Owner</span>
                  </div>
                  <div className="text-indigo-900">
                    <p className="text-lg font-bold">{project.created_by?.name || "Unknown"}</p>
                    <p className="text-sm opacity-75">Client</p>
                  </div>
                </div>

                {/* Region Card */}
                {project.region && (
                  <div className="bg-gradient-to-br from-teal-50 to-teal-100 p-5 rounded-xl border border-teal-200 shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex items-center mb-3">
                      <MapPin className="w-6 h-6 text-teal-600 mr-2" />
                      <span className="text-teal-800 text-sm font-semibold">Region</span>
                    </div>
                    <div className="text-teal-900">
                      <p className="text-lg font-bold">{project.region}</p>
                      <p className="text-sm opacity-75">Location</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Project Description Section */}
              <div className="mt-12 rounded-xl p-6 bg-gradient-to-r from-slate-50 to-gray-50 border border-gray-200">
                <div className="flex items-center mb-6">
                  <div className="bg-indigo-100 p-2 rounded-lg mr-4">
                    <FileText className="w-6 h-6 text-indigo-600" />
                  </div>
                  <h2 className="text-2xl font-bold text-gray-800">
                    Project Description
                  </h2>
                </div>

                <div className="text-gray-700 bg-white p-6 rounded-lg border border-gray-100 shadow-sm">
                  {project.description ? (
                    <div
                      className="prose prose-gray max-w-none"
                      dangerouslySetInnerHTML={{ __html: project.description }}
                    />
                  ) : (
                    <p className="text-gray-500 italic text-center py-8">
                      No description provided.
                    </p>
                  )}
                </div>

                {/* Technology Stack Section */}
                <div className="mt-8">
                  <div className="flex items-center mb-4">
                    <div className="bg-indigo-100 p-2 rounded-lg mr-4">
                      <Layers className="w-6 h-6 text-indigo-600" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-800">
                      Technology Stack
                    </h3>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    {project.techStack?.length > 0 ? (
                      project.techStack.map((tech, i) => (
                        <span
                          key={i}
                          className="px-4 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-full text-sm font-medium shadow-md hover:shadow-lg transform hover:scale-105 transition-all duration-200"
                        >
                          {tech}
                        </span>
                      ))
                    ) : (
                      <span className="text-gray-500 italic bg-gray-100 px-4 py-2 rounded-lg">
                        No technologies listed.
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Tabs */}
            {Number(roleId) !== 2 ? (
            <div className="flex overflow-x-auto border-b border-gray-200 bg-white rounded-t-xl px-6 pt-2 shadow-sm">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-5 py-3 -mb-px font-semibold text-base flex items-center whitespace-nowrap transition-all duration-200 ${
                    activeTab === tab.id
                      ? "text-indigo-600 border-b-3 border-indigo-600 bg-indigo-50"
                      : "text-gray-600 hover:text-gray-800 hover:border-gray-300 border-b-2 border-transparent hover:bg-gray-50"
                  }`}
                >
                  <tab.icon className="w-5 h-5 mr-2" />
                  {tab.label}
                </button>
              ))}
             </div>
            ) : null}
          
            {/* Tab Content */}
            {Number(roleId) !== 2 ? (
              <div className="bg-white rounded-b-2xl shadow-xl p-6 lg:p-8 mb-8 border border-t-0 border-gray-100">
                {activeTab === "requirements" && (
                  <ProjectRequirements requirements={project.requirements} />
                )}

                {activeTab === "team" && <ProjectTeamSection />}

                {activeTab === "proposals" && (
                  <ProjectProposals
                    proposals={project.proposals}
                    roleId={roleId}
                    onProposalUpdated={loadProject}
                    projectId={project.id}
                  />
                )}

                {activeTab === "settings" && (
                  <ProjectSettings
                    project={project}
                    setProject={setProject}
                    onDeleteProject={handleDeleteProject}
                  />
                )}
              </div>
            ) : null}
          </div>
        </main>
      </div>

      {/* Proposal Form Modal */}
      {showProposalModal && canSubmitProposal() && (
        <ProposalForm
          proposalData={proposalData}
          project={project}
          showProposalModal={showProposalModal}
          setShowProposalModal={setShowProposalModal}
        />
      )}
    </div>
  );
};

export default ProjectDetailsPage;