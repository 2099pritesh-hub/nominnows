"use client";

import React from "react";
import { Star } from "lucide-react";

export default function RatingCard() {

  const profile = {
    ratingScore: 4.3, 
    ratingCount: 128, 
  };

  return (
    profile.ratingScore && (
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
    )
  );
}
