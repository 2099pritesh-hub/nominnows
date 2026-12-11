"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  fetchProjectsFiltered,
  fetchAgencyProposals,
  handleClearFilters,
} from "@/utils/api";
import TechStackFilter from "@/components/projects/TechStackFilter";
import RegionFilter from "@/components/projects/RegionFilter";
import {
  Search,
  PlusCircle,
  CheckCircle,
  Upload,
  Edit,
  Delete,
  TrashIcon,
  ThumbsUp,
  MessageSquare,
  Share2,
  Bookmark,
  Target,
  Filter,
  Code,
  Calendar,
  MapPin,
  DollarSign,
  X,
  ChevronDown,
  Users,
  Clock,
  Heart
} from "lucide-react";

import {
  ActionButton,
  ProjectCard,
} from "@/components/dashboard/DashboardWidgets";
import Header from "@/components/header/Header";
import Sidebar from "@/components/sidebar/Sidebar";
import WeekSelect from "@/components/calenders/generateWeekOptions";
import ProposalForm from "@/components/proposals/ProposalForm";

const ProjectDashboard = () => {
  const [projects, setProjects] = useState([]);
  const [proposals, setProposals] = useState([]);
  const [roleId, setRoleId] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(true);

  const [filters, setFilters] = useState({
    searchTerm: "",
    techStack: [],
    budgetMin: "",
    budgetMax: "",
    timeline: "",
    region: [],
  });

  const router = useRouter();

  const loadData = useCallback(async (token, currentFilters) => {
    try {
      const filteredProjectsData = await fetchProjectsFiltered(
        token,
        currentFilters
      );

      const proposalData = await fetchAgencyProposals(token);

      setProjects(filteredProjectsData.projects || []);
      setProposals(proposalData || []);
    } catch (error) {
      console.error("Error fetching projects:", error);
    }
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const storedRoleId = localStorage.getItem("role_id");
    setRoleId(storedRoleId ? parseInt(storedRoleId, 10) : null);

    if (!token) return router.push("/auth/login");
    loadData(token, filters);
  }, [filters, loadData, router]);

  const getProposalForProject = (projectId) => {
    return Array.isArray(proposals)
      ? proposals.find((p) => p.project_id === projectId)
      : null;
  };

  const handleFilterChange = (newFilters) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
  };

  const activeFiltersCount = Object.values(filters).filter(value => 
    Array.isArray(value) ? value.length > 0 : value !== ""
  ).length;

  return (
    <div className="h-screen flex overflow-hidden bg-gray-50">
      {/* Mobile menu button */}
      <div className="lg:hidden fixed top-4 left-4 z-50">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="text-white bg-gray-800 p-2 rounded-lg shadow-lg"
        >
          ☰
        </button>
      </div>

      {/* Sidebar */}
      <aside
        className={`bg-gray-900 text-white w-64 fixed z-40 inset-y-0 left-0 transform lg:translate-x-0 transition-transform duration-200 ease-in-out ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        } lg:relative lg:flex lg:flex-shrink-0`}
      >
        <Sidebar />
      </aside>

      {/* Backdrop */}
      {sidebarOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black/30 z-30"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Fixed Header */}
      <header className="fixed top-0 left-0 lg:left-64 right-0 z-20 bg-white shadow-sm border-b h-16">
        <Header title="Dashboard" />
      </header>

      <main className="flex-1 overflow-y-auto pt-16">
        <div className="p-6 max-w-7xl mx-auto">
          
          {/* Enhanced Filters Section */}
          <div className="mb-8 bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            {/* Filter Header */}
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-5 border-b border-gray-100">
              <button
                onClick={() => setFiltersOpen(!filtersOpen)}
                className="flex items-center justify-between w-full group"
              >
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-blue-100 rounded-lg group-hover:bg-blue-200 transition-colors">
                    <Filter className="w-5 h-5 text-blue-600" />
                  </div>
                  <div className="text-left">
                    <h2 className="text-xl font-semibold text-gray-800">Project Filters</h2>
                    <p className="text-sm text-gray-600">Refine your search criteria</p>
                  </div>
                  {activeFiltersCount > 0 && (
                    <div className="bg-blue-500 text-white text-xs font-semibold px-2.5 py-1 rounded-full">
                      {activeFiltersCount} active
                    </div>
                  )}
                </div>
                <ChevronDown className={`w-5 h-5 text-gray-500 transition-transform duration-200 ${filtersOpen ? 'rotate-180' : ''}`} />
              </button>
            </div>

            {/* Filter Content */}
            {filtersOpen && (
              <div className="p-6 bg-gray-50/50">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  
                  {/* Search Input */}
                  <div className="xl:col-span-2">
                    <label className="flex items-center text-sm font-semibold text-gray-700 mb-3">
                      <Search className="w-4 h-4 mr-2 text-blue-500" />
                      Search Projects
                    </label>
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-700" />
                      <input
                        type="text"
                        placeholder="Search by title, description, or keywords..."
                        value={filters.searchTerm}
                        onChange={(e) => handleFilterChange({ searchTerm: e.target.value })}
                        className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-all bg-white text-gray-700"
                      />
                    </div>
                  </div>

                  {/* Tech Stack Filter */}
                  <div>
                    <label className="flex items-center text-sm font-semibold text-gray-700 mb-3">
                      <Code className="w-4 h-4 mr-2 text-green-500" />
                      Technology Stack
                    </label>
                    <TechStackFilter
                      selected={filters.techStack}
                      onChange={handleFilterChange}
                    />
                  </div>

                  {/* Timeline Filter */}
                  <div>
                    <label className="flex items-center text-sm font-semibold text-gray-700 mb-3">
                      <Calendar className="w-4 h-4 mr-2 text-purple-500" />
                      Project Timeline
                    </label>
                    <WeekSelect
                      selectedWeek={filters.timeline ? parseInt(filters.timeline) : ""}
                      onChange={(value) => handleFilterChange({ timeline: String(value) })}
                    />
                  </div>

                  {/* Region Filter */}
                  <div>
                    <label className="flex items-center text-sm font-semibold text-gray-700 mb-3">
                      <MapPin className="w-4 h-4 mr-2 text-red-500" />
                      Region
                    </label>
                    <RegionFilter
                      selected={filters.region}
                      onChange={handleFilterChange}
                    />
                  </div>

                  {/* Budget Range */}
                  <div className="md:col-span-2">
                    <label className="flex items-center text-sm font-semibold text-gray-700 mb-3">
                      <DollarSign className="w-4 h-4 mr-2 text-yellow-500" />
                      Budget Range (USD)
                    </label>
                    <div className="flex gap-3">
                      <div className="relative flex-1">
                        <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                          type="number"
                          placeholder="Min Budget"
                          value={filters.budgetMin}
                          onChange={(e) => handleFilterChange({ budgetMin: e.target.value })}
                          className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-all bg-white text-gray-700"
                        />
                      </div>
                      <div className="relative flex-1">
                        <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                          type="number"
                          placeholder="Max Budget"
                          value={filters.budgetMax}
                          onChange={(e) => handleFilterChange({ budgetMax: e.target.value })}
                          className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-all bg-white text-gray-700"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Clear Filters Button */}
                  <div className="flex items-end">
                    <button
                      onClick={() => handleClearFilters(setFilters)}
                      className="w-full flex items-center justify-center px-4 py-3 bg-red-500 hover:bg-red-600 text-white font-semibold rounded-lg shadow-md hover:shadow-lg transition-all duration-200 transform hover:scale-105"
                    >
                      <X className="w-4 h-4 mr-2" />
                      Clear All
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Projects Section */}
          <section>
            {/* Section Header */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-3">
                <div className="p-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-xl shadow-lg">
                  <Target className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-gray-800">Available Projects</h3>
                  <p className="text-sm text-gray-600">Discover opportunities that match your skills</p>
                </div>
                {projects.length > 0 && (
                  <div className="bg-emerald-100 text-emerald-700 text-sm font-semibold px-3 py-1.5 rounded-full border border-emerald-200">
                    {projects.length} {projects.length === 1 ? 'project' : 'projects'} found
                  </div>
                )}
              </div>
            </div>

            {/* Projects List */}
            {projects.length === 0 ? (
              <div className="text-center py-16 bg-white border-2 border-dashed border-gray-200 rounded-xl">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Search className="w-8 h-8 text-gray-400" />
                </div>
                <h4 className="text-xl font-semibold text-gray-800 mb-2">No projects found</h4>
                <p className="text-gray-600 mb-6">
                  No projects match your current filters. Try adjusting your search criteria.
                </p>
                <Link
                  href="/projects"
                  className="inline-flex items-center px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow-md hover:shadow-lg transition-all duration-200"
                >
                  <PlusCircle className="mr-2 h-5 w-5" />
                  Browse All Projects
                </Link>
              </div>
            ) : (
              <div className="space-y-6">
                {projects.map((project) => {
                  const proposal = getProposalForProject(project?.id);
                  const applicationsLeft = 5 - (project.applied_agency_ids?.length || 0);

                  return (
                    <div
                      key={project.id}
                      className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm hover:shadow-lg transition-all duration-300 group"
                    >
                      <ProjectCard
                        project={project}
                        roleId={roleId}
                        linkedinStyle={true}
                        enhancedStyle
                      />

                     

                      {roleId === 2 && (
                        <div className="mt-4 pt-4 border-t border-gray-100">
                          {/* Proposal Status */}
                          {proposal && (
                            <div className="mb-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center">
                                  <div className={`p-1.5 rounded-full mr-3 ${
                                    proposal.status === "Accepted" || proposal.status === "Hired"
                                      ? "bg-green-100"
                                      : proposal.status === "Shortlisted"
                                      ? "bg-yellow-100"
                                      : proposal.status === "Rejected"
                                      ? "bg-red-100"
                                      : "bg-blue-100"
                                  }`}>
                                    <CheckCircle className={`w-4 h-4 ${
                                      proposal.status === "Accepted" || proposal.status === "Hired"
                                        ? "text-green-600"
                                        : proposal.status === "Shortlisted"
                                        ? "text-yellow-600"
                                        : proposal.status === "Rejected"
                                        ? "text-red-600"
                                        : "text-blue-600"
                                    }`} />
                                  </div>
                                  <div>
                                    <p className="font-semibold text-gray-800">
                                      Proposal {proposal.status}
                                    </p>
                                    <p className="text-sm text-gray-500">
                                      Submitted {new Date(proposal.created_at).toLocaleDateString()}
                                    </p>
                                  </div>
                                </div>
                                <div className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                  proposal.status === "Accepted" || proposal.status === "Hired"
                                    ? "bg-green-500 text-white"
                                    : proposal.status === "Shortlisted"
                                    ? "bg-yellow-500 text-white"
                                    : proposal.status === "Rejected"
                                    ? "bg-red-500 text-white"
                                    : "bg-blue-500 text-white"
                                }`}>
                                  {proposal.status}
                                </div>
                              </div>
                            </div>
                          )}

                       
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
};

export default ProjectDashboard;