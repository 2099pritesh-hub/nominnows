"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { Bell, Loader2 } from "lucide-react";
import Header from "@/components/header/Header";
import Sidebar from "@/components/sidebar/Sidebar";
import { fetchNotifications, markNotificationAsRead } from "@/utils/api";

const Notification = () => {
  const router = useRouter();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;

  useEffect(() => {
    const loadNotifications = async () => {
      try {
        const data = await fetchNotifications(token);
        console.log("Fetched notifications:", data);
        setNotifications(data);
      } catch (err) {
        console.error("Failed to fetch notifications:", err);
        setError("Failed to load notifications.");
      } finally {
        setLoading(false);
      }
    };

    if (token) loadNotifications();
  }, [token]);

  const handleNotificationClick = async (notif) => {
    try {
      // Mark as read in backend
      await markNotificationAsRead(token, notif.id);

      // Update UI immediately
      setNotifications((prev) =>
        prev.map((n) => (n.id === notif.id ? { ...n, is_read: true } : n))
      );

      // Navigate to project or proposal page
      if (notif.proposal_id) {
        router.push(`/proposals/${notif.proposal_id}`);
      } else if (notif.project_id) {
        router.push(`/projects/${notif.project_id}`);
      }
    } catch (err) {
      console.error("Failed to mark notification as read", err);
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-50">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-50">
        <p className="text-red-600">{error}</p>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-100">
      <div className="bg-gray-800 text-white w-64 p-6">
        <Sidebar />
      </div>

      <main className="flex-1 flex flex-col">
        <Header title="Notifications" />
        <div className="p-6 overflow-y-auto flex-1">
          <h1 className="text-3xl font-bold text-gray-800 mb-6 flex items-center gap-2">
            <Bell className="w-6 h-6 text-blue-500" />
             Notifications
          </h1>

          {notifications.length === 0 ? (
            <p className="text-gray-600">No notifications found.</p>
          ) : (
            <ul className="space-y-4">
              {notifications.map((notif) => (
                <li
                  key={notif.id}
                  onClick={() => handleNotificationClick(notif)}
                  className={`cursor-pointer border p-4 rounded-lg transition hover:shadow-md ${
                    notif.is_read
                      ? "bg-white border-gray-200"
                      : "bg-blue-50 border-blue-200"
                  }`}
                >
                  <div className="flex justify-between items-center mb-1">
                    <span
                      className={`font-medium text-sm ${
                        notif.is_read ? "text-gray-800" : "text-blue-700"
                      }`}
                    >
                      {notif.content}
                    </span>
                    {!notif.is_read && (
                      <span className="text-xs bg-blue-500 text-white px-2 py-0.5 rounded-full">
                        New
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-gray-500">
                    {new Date(notif.created_at).toLocaleString()}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>
    </div>
  );
};

export default Notification;
