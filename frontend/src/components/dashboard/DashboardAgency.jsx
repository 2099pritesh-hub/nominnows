"use client";
import React, { useState, useEffect, useCallback, Fragment } from "react";
import { ProjectCard } from "./DashboardWidgets";

import {
  FolderGit,
  Handshake,
  Wallet,
  Star,
  Search,
  ListTodo,
  MessageSquare,
  Upload,
  Lightbulb,
  Briefcase,
  CheckCircle,
  TrendingUp,
  Award,
  Target,
  Activity,
  Clock,
  DollarSign,
  PlusCircle,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  fetchAgencyProposals,
  fetchAgencyDashboard,
  fetchProjectsFiltered,
  fetchAgencyStatsCardsDetails,
} from "@/utils/api";
import { StatCard, ActionButton, AiButton } from "./DashboardWidgets";
const DashboardAgency = ({ initialProjects, roleId, formatCurrency }) => {
  const [proposals, setProposals] = useState([]);
  const router = useRouter();
  const [dashboardData, setDashboardData] = useState(null);
  const [projects, setProjects] = useState(initialProjects || []);
  const [stats, setStats] = useState(null);

  const [filters, setFilters] = useState({
    searchTerm: "",
    techStack: [],
    budgetMin: "",
    budgetMax: "",
    timeline: "",
    region: [],
    status: [],
  });

  const loadData = useCallback(async (token, currentFilters) => {
    try {
      const proposalData = await fetchAgencyProposals(token);
      const statsData = await fetchAgencyStatsCardsDetails(token);
      setStats(statsData)
      const agencyData = await fetchAgencyDashboard(token);
      const filteredProjectsData = await fetchProjectsFiltered(
        token,
        currentFilters
      );

      setDashboardData(agencyData);
      setProjects(filteredProjectsData.projects || []);

      if (Array.isArray(proposalData)) {
        const withMessages = proposalData.map((p) => ({
          ...p,
          message: `You submitted a proposal for the "${p.project_name}" project`,
        }));
        setProposals(withMessages);
      }
    } catch (error) {
      console.error("Failed to load dashboard data:", error);
    }
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      console.error("No authentication token found. Redirecting to login.");
      router.push("/auth/login");
      return;
    }
    loadData(token, filters);
  }, [filters, loadData, router]);

  if (!dashboardData) return null;

  const {project_suggestions } = dashboardData;

  const getProposalForProject = (projectId) => {
    return proposals.find((p) => p.project_id === projectId);
  };

  const hasSubmittedProposal = (projectId) => {
    return proposals.some((p) => p.project_id === projectId);
  };

  return (
    <>
      {/* LinkedIn-style Header with Stats */}

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 p-6">
        <StatCard
          title="Active Projects"
          value={stats?.project_count}
          Icon={FolderGit}
          color="text-indigo-600"
        />
        <StatCard
          title="Proposals Sent"
          value={stats?.proposal_count}
          Icon={Handshake}
          color="text-emerald-600"
        />
        <StatCard
          title="Funds Received "
          value={formatCurrency(stats?.total_amount_received)}
          Icon={Wallet}
          color="text-orange-600"
        />
        <StatCard
          title="Projects Delivered"
          value={stats?.completed_projects}
          Icon={FolderGit}
          color="text-emerald-600"
        />
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 px-6 mb-6">
        <div className="bg-white p-6 rounded-xl shadow-md lg:col-span-2">
          <h3 className="text-xl font-semibold mb-4 text-gray-700">
            Quick Actions
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <ActionButton
              label="My Project"
              icon={PlusCircle}
              href="/projects"
            />
            <ActionButton
              label="Browse Projects"
              icon={ListTodo}
              href="/projects"
            />
            <ActionButton
              label="Messages & Hiring Board"
              icon={MessageSquare}
              href="/messages"
            />
            <ActionButton
              label="My Proposals"
              icon={Upload}
              href="/proposals"
              className="justify-start text-gray-700 hover:bg-indigo-50 hover:text-indigo-700 w-full transition-colors duration-200"
            />
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <section className="px-6 pb-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Main Feed */}
          <main className="lg:col-span-3 space-y-6">
            {/* Projects Feed */}
            <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
              <div className="p-4 border-b border-gray-100 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <h3 className="font-semibold text-gray-900 text-lg">
                    🚀 Available Projects
                  </h3>
                  <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-0.5 rounded-full">
                    {projects.length} projects
                  </span>
                </div>
                {/* <Link
                  href="/agency/projects"
                  className="text-sm text-blue-600 hover:text-blue-700 font-medium hover:underline"
                >
                  See all projects →
                </Link> */}
              </div>

              <div className="divide-y divide-gray-100">
                {projects.length === 0 ? (
                  <div className="p-8 text-center">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Briefcase className="w-8 h-8 text-gray-400" />
                    </div>
                    <h4 className="text-lg font-medium text-gray-900 mb-2">
                      No projects yet
                    </h4>
                    <p className="text-gray-500 mb-4">
                      Start browsing available projects to grow your business
                    </p>
                    <Link
                      href="/projects"
                      className="inline-flex items-center px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      <Search className="w-4 h-4 mr-2" />
                      Browse Projects
                    </Link>
                  </div>
                ) : (
                  projects.map((project) => {
                    const proposal = getProposalForProject(project.id);

                    return (
                      <div key={project.id} className="p-6">
                        {/* LinkedIn-style project post */}
                        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-md hover:shadow-xl transition duration-300">
                          <ProjectCard
                            project={project}
                            roleId={roleId}
                            linkedinStyle={true}
                            enhancedStyle
                            hasSubmittedProposal={hasSubmittedProposal(
                              project.id
                            )}
                          />

                          {/* Proposal Status and LinkedIn-style interaction */}
                          <div className="mt-4 pt-4 border-t border-gray-100">
                            {/* Show proposal status if submitted */}
                            {proposal && (
                              <div className="flex items-center space-x-3 mb-4">
                                <span
                                  className={`inline-flex items-center px-3 py-1.5 rounded-full text-sm font-medium border ${
                                    proposal.status === "Accepted"
                                      ? "bg-green-50 text-white-700 border-green-200 bg-green-700"
                                      : proposal.status === "Hired"
                                      ? "bg-green-50 text-white-700 border-green-200 bg-green-700"
                                      : proposal.status === "Shortlisted"
                                      ? "bg-yellow-50 text-yellow-700 border-yellow-200"
                                      : proposal.status === "Rejected"
                                      ? "bg-red-50 text-white-700 border-red-200 bg-red-700"
                                      : "bg-blue-50 text-white-700 border-blue-200 bg-blue-700"
                                  }`}
                                >
                                  <CheckCircle className="w-4 h-4 mr-2" />
                                  Proposal {proposal.status}
                                </span>
                                <span className="text-sm text-gray-500">
                                  Submitted{" "}
                                  {new Date(
                                    proposal.created_at
                                  ).toLocaleDateString()}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </main>

          {/* Sidebar */}
          <aside className="space-y-6">
            {/* Recent Activity */}
            <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
              <div className="p-4 border-b border-gray-100">
                <h3 className="font-semibold text-gray-900">Recent Activity</h3>
              </div>
              <div className="p-4 space-y-4">
                {proposals.length > 0 ? (
                  proposals.map((p) => (
                    <div key={p.id} className="flex items-start space-x-3">
                      <div className="bg-blue-100 p-1.5 rounded-full flex-shrink-0">
                        <Upload className="w-3 h-3 text-blue-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-gray-700 leading-relaxed">
                          {p.message}
                        </p>

                        <p className="text-sm text-gray-700 leading-relaxed">
                          {p.proposal_status}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          {new Date(p.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-6">
                    <Activity className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-500">No recent activity</p>
                  </div>
                )}
              </div>
            </div>

            {/* Suggested Projects */}
            <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
              <div className="p-4 border-b border-gray-100">
                <h3 className="font-semibold text-gray-900">
                  Suggested for You
                </h3>
              </div>
              {project_suggestions && project_suggestions.length > 0 ? (
                project_suggestions
                  .slice(-4)
                  .reverse()
                  .map((project) => (
                    <div
                      key={project.project_id}
                      className="p-4 hover:bg-gray-50 transition-colors"
                    >
                      <Link
                        href={`/projects/${project.project_id}`}
                        className="block group"
                      >
                        <h4 className="font-medium text-gray-900 group-hover:text-blue-600 line-clamp-2 mb-2">
                          {project.project_name}
                        </h4>
                        <div className="space-y-1 text-sm text-gray-600">
                          <p className="flex items-center">
                            <DollarSign className="w-3 h-3 mr-1" />$
                            {project.min_budget} – ${project.max_budget}
                          </p>
                          <p className="flex items-center capitalize">
                            <Clock className="w-3 h-3 mr-1" />
                            {project.status}
                          </p>
                          {project.tech_stack && (
                            <div className="flex flex-wrap gap-1 mt-2">
                              {project.tech_stack
                                .slice(0, 2)
                                .map((tech, idx) => (
                                  <span
                                    key={idx}
                                    className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded text-xs"
                                  >
                                    {tech}
                                  </span>
                                ))}
                              {project.tech_stack.length > 2 && (
                                <span className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-xs">
                                  +{project.tech_stack.length - 2}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </Link>
                    </div>
                  ))
              ) : (
                <div className="p-4 text-center">
                  <Lightbulb className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                  <p className="text-sm text-gray-500">No suggestions yet</p>
                </div>
              )}
            </div>

            {/* Professional Tips */}
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-center space-x-2 mb-3">
                <div className="bg-blue-100 p-1.5 rounded-full">
                  <Lightbulb className="w-4 h-4 text-blue-600" />
                </div>
                <h3 className="font-semibold text-blue-900">Pro Tip</h3>
              </div>
              <p className="text-sm text-blue-800 leading-relaxed">
                Personalize your proposals with specific examples from your
                portfolio to increase your success rate by 40%
              </p>
            </div>
          </aside>
        </div>
      </div>
      </section>
      </>
  );
};

export default DashboardAgency;
