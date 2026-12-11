"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import {
User,
 } from "lucide-react";
 
import {  generateAvatarFromName } from "@/utils/api";

const UserAvatar = ({ user, selected = false, size = "md" }) => {
  const sizes = {
    sm: "w-8 h-8",
    md: "w-10 h-10",
    lg: "w-12 h-12",
  };
  const initials = generateAvatarFromName(user.user_name);
  return (
    <div
      className={`flex items-center justify-center rounded-full ${sizes[size]} ${
        selected ? "bg-green-500 text-white" : "bg-gray-200 text-gray-700"
      }`}
    >
      <span className="font-medium">{initials || <User className="w-5 h-5" />}</span>
    </div>
  );
};


export default UserAvatar