"use client";

import React from "react";
import { CheckCircle, Mail, Phone, Globe, ShieldCheck } from "lucide-react";

const ProfileCard = ({ agency }) => {
  if (!agency) return null;

  const {
    name,
    verified,
    website,
    contact_email,
    contact_phone,
    subscription,
    country,
    team_size,
    industry,
    preferred_contact,
    tagline,
  } = agency;

  return (
    <div className="bg-white rounded-2xl shadow-md p-6 w-full">
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-xl font-bold text-gray-800">{name}</h2>
          {tagline && <p className="text-sm text-gray-500 mt-1">{tagline}</p>}
          <div className="mt-2 flex flex-wrap gap-3 text-sm text-gray-600">
            {country && <span>🌍 {country}</span>}
            {team_size && <span>👥 {team_size} people</span>}
            {industry && <span>🏢 {industry}</span>}
          </div>
        </div>
        {verified && (
          <ShieldCheck className="text-green-600 w-6 h-6" title="Verified Agency" />
        )}
      </div>

      <div className="mt-4 border-t pt-4 text-sm text-gray-700 space-y-2">
        <div className="flex items-center gap-2">
          <Mail size={16} />
          <span>{contact_email || "Not provided"}</span>
        </div>
        {contact_phone && (
          <div className="flex items-center gap-2">
            <Phone size={16} />
            <span>{contact_phone}</span>
          </div>
        )}
        {website && (
          <div className="flex items-center gap-2">
            <Globe size={16} />
            <a href={website} target="_blank" rel="noopener noreferrer" className="text-blue-600 underline">
              {website}
            </a>
          </div>
        )}
        <div className="flex items-center gap-2">
          <CheckCircle size={16} />
          <span>Preferred Contact: <strong>{preferred_contact || "Not specified"}</strong></span>
        </div>
        <div className="flex items-center gap-2">
          <ShieldCheck size={16} />
          <span>Subscription: <strong>{subscription || "Free"}</strong></span>
        </div>
      </div>
    </div>
  );
};

export default ProfileCard;
