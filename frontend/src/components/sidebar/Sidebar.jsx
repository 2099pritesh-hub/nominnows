"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/router";
import {
  LayoutDashboard, Briefcase, Users, Settings, ClipboardList, ChevronDown,
  Search, LogOut, MessageSquare, BarChart2, ShieldCheck, Calendar, HelpCircle,
  Mail, ListTodo, UserPlus, Globe, CreditCard, FileText, PlusCircle, Bell,
  Upload, Wallet, LockIcon, User, AlignJustify, X, Link, FolderKanban
} from "lucide-react";

import { fetchSidebar, fetchUserProfile } from "@/utils/api";
import SubscriptionBadge from "../badge/SubscriptionBadge";

const LucideIcons = {
  LayoutDashboard, Briefcase, Users, Settings, ClipboardList, ChevronDown,
  Search, LogOut, MessageSquare, BarChart2, ShieldCheck, Calendar, HelpCircle,
  Mail, ListTodo, UserPlus, Globe, CreditCard, FileText, PlusCircle, Bell,
  Upload, Wallet, LockIcon, User, AlignJustify, X, Link, FolderKanban
};

const Sidebar = () => {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(true);
  const [openSubmenu, setOpenSubmenu] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [sidebarData, setSidebarData] = useState([]);
  const [planType, setPlanType] = useState(null)

  useEffect(() => {
    const fetchData = async () => {
      const token = localStorage.getItem("token");
      if (token) {
        try {
          const response = await fetchSidebar(token);
          const user = await fetchUserProfile(token);
                if(user.agency_type){
                  setPlanType(user.agency_type)
                }

          if (response.status === 200 && response.data) {
            setSidebarData(response.data);
          }
        } catch (error) {
          console.error("Sidebar fetch error:", error);
        }
      }
    };
    fetchData();
  }, []);

  const filteredSidebarLinks = sidebarData.filter((link) =>
    link.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (link.has_submenu && link.submenu_items && Array.isArray(link.submenu_items) && 
     link.submenu_items.some((sub) =>
      sub.name.toLowerCase().includes(searchQuery.toLowerCase())
    ))
  );

  const toggleSubmenu = (index) => {
    setOpenSubmenu(openSubmenu === index ? null : index);
  };

  const handleNavigate = (path) => {
    router.push(path);
    if (window.innerWidth < 768) setIsOpen(false);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role_id");
    router.push("/login");
  };

  return (
    <>
      {/* ✅ Hamburger toggle button (mobile only) */}
      <div className="md:hidden fixed top-4 left-4">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="text-white bg-indigo-700 p-2 rounded-md shadow-md hover:bg-indigo-600 transition"
        >
          {isOpen ? <X size={20} /> : <AlignJustify size={20} />}
        </button>
      </div>

      <div className="flex">
        {/* Sidebar panel */}
        <div className={`
          text-gray-200 bg-gray-900 w-64 p-4 flex flex-col h-screen
          fixed inset-y-0 left-0 z-40
          transform transition-transform duration-300 ease-in-out
          ${isOpen ? "translate-x-0" : "-translate-x-full"}
          md:translate-x-0 md:shadow-xl md:border-r md:border-gray-800
        `}>
          {/* Sidebar Header */}
          <div className="flex items-center space-x-3 mb-6 mt-4 pb-4 border-b border-gray-700">
  <h1 className="flex items-center text-2xl font-extrabold text-indigo-400 text-nowrap">
    NoMinnows
    {planType !== null && (
      <span className="ml-2">
        <SubscriptionBadge planType={planType} />
      </span>
    )}
  </h1>
</div>


          {/* Search */}
          <div className="relative mb-4">
            <input
              type="text"
              placeholder="Search menu..."
              className="w-full pl-10 pr-4 py-2 rounded-lg bg-gray-800 text-white placeholder-gray-400
                         border border-gray-700 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
          </div>

          {/* Menu Items */}
          <ul className="flex-1 overflow-y-auto space-y-1 pr-1 custom-scrollbar">
            {filteredSidebarLinks.map((link, idx) => {
              const IconComponent = LucideIcons[link.icon] || Link;
              const isActive = router.pathname === link.path ||
                (link.has_submenu && link.submenu_items && Array.isArray(link.submenu_items) &&
                 link.submenu_items.some((sub) => router.pathname === sub.path));

              return (
                <li key={link.id || idx}>
                  <div
                    onClick={() =>
                      link.has_submenu ? toggleSubmenu(idx) : handleNavigate(link.path)
                    }
                    className={`
                      flex items-center justify-between p-3 rounded-lg cursor-pointer transition
                      ${isActive ? "bg-indigo-700 text-white font-semibold shadow-md" : "text-gray-300 hover:bg-gray-700 hover:text-white"}
                    `}
                  >
                    <div className="flex items-center space-x-3">
                      {IconComponent && <IconComponent className="w-5 h-5" />}
                      <span>{link.name}</span>
                    </div>
                    {link.has_submenu && (
                      <ChevronDown className={`transition w-5 h-5 ${openSubmenu === idx ? "rotate-180" : ""}`} />
                    )}
                  </div>

                  {link.has_submenu && openSubmenu === idx && link.submenu_items && Array.isArray(link.submenu_items) && (
                    <ul className="ml-7 mt-2 space-y-1 border-l-2 border-indigo-600 pl-4 bg-gray-800 rounded-lg py-2">
                      {link.submenu_items.map((sub, subIdx) => {
                        const SubIcon = LucideIcons[sub.icon] || Link;
                        const isSubActive = router.pathname === sub.path;

                        return (
                          <li key={sub.id || subIdx}>
                            <a
                              onClick={() => handleNavigate(sub.path)}
                              className={`
                                flex items-center px-3 py-2 rounded-md text-sm transition space-x-2 cursor-pointer
                                ${isSubActive ? "bg-indigo-600 text-white font-medium" : "text-gray-400 hover:bg-gray-700 hover:text-white"}
                              `}
                            >
                              {SubIcon && <SubIcon className="w-4 h-4" />}
                              <span>{sub.name}</span>
                              {sub.badge && (
                                <span className="ml-auto text-xs px-2 py-0.5 rounded-full bg-yellow-500 text-gray-900 font-semibold">
                                  {sub.badge}
                                </span>
                              )}
                            </a>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>

          {/* Logout */}
          <div className="pt-4 border-t border-gray-700 mt-auto">
            <button
              onClick={handleLogout}
              className="w-full flex items-center p-3 rounded-lg hover:bg-red-700 transition text-gray-200 font-medium"
            >
              <LogOut className="w-5 h-5 mr-3" />
              Logout
            </button>
          </div>
        </div>

        {/* Overlay (mobile only) */}
        {isOpen && (
          <div
            className="fixed inset-0 bg-black bg-opacity-60 z-30 md:hidden"
            onClick={() => setIsOpen(false)}
          />
        )}
      </div>
    </>
  );
};

export default Sidebar;