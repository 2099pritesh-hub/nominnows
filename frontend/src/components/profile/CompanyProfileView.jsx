"use client";

import React from "react";
import {
  Info,
  Mail,
  MapPin,
  Building,
  Users,
  Calendar,
  Globe,
  Phone,
  User,
  Link as LinkIcon,
  BadgeCheck,
  Award,
  Briefcase,
  Star,
} from "lucide-react";

const CompanyProfileView = ({ profile }) => {
  return (
    <div className="space-y-6 font-sans text-gray-800">
      {/* Company Overview Card */}
      <div className="bg-gradient-to-br from-indigo-50 to-blue-50 p-6 rounded-2xl border border-indigo-100 shadow-sm">
        <div className="flex items-start">
          <div className="p-3 bg-indigo-100 rounded-lg text-indigo-600 mr-4">
            <Building size={24} />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-800">
              {profile.company_name || "Your Company Name"}
            </h2>
            <div className="flex flex-wrap items-center gap-4 mt-2">
              <span className="flex items-center text-gray-600">
                <Briefcase size={16} className="mr-1.5" />
                {profile.industry || "Not Specified"}
              </span>
              <span className="flex items-center text-gray-600">
                <Users size={16} className="mr-1.5" />
                {profile.company_size || "N/A"}
              </span>
              {profile.founded_year && (
                <span className="flex items-center text-gray-600">
                  <Calendar size={16} className="mr-1.5" />
                  Since {profile.founded_year}
                </span>
              )}
              {profile.verified && (
                <span className="flex items-center text-green-600 bg-green-50 px-2.5 py-1 rounded-full text-sm">
                  <BadgeCheck size={16} className="mr-1" />
                  Verified
                </span>
              )}
            </div>
          </div>
        </div>

        {profile.description && (
          <div className="mt-6 bg-white p-4 rounded-lg border border-gray-100">
            <h3 className="flex items-center text-lg font-semibold text-gray-700 mb-2">
              <Info size={18} className="mr-2 text-indigo-500" />
              About Us
            </h3>
            <p className="text-gray-600 leading-relaxed">
              {profile.description}
            </p>
          </div>
        )}
      </div>

      {/* Contact & Location Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Contact Information Card */}
        <div className="bg-gradient-to-br from-blue-50 to-cyan-50 p-6 rounded-2xl border border-blue-100 shadow-sm">
          <div className="flex items-center mb-4">
            <div className="p-3 bg-blue-100 rounded-lg text-blue-600 mr-3">
              <Mail size={20} />
            </div>
            <h3 className="text-xl font-semibold text-gray-800">
              Contact Information
            </h3>
          </div>

          <div className="space-y-3">
            <div className="flex items-start">
              <User size={18} className="mt-0.5 mr-3 text-blue-500" />
              <div>
                <p className="text-sm text-gray-500">Contact Person</p>
                <p className="font-medium text-gray-700">
                  {profile.contact_person || "N/A"}
                </p>
              </div>
            </div>

            <div className="flex items-start">
              <Phone size={18} className="mt-0.5 mr-3 text-blue-500" />
              <div>
                <p className="text-sm text-gray-500">Phone</p>
                {profile.phone_number ? (
                  <a
                    href={`tel:${profile.phone_number}`}
                    className="font-medium text-blue-600 hover:underline"
                  >
                    {profile.phone_number}
                  </a>
                ) : (
                  <p className="font-medium text-gray-700">N/A</p>
                )}
              </div>
            </div>

            {profile.email && (
              <div className="flex items-start">
                <Mail size={18} className="mt-0.5 mr-3 text-blue-500" />
                <div>
                  <p className="text-sm text-gray-500">Email</p>
                  <a
                    href={`mailto:${profile.email}`}
                    className="font-medium text-blue-600 hover:underline"
                  >
                    {profile.email}
                  </a>
                </div>
              </div>
            )}

            <div className="flex items-start">
              <Globe size={18} className="mt-0.5 mr-3 text-blue-500" />
              <div>
                <p className="text-sm text-gray-500">Website</p>
                {profile.website ? (
                  <a
                    href={profile.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-blue-600 hover:underline break-all"
                  >
                    {profile.website}
                  </a>
                ) : (
                  <p className="font-medium text-gray-700">N/A</p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Location & Details Card */}
        <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-6 rounded-2xl border border-green-100 shadow-sm">
          <div className="flex items-center mb-4">
            <div className="p-3 bg-green-100 rounded-lg text-green-600 mr-3">
              <MapPin size={20} />
            </div>
            <h3 className="text-xl font-semibold text-gray-800">
              Location & Details
            </h3>
          </div>

          <div className="space-y-3">
            <div className="flex items-start">
              <MapPin size={18} className="mt-0.5 mr-3 text-green-500" />
              <div>
                <p className="text-sm text-gray-500">Location</p>
                <p className="font-medium text-gray-700">
                  {profile.location || "N/A"}
                </p>
              </div>
            </div>

            <div className="flex items-start">
              <Briefcase size={18} className="mt-0.5 mr-3 text-green-500" />
              <div>
                <p className="text-sm text-gray-500">Industry</p>
                <p className="font-medium text-gray-700">
                  {profile.industry || "N/A"}
                </p>
              </div>
            </div>

            <div className="flex items-start">
              <Users size={18} className="mt-0.5 mr-3 text-green-500" />
              <div>
                <p className="text-sm text-gray-500">Company Size</p>
                <p className="font-medium text-gray-700">
                  {profile.company_size || "N/A"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Social Media & Advanced Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Social Media Card */}
        {(profile.social_links?.linkedin ||
          profile.social_links?.twitter ||
          profile.social_links?.facebook) && (
          <div className="bg-gradient-to-br from-pink-50 to-rose-50 p-6 rounded-2xl border border-pink-100 shadow-sm">
            <div className="flex items-center mb-4">
              <div className="p-3 bg-pink-100 rounded-lg text-pink-600 mr-3">
                <LinkIcon size={20} />
              </div>
              <h3 className="text-xl font-semibold text-gray-800">
                Social Media
              </h3>
            </div>

            <div className="space-y-3">
              {profile.social_links.linkedin && (
                <a
                  href={profile.social_links.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center px-4 py-2.5 bg-white rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
                >
                  <svg
                    className="w-5 h-5 mr-3 text-[#0A66C2]"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
                  </svg>
                  <span className="font-medium text-gray-700">LinkedIn</span>
                </a>
              )}

              {profile.social_links.twitter && (
                <a
                  href={profile.social_links.twitter}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center px-4 py-2.5 bg-white rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
                >
                  <svg
                    className="w-5 h-5 mr-3 text-[#1DA1F2]"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M8.29 20.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.072 4.072 0 012.8 9.713v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 012 18.407a11.616 11.616 0 006.29 1.84" />
                  </svg>
                  <span className="font-medium text-gray-700">Twitter</span>
                </a>
              )}

              {profile.social_links.facebook && (
                <a
                  href={profile.social_links.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center px-4 py-2.5 bg-white rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
                >
                  <svg
                    className="w-5 h-5 mr-3 text-[#1877F2]"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
                  </svg>
                  <span className="font-medium text-gray-700">Facebook</span>
                </a>
              )}
            </div>
          </div>
        )}

        {/* Advanced Details Card */}
        <div className="bg-gradient-to-br from-amber-50 to-orange-50 p-6 rounded-2xl border border-amber-100 shadow-sm">
          <div className="flex items-center mb-4">
            <div className="p-3 bg-amber-100 rounded-lg text-amber-600 mr-3">
              <Award size={20} />
            </div>
            <h3 className="text-xl font-semibold text-gray-800">
              Advanced Details
            </h3>
          </div>

          <div className="space-y-4">
            <div className="flex justify-between items-center p-3 bg-white rounded-lg border border-gray-200">
              <div className="flex items-center">
                <BadgeCheck size={18} className="mr-2 text-purple-600" />
                <div>
                  <p className="font-medium text-gray-700">Verified Status</p>
                  <p className="text-sm text-gray-500">
                    Official company verification
                  </p>
                </div>
              </div>
              <span
                className={`px-2.5 py-1 rounded-full text-sm font-medium ${
                  profile.verified
                    ? "bg-green-100 text-green-800"
                    : "bg-gray-100 text-gray-800"
                }`}
              >
                {profile.verified ? "Verified" : "Not Verified"}
              </span>
            </div>

            <div className="p-3 bg-white rounded-lg border border-gray-200">
              <div className="flex items-center mb-2">
                <Award size={18} className="mr-2 text-blue-600" />
                <p className="font-medium text-gray-700">Subscription Plan</p>
              </div>
              <div className="flex justify-between items-center">
                <p className="text-sm text-gray-500">Current plan level</p>
                <span className="px-2.5 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                  {profile.subscription_plan || "Free"}
                </span>
              </div>
            </div>

            {profile.ratingScore !== undefined && (
              <div className="p-3 bg-white rounded-lg border border-gray-200">
                <div className="flex items-center mb-2">
                  <Star size={18} className="mr-2 text-amber-500" />
                  <p className="font-medium text-gray-700">Client Rating</p>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="flex mr-2">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          size={16}
                          className={`${
                            i < Math.floor(profile.ratingScore)
                              ? "text-amber-400 fill-amber-400"
                              : "text-gray-300"
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-sm text-gray-500">
                      {profile.ratingScore.toFixed(1)} average
                    </span>
                  </div>
                  <span className="text-sm font-medium text-gray-700">
                    {profile.ratingCount || "100+"} reviews
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CompanyProfileView;
