

"use client"; 

import React from "react";
import Header from "@/components/header/Header"; 
import Sidebar from "@/components/sidebar/Sidebar"; 

const DashboardLayout = ({ children, roleId, loading }) => {
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-100 text-gray-900">
        <p>Loading application dashboard...</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gray-100 text-gray-900">
      {/* This is your sidebar */}
      <aside className="bg-gray-800 text-white w-64 p-6 shadow-md hidden lg:block">
        <Sidebar />
      </aside>

      {/* This is your main content area */}
      <main className="flex-1 overflow-y-auto">
        {/* This is your header */}
        <Header />
        {/* The `children` prop will be the actual content of the page */}
        {children}
      </main>
    </div>
  );
};

export default DashboardLayout;