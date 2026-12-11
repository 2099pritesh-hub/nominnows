// src/components/profile/ProfileViewMode.jsx
"use client";

import React from "react";
import CompanyProfileView from "./CompanyProfileView"; 
import AgencyProfileView from "./AgencyProfileView";   

const ProfileViewMode = ({ profile, roleId }) => {
  const COMPANY_ROLE_ID = 1;
  const AGENCY_ROLE_ID = 2;
  const ADMIN_ROLE_ID = 3; 

  if (!profile) {
    return (
      <div className="text-center text-gray-500 p-8">
        No profile data available.
      </div>
    );
  }

  // Logic to render the correct view based on roleId
  if (roleId === COMPANY_ROLE_ID) {
    return <CompanyProfileView profile={profile} />;
  } else if (roleId === AGENCY_ROLE_ID) {
    return <AgencyProfileView profile={profile} />;
  } else if (roleId === ADMIN_ROLE_ID) {

    if (profile.companyName) {
      return <CompanyProfileView profile={profile} />;
    } else if (profile.agencyName) {
      return <AgencyProfileView profile={profile} />;
    } else {
      return (
        <div className="text-center text-gray-500 p-8">
          Admin: Could not determine profile type.
        </div>
      );
    }
  } else {
    return (
      <div className="text-center text-gray-500 p-8">
        Unsupported role or no profile data.
      </div>
    );
  }
};

export default ProfileViewMode;