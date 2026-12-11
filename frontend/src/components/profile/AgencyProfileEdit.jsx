"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";
import {
  Briefcase,
  Building,
  Calendar,
  Globe,
  Info,
  Link as LinkIcon,
  Mail,
  MapPin,
  Phone,
  Star,
  User,
  ShieldCheck,
  Award,
  Users,
  Save,
  XCircle,
  Loader2,
} from "lucide-react";

import { agencyProfileSchema } from "@/utils/validation";
const AgencyProfileEdit = ({ profile, userId }) => {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  const token = localStorage.getItem("token");

  const [profileData, setProfileData] = useState({
    agency_name: profile.agency_name || "",
    industry: profile.industry || "",
    agency_size: profile.agency_size || "",
    founded_year: profile.founded_year || "",
    rating_score: profile.rating_score || 0,
    description: profile.description || "",
    contact_person: profile.contact_person || "",
    phone_number: profile.phone_number || "",
    email: profile.email || "",
    website: profile.website || "",
    location: profile.location || "",
    social_links: {
      linkedin: profile.social_links?.linkedin || "",
      twitter: profile.social_links?.twitter || "",
      facebook: profile.social_links?.facebook || "",
    },
    verified: profile.verified || false,
    subscription_plan: profile.subscription_plan || "",
    logo_url: profile.logo_url || null,
  });

  const inputStyle =
    "mt-1 block w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-purple-500 focus:border-purple-500 text-gray-700 placeholder-gray-400 transition-all duration-200 ease-in-out";
  const labelStyle =
    "block text-sm font-medium text-gray-700 mb-1 flex items-center";
  const iconClass = "mr-2 text-gray-500";

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProfileData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const handleSocialLinkChange = (platform, value) => {
    setProfileData((prevData) => ({
      ...prevData,
      social_links: {
        ...prevData.social_links,
        [platform]: value,
      },
    }));
  };

  console.log("userId ==<<>>", userId);
  // function for handle update for agency profile
  const handleSubmit = async (e) => {
    e.preventDefault();

    const validation = agencyProfileSchema.safeParse(profileData);

    if (!validation.success) {
      const firstError = validation.error.issues[0];
      Swal.fire({
        icon: "error",
        title: "Validation Error",
        text: firstError.message,
      });
      return false;
    }

    setLoading(true);
    try {
      const response = await fetch(
        `http://localhost:8000/api/agency/profile-update/${userId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(validation.data),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        Swal.fire({
          icon: "error",
          title: "Login Failed",
          text: errorData.detail || "Something went wrong!",
        });
        return;
      }

      const data = await response.json();
      console.log("data response from backend ==<<>>", data);

      if (data.status === 200) {
        console.log("Inside success condition");

        Swal.fire({
          icon: "success",
          title: `${data.message}`,
        }).then(() => {
          router.push(`/auth/profile/${userId}`);
          router.refresh();
        });
      }
    } catch (err) {
      console.error(err);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "An error occurred. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    if (profile) {
      setProfileData({
        company_name: profile.company_name || "",
        industry: profile.industry || "",
        agency_size: profile.agency_size || "",
        founded_year: profile.founded_year || "",
        description: profile.description || "",
        contact_person: profile.contact_person || "",
        phone_number: profile.phone_number || "",
        email: profile.email || "",
        website: profile.website || "",
        location: profile.location || "",
        social_links: {
          linkedin: profile.social_links?.linkedin || "",
          twitter: profile.social_links?.twitter || "",
          facebook: profile.social_links?.facebook || "",
        },
        verified: profile.verified,
        subscription_plan: profile.subscription_plan,
        logo_url: profile.logo_url,
      });
    }
  };

  return (
    <div className="space-y-8">
      <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-200">
        <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center">
          <Briefcase size={22} className="mr-3 text-purple-600" /> Agency
          Details
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="company_name" className={labelStyle}>
              <Building size={16} className={iconClass} /> Agency Name
            </label>
            <input
              type="text"
              id="agency_name"
              name="agency_name"
              value={profileData.agency_name}
              onChange={handleChange}
              className={inputStyle}
              placeholder="e.g., Global Tech Inc."
              required
            />
          </div>

          <div>
            <label htmlFor="industry" className={labelStyle}>
              <Briefcase size={16} className={iconClass} /> Industry
            </label>
            <input
              type="text"
              id="industry"
              name="industry"
              value={profileData.industry}
              onChange={handleChange}
              required
              className={inputStyle}
              placeholder="e.g., Marketing & Advertising"
            />
          </div>

          <div>
            <label htmlFor="agency_size" className={labelStyle}>
              <Users size={16} className={iconClass} /> Agency Size
            </label>
            <input
              type="text"
              id="agency_size"
              name="agency_size"
              value={profileData.agency_size}
              onChange={handleChange}
              className={inputStyle}
              placeholder="e.g., 50-100"
              required
            />
          </div>

          <div>
            <label htmlFor="founded_year" className={labelStyle}>
              <Calendar size={16} className={iconClass} /> Founded Year
            </label>
            <input
              type="text"
              id="founded_year"
              name="founded_year"
              value={profileData.founded_year}
              onChange={handleChange}
              className={inputStyle}
              placeholder="e.g., 2010"
            />
          </div>

          <div>
            <label htmlFor="ratingScore" className={labelStyle}>
              <Star size={16} className={iconClass} /> Rating Score
            </label>
            <input
              type="number"
              id="ratingScore"
              name="ratingScore"
              value={profileData.rating_score}
              onChange={handleChange}
              min="0"
              max="5"
              step="0.1"
              className={inputStyle}
              placeholder="e.g., 4.5"
            />
          </div>
        </div>
        <div className="mt-6">
          <label htmlFor="description" className={labelStyle}>
            <Info size={16} className={iconClass} /> Description
          </label>
          <textarea
            id="description"
            name="description"
            value={profileData.description}
            onChange={handleChange}
            rows="4"
            required
            className={inputStyle}
            placeholder="Describe your agency's services, mission, and expertise..."
          ></textarea>
        </div>
      </div>

      <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-200">
        <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center">
          <Mail size={22} className="mr-3 text-blue-600" /> Contact Information
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="contactPerson" className={labelStyle}>
              <User size={16} className={iconClass} /> Contact Person
            </label>
            <input
              type="text"
              id="contactPerson"
              name="contactPerson"
              value={profileData.contact_person}
              onChange={handleChange}
              required
              className={inputStyle}
              placeholder="e.g., John Doe"
            />
          </div>

          <div>
            <label htmlFor="phoneNumber" className={labelStyle}>
              <Phone size={16} className={iconClass} /> Phone Number
            </label>
            <input
              type="tel"
              id="phoneNumber"
              name="phoneNumber"
              value={profileData.phone_number}
              onChange={handleChange}
              required
              className={inputStyle}
              placeholder="e.g., +1 (555) 987-6543"
            />
          </div>

          <div>
            <label htmlFor="email" className={labelStyle}>
              <Mail size={16} className={iconClass} /> Email
            </label>
            <input
              type="email"
              id="email"
              name="email"
              value={profileData.email}
              onChange={handleChange}
              className={inputStyle}
              placeholder="e.g., contact@agency.com"
            />
          </div>

          <div>
            <label htmlFor="website" className={labelStyle}>
              <Globe size={16} className={iconClass} /> Website
            </label>
            <input
              type="url"
              id="website"
              name="website"
              value={profileData.website}
              onChange={handleChange}
              required
              className={inputStyle}
              placeholder="e.g., https://www.youragency.com"
            />
          </div>

          <div className="md:col-span-2">
            <label htmlFor="location" className={labelStyle}>
              <MapPin size={16} className={iconClass} /> Location
            </label>
            <input
              type="text"
              id="location"
              name="location"
              value={profileData.location}
              onChange={handleChange}
              required
              className={inputStyle}
              placeholder="e.g., Los Angeles, USA"
            />
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-200">
        <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center">
          <LinkIcon size={22} className="mr-3 text-purple-600" /> Social Media
          Links
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="linkedin" className={labelStyle}>
              <svg
                className="w-4 h-4 mr-2 text-gray-500"
                fill="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  fillRule="evenodd"
                  d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"
                  clipRule="evenodd"
                />
              </svg>
              LinkedIn URL
            </label>
            <input
              type="url"
              id="linkedin"
              name="linkedin"
              value={profileData.social_links?.linkedin || ""}
              onChange={(e) =>
                handleSocialLinkChange("linkedin", e.target.value)
              }
              className={inputStyle}
              placeholder="e.g., https://linkedin.com/company/youragency"
            />
          </div>

          <div>
            <label htmlFor="twitter" className={labelStyle}>
              <svg
                className="w-4 h-4 mr-2 text-gray-500"
                fill="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path d="M8.29 20.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.072 4.072 0 012.8 9.713v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 012 18.407a11.616 11.616 0 006.29 1.84" />
              </svg>
              Twitter URL
            </label>
            <input
              type="url"
              id="twitter"
              name="twitter"
              value={profileData.social_links?.twitter || ""}
              onChange={(e) =>
                handleSocialLinkChange("twitter", e.target.value)
              }
              className={inputStyle}
              placeholder="e.g., https://twitter.com/youragency"
            />
          </div>

          <div>
            <label htmlFor="facebook" className={labelStyle}>
              <svg
                className="w-4 h-4 mr-2 text-gray-500"
                fill="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  fillRule="evenodd"
                  d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z"
                  clipRule="evenodd"
                />
              </svg>
              Facebook URL
            </label>
            <input
              type="url"
              id="facebook"
              name="facebook"
              value={profileData.social_links?.facebook || ""}
              onChange={(e) =>
                handleSocialLinkChange("facebook", e.target.value)
              }
              className={inputStyle}
              placeholder="e.g., https://facebook.com/youragency"
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-3 mt-6 border-t pt-6">
        <button
          onClick={handleSubmit}
          disabled={loading}
          className={`flex items-center px-6 py-2 text-sm font-semibold text-white rounded-full shadow-md transition-all duration-300 ease-in-out transform ${
            loading
              ? "bg-gray-400 cursor-not-allowed"
              : "bg-green-600 hover:bg-green-700 hover:scale-105"
          }`}
        >
          {loading ? (
            <Loader2 className="animate-spin w-4 h-4 mr-2" />
          ) : (
            <Save className="w-4 h-4 mr-2" />
          )}
          Save Changes
        </button>
        <button
          onClick={handleCancel}
          disabled={loading}
          className={`flex items-center px-6 py-2 text-sm font-semibold text-white rounded-full shadow-md transition-all duration-300 ease-in-out transform ${
            loading
              ? "bg-gray-400 cursor-not-allowed"
              : "bg-red-500 hover:bg-red-600 hover:scale-105"
          }`}
        >
          <XCircle className="w-4 h-4 mr-2" /> Cancel
        </button>
      </div>
    </div>
  );
};

export default AgencyProfileEdit;
