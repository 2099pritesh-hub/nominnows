"use client";

import { useEffect, useState } from "react";
import {
  Loader2,
  User,
  DollarSign,
  Clock,
  Code,
  MessageSquare,
  CalendarDays,
  Briefcase,
  ChevronRight,
  Search,
  Filter,
  ArrowUpDown,
  BadgeCheck,
} from "lucide-react";
import Link from "next/link";

import Header from "@/components/header/Header";
import Sidebar from "@/components/sidebar/Sidebar";
import getStatusIcon from "@/components/badge/getStatusIcon";
import { fetchAgencyProposals, fetchCompanyProposals } from "@/utils/api";

const ProposalDashboard = () => {
  const [proposals, setProposals] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [roleId, setRoleId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("recent");

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem("token");
        const roleFromStorage = localStorage.getItem("role_id");

        if (!token || !roleFromStorage) {
          throw new Error("Authentication error. Please log in again.");
        }

        const parsedRoleId = parseInt(roleFromStorage, 10);
        setRoleId(parsedRoleId);

        let proposalData;

        if (parsedRoleId === 1) {
          proposalData = await fetchCompanyProposals(token);
          console.log('proposalData ==<<<>>', proposalData)
        } else if (parsedRoleId === 2) {
          proposalData = await fetchAgencyProposals(token);
        } else {
          throw new Error("Invalid role. Access denied.");
        }

        if (Array.isArray(proposalData)) {
          const statusOrder = {
            Hired: 1,
            Shortlisted: 2,
            Negotiation: 3,
            Pending: 4,
            Rejected: 5,
          };

          const sortedProposals = proposalData.sort((a, b) => {
            const statusA = statusOrder[a.status] || 99;
            const statusB = statusOrder[b.status] || 99;
            if (statusA !== statusB) return statusA - statusB;
            return new Date(b.created_at) - new Date(a.created_at);
          });

          setProposals(sortedProposals);
        } else if (typeof proposalData === "object" && proposalData.detail) {
          setProposals([]); 
        } else {
          throw new Error("Unexpected response format.");
        }
      } catch (err) {
        console.error("Error loading proposals:", err);
        setError(err.message || "Failed to fetch proposals.");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const filteredProposals = proposals.filter(proposal => {
    const matchesSearch = proposal.project_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         proposal.company_name.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  const sortedProposals = [...filteredProposals].sort((a, b) => {
    if (sortBy === "recent") {
      return new Date(b.created_at) - new Date(a.created_at);
    } else if (sortBy === "budget") {
      return parseInt(b.max_budget) - parseInt(a.max_budget);
    } else if (sortBy === "status") {
      const statusOrder = {
        Hired: 1,
        Shortlisted: 2,
        Negotiation: 3,
        Pending: 4,
        Rejected: 5,
      };
      return (statusOrder[a.status] || 99) - (statusOrder[b.status] || 99);
    }
    return 0;
  });

  const headerTitle = roleId === 1 ? "Received Proposals" : roleId === 2 ? "Your Proposals" : "Proposals";

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <Loader2 className="h-10 w-10 animate-spin text-blue-500" />
        <p className="ml-3 text-lg font-medium text-gray-700">
          Loading your proposals...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50 text-red-600 p-4 text-center">
        <div>
          <p className="text-xl font-semibold">Error: {error}</p>
          <p className="text-gray-600 mt-2">
            Please ensure you are logged in and try refreshing the page.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gray-50 font-sans antialiased">
      <aside className="hidden md:block bg-white border-r border-gray-200 w-64 p-6">
        <Sidebar />
      </aside>

      <div className="flex-1 flex flex-col">
        <header className="bg-white shadow-sm border-b border-gray-200">
          <Header title={headerTitle} />
        </header>

        <main className="flex-1 p-6 md:p-8">
          {/* LinkedIn-style search and filter bar */}
          <div className="mb-6 bg-white rounded-lg border border-gray-200 p-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search proposals..."
                  className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-700"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-2 bg-gray-100 rounded-md px-3 py-2">
                  <Filter className="h-4 w-4 text-gray-600" />
                  <select
                    className="bg-transparent text-sm focus:outline-none text-gray-700"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                  >
                    <option value="recent">Most Recent</option>
                    <option value="budget">Highest Budget</option>
                    <option value="status">Status</option>
                  </select>
                  <ArrowUpDown className="h-4 w-4 text-gray-600" />
                </div>
              </div>
            </div>
          </div>

          {sortedProposals.length === 0 ? (
            <div className="text-center p-10 bg-white rounded-xl shadow border border-gray-200">
              <Briefcase className="h-12 w-12 mx-auto text-gray-400 mb-4" />
              <p className="text-2xl font-semibold text-gray-700">
                No Proposals Found
              </p>
              <p className="text-gray-500 mt-2">
                {searchTerm 
                  ? "No proposals match your search criteria."
                  : "You don't have any proposals yet."}
              </p>
              <Link
                href="/projects"
                className="mt-4 inline-flex items-center text-blue-600 hover:text-blue-800 font-medium"
              >
                Browse Projects <ChevronRight className="ml-1 h-4 w-4" />
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {sortedProposals.map((prop) => (
                <div
                  key={prop.proposal_id}
                  className="bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow duration-300"
                >
                  <div className="p-6">
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="flex items-center gap-2">
                          <h2 className="text-lg font-semibold text-gray-900">
                            <Link 
                              href={`/projects/${prop.project_id}`} 
                              className="hover:underline hover:text-blue-600"
                            >
                              {prop.project_name}
                            </Link>
                          </h2>
                          {prop.status === "Hired" && (
                            <BadgeCheck className="h-5 w-5 text-blue-500" />
                          )}
                        </div>
                        <p className="text-sm text-gray-600 mt-1">
                          {prop.company_name}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        {getStatusIcon(prop.proposal_status)}
                      </div>
                    </div>

                    <div className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                      <div className="flex items-start gap-2">
                        <div className="bg-blue-50 p-2 rounded-full">
                          <DollarSign className="h-4 w-4 text-blue-600" />
                        </div>
                        <div>
                          <p className="text-xs text-gray-700">Budget Range</p>
                          <p className="font-medium text-gray-700">
                            ${parseInt(prop.min_budget).toLocaleString()} - ${parseInt(prop.max_budget).toLocaleString()}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start gap-2">
                        <div className="bg-green-50 p-2 rounded-full">
                          <CalendarDays className="h-4 w-4 text-green-600" />
                        </div>
                        <div>
                          <p className="text-xs text-gray-700">Timeline</p>
                          <p className="font-medium text-gray-700">{prop.timeline} Weeks</p>
                        </div>
                      </div>

                      <div className="flex items-start gap-2">
                        <div className="bg-purple-50 p-2 rounded-full">
                          <Code className="h-4 w-4 text-purple-600" />
                        </div>
                        <div>
                          <p className="text-xs text-gray-700">Tech Stack</p>
                          <p className="font-medium line-clamp-1 text-gray-700">
                            {Array.isArray(prop.tech_stack)
                              ? prop.tech_stack.join(", ")
                              : prop.tech_stack}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start gap-2">
                        <div className="bg-orange-50 p-2 rounded-full">
                          <Clock className="h-4 w-4 text-orange-600" />
                        </div>
                        <div>
                          <p className="text-xs text-gray-700">Submitted</p>
                          <p className="font-medium text-gray-700">
                            {new Date(prop.created_at).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })}
                          </p>
                        </div>
                      </div>
                    </div>

                    {prop.message && (
                      <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                        <p className="text-sm text-gray-700">
                          <span className="font-medium">Your Message:</span> {prop.message}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="border-t border-gray-200 px-6 py-3 bg-gray-50 rounded-b-lg">
                    <div className="flex justify-between items-center">
                      <Link 
                        href={`/proposals/${prop.proposal_id}`}
                        className="text-blue-600 hover:text-blue-800 font-medium text-sm flex items-center"
                      >
                        View Details <ChevronRight className="ml-1 h-4 w-4" />
                      </Link>

                      {prop.status === "Shortlisted" && (
                        <button className="text-green-600 hover:text-green-800 font-medium text-sm">
                          Initiate Communication
                        </button>
                      )}

                      {prop.status === "Negotiation" && (
                        <button className="text-purple-600 hover:text-purple-800 font-medium text-sm">
                          Review Negotiation
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default ProposalDashboard;