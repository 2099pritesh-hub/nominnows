"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { Loader2, Bell } from "lucide-react";
import Header from "@/components/header/Header";
import Sidebar from "@/components/sidebar/Sidebar";
import { fetchNotifications, fetchNotificationsBasedId } from "@/utils/api";

const NotificationDetailPage = () => {
  const router = useRouter();
  const { id } = router.query;

  const [notification, setNotification] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;

  useEffect(() => {
    const loadData = async (token) => {
      const data = await fetchNotificationsBasedId(token, id);
      setNotification(data);
    };
  
    if (token && id) {
      loadData(token);
    }
  }, [id, token]);


  if (error) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-100 text-red-600">
        {error}
      </div>
    );
  }

  if (!notification) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-100">
        <p className="text-gray-600">Notification not found.</p>
      </div>
    );
  }

  console.log('notification ==<<>>', notification)
  return (
    <div className="flex h-screen bg-gray-100">
      <aside className="bg-gray-800 text-white w-64 p-6">
        <Sidebar />
      </aside>

      <main className="flex-1 flex flex-col">
        <Header title="Notification Detail" />
        <div className="p-6 flex-1 overflow-y-auto">
          <h1 className="text-3xl font-bold text-gray-800 mb-4 flex items-center gap-2">
            <Bell className="w-6 h-6 text-blue-500" />
            Notification
          </h1>

          <div className="bg-white border border-gray-200 rounded-xl shadow p-6 space-y-4">
            <p className="text-lg text-gray-800">{notification.content}</p>
            <p className="text-sm text-gray-500">
              Created at: {new Date(notification.created_at).toLocaleString()}
            </p>

            <div className="pt-4 flex gap-4">
              {notification.proposal_id && (
                <button
                  onClick={() => router.push(`/proposals/${notification.proposal_id}`)}
                  className="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700"
                >
                  View Proposal
                </button>
              )}
              {notification.project_id && (
                <button
                  onClick={() => router.push(`/projects/${notification.project_id}`)}
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                  View Project
                </button>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default NotificationDetailPage;
