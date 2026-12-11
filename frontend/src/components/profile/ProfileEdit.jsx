// src/components/profile/ProfileEditMode.jsx
"use client";

import React from "react";
import CompanyProfileEdit from "./CompanyProfileEdit";
import AgencyProfileEdit from "./AgencyProfileEdit";

const ProfileEditMode = ({ profile,  roleId , userId}) => {
  const COMPANY_ROLE_ID = 1;
  const AGENCY_ROLE_ID = 2;
  const ADMIN_ROLE_ID = 3;


  console.log('userId edit view ==<<>', userId);
  console.log('roleId ==<<>>', roleId)

  if (!profile) {
    return (
      <div className="text-center text-gray-500 p-8">
        No profile data to edit.
      </div>
    );
  }

  // Render the correct edit form based on roleId
  if (roleId === COMPANY_ROLE_ID) {
    return (
      <CompanyProfileEdit
        profile={profile}
        userId={userId}
      />
    );
  } else if (roleId === AGENCY_ROLE_ID) {
    return (
      <AgencyProfileEdit
        profile={profile}
        userId={userId}
      />
    );
  } else if (roleId === ADMIN_ROLE_ID) {
    // Admin editing: Determine profile type for editing based on fields present
    if (profile.company_name) {
      return (
        <CompanyProfileEdit
          profile={profile}
          userId={userId}
        />
      );
    } else if (profile.agency_name) {
      return (
        <AgencyProfileEdit
          profile={profile}
          userId={userId}
        />
      );
    } else {
      return (
        <div className="text-center text-gray-500 p-8">
          Admin: Cannot edit, profile type is ambiguous.
        </div>
      );
    }
  } else {
    return (
      <div className="text-center text-gray-500 p-8">
        Unauthorized to edit this profile type.
      </div>
    );
  }
};

export default ProfileEditMode;