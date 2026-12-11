"use client";
import React from "react";
import { Edit, Upload } from "lucide-react";

const ProfileHeader = ({
  profile,
  editMode,
  loading,
  logoPreview,
  onEdit,
  onLogoChange,
  roleId, 
}) => {

  let displayName = "unknown";
  if (!profile) return null; 

if (roleId === 1 && profile.company_name) {
  displayName = profile.company_name;
} else if (roleId === 2 && profile.agency_name) {
  displayName = profile.agency_name;
} else if (roleId === 3 && profile.admin_name) {
  displayName = profile.admin_name;
}

  return (
    <div className="flex flex-col sm:flex-row items-center sm:items-start space-y-4 sm:space-y-0 sm:space-x-6 pb-6 mb-6 border-b border-gray-200">
      {/* Logo Circle */}
      <div className="relative flex-shrink-0 h-24 w-24 sm:h-28 sm:w-28 rounded-full bg-purple-50 ring-4 ring-purple-200 flex items-center justify-center overflow-hidden">
        {logoPreview ? (
          <img
            src={logoPreview}
            alt={`${displayName} Logo`}
            className="w-full h-full object-cover"
          />
        ) : (
          <span className="text-purple-600 text-5xl font-bold">
            {displayName?.charAt(0)}
          </span>
        )}

        {/* Upload Button in Edit Mode */}
        {editMode && (
          <label className="absolute bottom-0 right-0 bg-white p-1 rounded-full shadow-md cursor-pointer hover:bg-gray-100 transition-colors">
            <input
              type="file"
              accept="image/*"
              onChange={onLogoChange}
              className="hidden"
            />
            <Upload size={16} className="text-purple-600" />
          </label>
        )}
      </div>

      {/* Title + Info */}
      <div className="text-center sm:text-left flex-1">
        <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 leading-tight">
          {displayName}
        </h2>
        {profile && (profile.industry || profile.company_size) && (
  <p className="mt-2 text-lg text-gray-600 flex items-center justify-center sm:justify-start">
    {profile.industry}
    {profile.company_size && (
      <span className="ml-3">{profile.company_size}</span>
    )}
  </p>
)}


      </div>

      {/* Edit Button */}
      {!editMode && (
        <div className="flex-shrink-0">
          <button
            onClick={onEdit}
            className="flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600 to-pink-700 hover:from-purple-700 hover:to-pink-800 text-white px-6 py-3 rounded-full text-base font-medium shadow-lg transition-all duration-300 ease-in-out transform hover:scale-105 hover:shadow-xl"
          >
            <Edit size={20} /> Edit Profile
          </button>
        </div>
      )}
    </div>
  );
};

export default ProfileHeader;
