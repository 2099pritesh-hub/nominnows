"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Building,
  Users,
  Calendar,
  User,
  Phone,
  Mail,
  Globe,
  MapPin,
  Info,
  Link as LinkIcon,
  Save,
  XCircle,
  Loader2,
  Briefcase,
} from "lucide-react";
import Swal from "sweetalert2";


import { companyProfileSchema } from "@/utils/validation";

const CompanyProfileEdit = ({ profile, userId }) => {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const token = localStorage.getItem('token');



  const [profileData, setProfileData] = useState({
    company_name: profile.company_name || "",
    industry: profile.industry || "",
    company_size: profile.company_size || "",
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


  // function for handle for upate company profile
  const handleSubmit = async (e) => {
    e.preventDefault();

    const validation = companyProfileSchema.safeParse(profileData);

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
        `http://localhost:8000/api/company/profile-update/${userId}`,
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
        ...profile,
        social_links: {
          linkedin: profile.social_links?.linkedin || "",
          twitter: profile.social_links?.twitter || "",
          facebook: profile.social_links?.facebook || "",
        },
      });
    }
  };

  return (
    <div className="space-y-8">
      {/* Company Details */}
      <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-200">
        <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center">
          <Building size={22} className="mr-3 text-purple-600" />
          Company Details
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="company_name" className={labelStyle}>
              <Building size={16} className={iconClass} /> Company Name
            </label>
            <input
              type="text"
              id="company_name"
              name="company_name"
              value={profileData.company_name}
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
              className={inputStyle}
              placeholder="e.g., FinTech"
              required
            />
          </div>

          <div>
            <label htmlFor="company_size" className={labelStyle}>
              <Users size={16} className={iconClass} /> Company Size
            </label>
            <input
              type="text"
              id="company_size"
              name="company_size"
              value={profileData.company_size}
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
            className={inputStyle}
            rows="4"
            placeholder="Tell us about your company..."
          />
        </div>
      </div>

      {/* Contact Info */}
      <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-200">
        <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center">
          <Mail size={22} className="mr-3 text-blue-600" /> Contact & Location
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="contact_person" className={labelStyle}>
              <User size={16} className={iconClass} /> Contact Person
            </label>
            <input
              type="text"
              id="contact_person"
              name="contact_person"
              value={profileData.contact_person}
              onChange={handleChange}
              className={inputStyle}
              placeholder="e.g., John Doe"
              required
            />
          </div>

          <div>
            <label htmlFor="phone_number" className={labelStyle}>
              <Phone size={16} className={iconClass} /> Phone Number
            </label>
            <input
              type="tel"
              id="phone_number"
              name="phone_number"
              value={profileData.phone_number}
              onChange={handleChange}
              className={inputStyle}
              placeholder="e.g., +91 9876543210"
              required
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
              placeholder="e.g., contact@company.com"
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
              className={inputStyle}
              placeholder="e.g., https://company.com"
              required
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
              className={inputStyle}
              placeholder="e.g., Mumbai, India"
              required
            />
          </div>
        </div>
      </div>

      {/* Social Media */}
      <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-200">
        <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center">
          <LinkIcon size={22} className="mr-3 text-purple-600" /> Social Media
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {["linkedin", "twitter", "facebook"].map((platform) => (
            <div key={platform}>
              <label htmlFor={platform} className={labelStyle}>
                <LinkIcon size={16} className={iconClass} />{" "}
                {platform.charAt(0).toUpperCase() + platform.slice(1)} URL
              </label>
              <input
                type="url"
                id={platform}
                name={platform}
                value={profileData.social_links?.[platform] || ""}
                onChange={(e) =>
                  handleSocialLinkChange(platform, e.target.value)
                }
                className={inputStyle}
                placeholder={`https://${platform}.com/yourcompany`}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Buttons */}
      <div className="flex justify-end gap-3 mt-6 border-t pt-6">
        <button
          onClick={handleSubmit}
          disabled={loading}
          className={`flex items-center px-6 py-2 text-sm font-semibold text-white rounded-full shadow-md transition-all duration-300 ${
            loading
              ? "bg-gray-400 cursor-not-allowed"
              : "bg-green-600 hover:bg-green-700"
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
          className="flex items-center px-6 py-2 text-sm font-semibold text-white bg-red-500 hover:bg-red-600 rounded-full shadow-md"
        >
          <XCircle className="w-4 h-4 mr-2" />
          Cancel
        </button>
      </div>
    </div>
  );
};

export default CompanyProfileEdit;
