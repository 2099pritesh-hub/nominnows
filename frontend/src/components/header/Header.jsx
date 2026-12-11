"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  LogOut,
  User,
  Settings,
  CreditCard,
  Bell,
} from "lucide-react";

import { fetchUserProfile, fetchNotifications } from "../../utils/api";
import useIsClient from "../../hooks/useIsClient";

const DropdownItem = ({ icon, label, path }) => (
  <Link
    href={path || "#"}
    className="flex items-center justify-between px-3 py-2 rounded-lg text-gray-700 hover:bg-gray-100"
  >
    <span className="flex items-center gap-2">{icon} {label}</span>
  </Link>
);

const Header = ({ title }) => {
  const isClient = useIsClient();

  const [userData, setUserData] = useState(null);
  const [token, setToken] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const dropdownRef = useRef(null);
  const notifRef = useRef(null);

  const loadData = async (authToken) => {
    try {
      const user = await fetchUserProfile(authToken);
      const notificationData = await fetchNotifications(authToken);
      const unread = notificationData.filter((n) => !n.is_read);
      setUserData(user);
      setNotifications(unread);
    } catch (error) {
      console.error("Header Load Error:", error);
    }
  };

  useEffect(() => {
    if (!isClient) return;

    const storedToken = localStorage.getItem("token");
    if (storedToken) {
      setToken(storedToken);
      loadData(storedToken);
    }
  }, [isClient]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    window.location.href = "/login";
  };

  const displayName = userData?.user_name || "User";
  const email = userData?.email || "no-email@example.com";
  const roleName = userData?.role_name || "Role";
  const firstLetter = displayName?.charAt(0)?.toUpperCase();

  return (
    <div className="w-full bg-white shadow px-6 py-4 flex justify-between items-center sticky top-0 z-50">
      <div className="text-xl font-semibold text-gray-800">{title}</div>

      {isClient && (
        <div className="flex items-center gap-6 relative">
          {/* Notifications */}
          <div ref={notifRef} className="relative">
            <div onClick={() => setShowNotifications(!showNotifications)} className="relative">
              <Bell className="w-6 h-6 text-gray-600 hover:text-blue-600" />
              {notifications.length > 0 && (
                <span className="absolute -top-1.5 -right-1.5 px-1.5 py-0.5 text-xs font-bold text-white bg-red-600 rounded-full">
                  {notifications.length > 9 ? "9+" : notifications.length}
                </span>
              )}
            </div>

            {showNotifications && (
              <div className="absolute right-0 mt-2 w-72 bg-white rounded-xl shadow-lg z-50 p-4">
                <h4 className="text-sm font-medium text-gray-700 mb-2">Notifications</h4>
                {notifications.length === 0 ? (
                  <p className="text-sm text-gray-500">No notifications</p>
                ) : (
                  <ul className="divide-y divide-gray-200 max-h-60 overflow-y-auto">
                    {notifications.map((notif) => (
                      <li key={notif.id} className="py-2 text-sm text-gray-600 hover:text-blue-600">
                        <a href={`/notifications/${notif.id}`} className="block w-full truncate">
                          {notif.content}
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
                <div className="text-xs text-blue-600 mt-2 hover:underline">
                  <a href="/notifications">View all</a>
                </div>
              </div>
            )}
          </div>

          {/* User Info */}
          <div onClick={() => setShowDropdown(!showDropdown)} className="flex items-center gap-3 cursor-pointer">
            <div className="text-right hidden sm:block">
              <h4 className="font-semibold text-gray-800">{roleName} || {displayName}</h4>
              <p className="text-sm text-gray-500">{email}</p>
            </div>
            <div className="w-10 h-10 bg-blue-600 text-white rounded-full flex items-center justify-center text-lg">
              {firstLetter}
            </div>
          </div>

          {/* Profile Dropdown */}
          <div ref={dropdownRef}>
            {showDropdown && (
              <div className="absolute right-0 top-16 w-64 bg-white rounded-xl shadow-2xl z-50 p-4">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="w-10 h-10 bg-blue-600 text-white rounded-full flex items-center justify-center text-lg">
                    {firstLetter}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-700">{displayName}</p>
                    <p className="text-xs text-gray-500">{email}</p>
                  </div>
                </div>

                <div className="divide-y divide-gray-100 text-sm">
                  <div className="space-y-1 pb-3">
                    <DropdownItem icon={<User className="w-4 h-4" />} label="View Profile" path={`/auth/profile/${userData?.id}`} />
                    <DropdownItem icon={<Settings className="w-4 h-4" />} label="Settings" path="/settings" />
                  </div>

                  <div className="space-y-1 py-3">
                    <DropdownItem icon={<CreditCard className="w-4 h-4" />} label="Home" path="/dashboard" />
                  </div>

                  <div className="pt-3">
                    <button
                      onClick={handleLogout}
                      className="flex items-center justify-between w-full px-3 py-2 text-sm text-red-500 hover:bg-red-50 rounded-md"
                    >
                      <span className="flex items-center gap-2">
                        <LogOut className="w-4 h-4" /> Logout
                      </span>
                      <span className="text-xs text-gray-400">⌘ Q</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Header;
