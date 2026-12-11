"use client";

import React, { useState, useEffect } from "react";
import { StatCard, ActionButton, ProjectCard } from "./DashboardWidgets";
import { 
  FolderGit, 
  Handshake, 
  Wallet, 
  PlusCircle, 
  ListTodo, 
  MessageSquare, 
  Upload,
  TrendingUp,
  CheckCircle
} from "lucide-react"; 
import Link from "next/link";
import { fetchCompanyStatsCardsDetails } from "@/utils/api";

const DashboardCompany = ({ projects, roleId, formatCurrency }) => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;

  const loadStatsData = async () => {
    try {
      setLoading(true);
      const statsData = await fetchCompanyStatsCardsDetails(token);
      setStats(statsData);
    } catch (e) {
      console.error("Error loading stats:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStatsData();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Stats Cards Section */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 p-6">
        <StatCard 
          title="Active Projects" 
          value={loading ? "..." : stats?.project_count ?? 0} 
          Icon={FolderGit} 
          color="text-indigo-600"
          bgColor="bg-indigo-50"
        />
        <StatCard 
          title="Proposals Received" 
          value={loading ? "..." : stats?.proposal_count ?? 0} 
          Icon={Handshake} 
          color="text-emerald-600"
          bgColor="bg-emerald-50"
        />
        <StatCard 
          title="Total Expenditure" 
          value={loading ? "..." : formatCurrency(stats?.total_amount_paid ?? 0)} 
          Icon={Wallet} 
          color="text-orange-600"
          bgColor="bg-orange-50"
        />
        <StatCard 
          title="Fulfilled Projects" 
          value={loading ? "..." : stats?.completed_project ?? 0} 
          Icon={CheckCircle} 
          color="text-green-600"
          bgColor="bg-green-50"
        />
      </section>

      {/* Quick Actions Section */}
      <section className="px-6 mb-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-gray-900">Quick Actions</h3>
            <TrendingUp className="w-5 h-5 text-gray-400" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <ActionButton 
              label="Post New Project" 
              icon={PlusCircle} 
              href="/projects/new"
              variant="primary"
            />
            <ActionButton 
              label="All Projects" 
              icon={ListTodo} 
              href="/projects"
              variant="secondary"
            />
            <ActionButton 
              label="Messages" 
              icon={MessageSquare} 
              href="/messages"
              variant="secondary"
            />
            <ActionButton
              label="View Proposals"
              icon={Upload}
              href="/proposals"
              variant="secondary"
            />
          </div>
        </div>
      </section>

      {/* Recent Projects Section */}
      <section className="px-6 pb-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-xl font-bold text-gray-900">Your Recent Projects</h3>
              <p className="text-sm text-gray-600 mt-1">Manage and track your posted projects</p>
            </div>
            {projects.length > 0 && (
              <Link 
                href="/projects" 
                className="px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
              >
                View All
              </Link>
            )}
          </div>

          {projects.length === 0 ? (
            <div className="text-center py-16 bg-gray-50 rounded-xl border-2 border-dashed border-gray-200">
              <div className="flex flex-col items-center">
                <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mb-4">
                  <FolderGit className="w-8 h-8 text-indigo-600" />
                </div>
                <h4 className="text-lg font-semibold text-gray-900 mb-2">No Projects Yet</h4>
                <p className="text-gray-500 mb-6">You haven't posted any projects yet. Start by creating your first project.</p>
                <Link 
                  href="/projects/new" 
                  className="inline-flex items-center px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg shadow-md transition-colors"
                >
                  <PlusCircle className="w-5 h-5 mr-2" />
                  Create Your First Project
                </Link>
              </div>
            </div>
          ) : (
            <>
              <div className="space-y-6">
                {projects.slice(0, 6).map((project) => (
                  <div
                    key={project.id}
                    className=" border border-gray-200 rounded-xl "
                  >
                    <ProjectCard project={project} roleId={roleId} />
                  </div>
                ))}
              </div>

              {projects.length > 6 && (
                <div className="text-center mt-8 pt-6 border-t border-gray-200">
                  <Link 
                    href="/projects" 
                    className="inline-flex items-center text-indigo-600 hover:text-indigo-700 font-semibold text-sm group"
                  >
                    View all {projects.length} projects 
                    <svg 
                      className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" 
                      fill="none" 
                      viewBox="0 0 24 24" 
                      stroke="currentColor"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </Link>
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </div>
  );
};

export default DashboardCompany;