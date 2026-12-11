"use client";
import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  ChevronDown,
  Check,
  UserPlus,

} from "lucide-react";
import Swal from "sweetalert2";

import { assigneeOptions } from "../TaskConfig";

const AssigneeDropdown = ({
    assignee,
    setAssignee,
    showAssigneeDropdown,
    setShowAssigneeDropdown,
    assigneeDropdownRef,
    getAssigneeOption
  }) => (
    <div className="relative" ref={assigneeDropdownRef}>
      <button
        onClick={() => setShowAssigneeDropdown(!showAssigneeDropdown)}
        className="w-full flex items-center gap-3 p-3 bg-white border border-gray-300 rounded-lg hover:border-gray-400 transition-all text-gray-700"
      >
        {assignee ? (
          <>
            <div
              className={`w-8 h-8 ${
                getAssigneeOption(assignee)?.color || "bg-gray-400"
              } rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0`}
            >
              {getAssigneeOption(assignee)?.avatar ||
                assignee
                  .split(" ")
                  .map((n) => n[0])
                  .join("")}
            </div>
            <div className="flex-1 text-left">
              <div className="font-medium text-gray-900">
                {assignee}
              </div>
              <div className="text-xs text-gray-500">
                {getAssigneeOption(assignee)?.email}
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center flex-shrink-0">
              <UserPlus className="w-4 h-4 text-gray-400" />
            </div>
            <span className="flex-1 text-left text-gray-500 font-medium">
              Unassigned
            </span>
          </>
        )}
        <ChevronDown className="w-4 h-4 text-gray-400" />
      </button>
  
      {showAssigneeDropdown && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-200 rounded-lg shadow-lg z-10 animate-in fade-in slide-in-from-top-2">
          <div className="p-2">
            <button
              onClick={() => {
                setAssignee("");
                setShowAssigneeDropdown(false);
              }}
              className="w-full flex items-center gap-3 p-3 hover:bg-gray-100 rounded-lg transition-colors text-gray-700"
            >
              <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center flex-shrink-0">
                <UserPlus className="w-4 h-4 text-gray-400" />
              </div>
              <span className="text-gray-500 font-medium">
                Unassigned
              </span>
              {!assignee && (
                <Check className="w-4 h-4 text-blue-600 ml-auto" />
              )}
            </button>
            {assigneeOptions.map((user) => (
              <button
                key={user.id}
                onClick={() => {
                  setAssignee(user.name);
                  setShowAssigneeDropdown(false);
                }}
                className="w-full flex items-center gap-3 p-3 hover:bg-gray-100 rounded-lg transition-colors text-gray-700"
              >
                <div
                  className={`w-8 h-8 ${user.color} rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0`}
                >
                  {user.avatar}
                </div>
                <div className="text-left">
                  <div className="font-medium text-gray-900">
                    {user.name}
                  </div>
                  <div className="text-xs text-gray-500">
                    {user.email}
                  </div>
                </div>
                {assignee === user.name && (
                  <Check className="w-4 h-4 text-blue-600 ml-auto" />
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );


export default AssigneeDropdown;