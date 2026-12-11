"use client";

import React from "react";

const ProfileMessage = ({ message }) => {
  if (!message.text) return null;

  const isSuccess = message.type === "success";

  return (
    <div
      className={`p-4 rounded-lg mb-6 ${
        isSuccess
          ? "bg-green-100 border border-green-400 text-green-700"
          : "bg-red-100 border border-red-400 text-red-700"
      }`}
      role="alert"
    >
      <p className="font-medium">{message.text}</p>
    </div>
  );
};

export default ProfileMessage;
