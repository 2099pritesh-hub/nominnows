"use client";

import React, { useState, useEffect } from "react";
import Header from "@/components/header/Header";
import Sidebar from "@/components/sidebar/Sidebar";
import { useRouter } from "next/navigation";

import { fetchUserProfile, fetchProjects } from "../../utils/api.js";
import DashboardAdmin from "@/components/dashboard/DashboardAdmin.jsx";
import DashboardCompany from "@/components/dashboard/DashboardCompany.jsx";
import DashboardAgency from "@/components/dashboard/DashboardAgency.jsx";

const DashboardPage = () => {
  const router = useRouter();

  const [roleId, setRoleId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [projects, setProjects] = useState([]);
 
  const [error, setError] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const formatCurrency = (amount) => {
    if (!amount) return "$0";
    return `$${parseInt(amount).toLocaleString("en-US")}`;
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/auth/login");
          return;
        }

        const userData = await fetchUserProfile(token);
        if (!userData?.role_id) throw new Error("User role not found.");

        setRoleId(userData.role_id);
        localStorage.setItem("role_id", userData.role_id);

        const projectsData = await fetchProjects(token);
        const projects = projectsData?.projects || [];

        setProjects(projects);
        const activeProjects = projects.filter(
          (p) => p.status?.toLowerCase() === "active"
        ).length;

       
      } catch (err) {
        console.error(err);
        setError(err.message || "Dashboard load failed.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <div className="h-screen flex overflow-hidden bg-gray-100">
      {/* Mobile menu button */}
      <div className="lg:hidden fixed top-4 left-4 z-50">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="text-white bg-gray-800 p-2 rounded"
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

      {/* Fixed Header */}
      <header className="fixed top-0 left-0 lg:left-64 right-0 z-20 bg-white shadow h-16">
        <Header title={<span className="hidden sm:inline">Dashboard</span>} />
      </header>

      {/* Scrollable Main Content */}
      <main className="flex-1 overflow-y-auto pt-20 px-4 sm:px-6 lg:px-8 bg-gray-100">
        {loading ? (
          <div className="text-center text-gray-600 mt-8 text-lg">
            Loading dashboard...
          </div>
        ) : error ? (
          <div className="text-center text-red-600 mt-8 text-lg">
            Error: {error}
          </div>
        ) : (
          <>
            {roleId === 1 && (
              <DashboardCompany
                projects={projects}
                roleId={roleId}
                formatCurrency={formatCurrency}
              />
            )}
            {roleId === 2 && (
              <DashboardAgency
                projects={projects}
                roleId={roleId}
                formatCurrency={formatCurrency}
              />
            )}
            {roleId === 3 && (
              <DashboardAdmin formatCurrency={formatCurrency} />
            )}
            {![1, 2, 3].includes(roleId) && (
              <div className="text-center text-red-600 mt-8 text-lg">
                User role not recognized.
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
};

export default DashboardPage;
