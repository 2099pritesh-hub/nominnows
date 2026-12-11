
"use client";
import React, { useState, useRef, useEffect } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import Swal from "sweetalert2";
import Sidebar from "@/components/sidebar/Sidebar";




const KanbanSidebar = ({ sidebarOpen, setSidebarOpen }) => {
    return (
      <>
        {/* Mobile Sidebar Toggle */}
        <div className="lg:hidden fixed top-4 left-4 z-50">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="text-white bg-gray-800 p-2 rounded"
          >
            ☰
          </button>
        </div>
  
        {/* Desktop Sidebar */}
        <aside className="bg-gray-800 text-white w-64 p-6 shadow-lg hidden lg:block">
          <Sidebar />
        </aside>
      </>
    );
  };


export default KanbanSidebar;

