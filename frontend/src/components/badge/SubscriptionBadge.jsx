"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  
  Crown,
  Star,
  Zap,
} from "lucide-react";

const SubscriptionBadge = ({ planType }) => {
    const planConfig = {
      Free: {
        icon: <Star className="w-3 h-3" />,
        bg: "bg-gray-300",
        text: "text-gray-600",
        border: "border-gray-200",
        label: "Free"
      },
      Pro: {
        icon: <Zap className="w-3 h-3" />,
        bg: "bg-gradient-to-r from-blue-500 to-blue-600",
        text: "text-white",
        border: "border-blue-500",
        label: "Pro"
      },
      Elite: {
        icon: <Crown className="w-3 h-3" />,
        bg: "bg-gradient-to-r from-amber-500 to-orange-500",
        text: "text-white",
        border: "border-amber-500",
        label: "Elite"
      }
    };
  
    const config = planConfig[planType] || planConfig.Free;
  
    return (
      <div className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium border ${config.bg} ${config.text} ${config.border}`}>
        {config.icon}
        {config.label}
      </div>
    );
  };

export default SubscriptionBadge;