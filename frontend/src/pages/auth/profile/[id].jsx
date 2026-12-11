// src/pages/ProfileCard.jsx
"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/router";
import Sidebar from "@/components/sidebar/Sidebar";
import Header from "@/components/header/Header";
import ProfileHeader from "@/components/profile/ProfileHeader";
import ProfileMessage from "@/components/profile/ProfileMessage";
import ProfileEditMode from "@/components/profile/ProfileEdit";
import ProfileViewMode from "@/components/profile/ProfileView";

import { Save, XCircle, Loader2 } from "lucide-react";
import {
  fetchCompanyProfile,
  fetchAgencyProfile,
  fetchAdminProfile,
} from "@/utils/api";

const ProfileCard = () => {
  const router = useRouter();
  const { id } = router.query;
  const [profile, setProfile] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [logoPreview, setLogoPreview] = useState("");
  const [roleId, setRoleId] = useState(null);
  const [error, setError] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  

  // --- Initial Load Effect ---
  useEffect(() => {
    if (!router.isReady) return;

    const token = localStorage.getItem("token");
    const storedRoleId = localStorage.getItem("role_id");
    const parsedRoleId = storedRoleId ? parseInt(storedRoleId, 10) : null;

    if (!token) {
      router.push("/auth/login");
      return;
    }

    if (parsedRoleId) {
      setRoleId(parsedRoleId);
    } else {
      setMessage({
        type: "error",
        text: "Role ID not found. Please log in again.",
      });
      router.push("/auth/login");
    }
  }, [router.isReady]);

  // --- 2. Load profile after roleId and id are ready ---
  useEffect(() => {
    if (!router.isReady || !roleId || !router.query.id) return;

    const token = localStorage.getItem("token");
    const id = router.query.id;

    const loadProfileData = async () => {
      try {
        let data = null;

        if (roleId === 1) {
          data = await fetchCompanyProfile(token, id);
        } else if (roleId === 2) {
          data = await fetchAgencyProfile(token, id);
        } else if (roleId === 3) {
          data = await fetchAdminProfile(token, id);
        }

        setProfile(data);
      } catch (error) {
        console.error("Error loading profile:", error);
        setError("Error fetching profile data");
      }
    };

    loadProfileData();
  }, [roleId, router.isReady, router.query.id]);

  const handleLogoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoPreview(reader.result);
        setProfile((prev) => ({ ...prev, logoUrl: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  // Helper to get the correct display name for the header title
  const getProfileHeaderTitle = () => {
    if (!profile) return "Loading Profile...";
    if (roleId === 1 && profile.company_name)
      return profile.company_name + " Profile";
    if (roleId === 2 && profile.agency_name)
      return profile.agency_name + " Profile";
    if (roleId === 3) {
      if (profile.company_name)
        return profile.company_name + " Profile (Admin View)";
      if (profile.agency_name)
        return profile.agency_name + " Profile (Admin View)";
      return "Admin Profile View";
    }
    return "User Profile";
  };

  if (loading && !profile) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        <Loader2 className="h-12 w-12 animate-spin text-purple-600" />
        <p className="ml-4 text-lg text-gray-700">Loading profile...</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 font-inter antialiased">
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
      <div className="flex-1">
        <Header title={getProfileHeaderTitle()} />
        <main className="p-1 space-y-1">
          <div className="bg-white rounded-2xl shadow-xl p-6 md:p-8 border border-gray-200">
            <ProfileHeader
              profile={profile}
              editMode={editMode}
              loading={loading}
              logoPreview={logoPreview}
              onEdit={!loading ? () => setEditMode(true) : undefined}
              onLogoChange={handleLogoChange}
              roleId={roleId}
            />

            {message.text && <ProfileMessage message={message} />}

            {!editMode ? (
              <ProfileViewMode profile={profile} roleId={roleId} />
            ) : (
              <>
                <ProfileEditMode profile={profile} roleId={roleId} userId={id} />
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default ProfileCard;
