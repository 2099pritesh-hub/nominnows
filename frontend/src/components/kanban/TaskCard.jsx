import React, { useState, useRef, useEffect } from "react";
import { MoreHorizontal, Calendar, Pencil, User } from "lucide-react";
import Swal from "sweetalert2";

import { fetchKanbanColumns } from "@/utils/api";

const TaskCard = ({
  projectId,
  task,
  onDragStart,
  onClick,
  priorityColors,
  onStatusChange,
  deleteTask
}) => {
  const [showMenu, setShowMenu] = useState(false);
  const [showStatusMenu, setShowStatusMenu] = useState(false);
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [editedTitle, setEditedTitle] = useState(task.title);
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedUser, setSelectedUser] = useState({ id: 2, name: "Ankit" });
  const [columns, setColumns] = useState([]);

  const inputRef = useRef();
  const menuRef = useRef();
  const userDropdownRef = useRef();

  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;

  // Load data including columns and tasks
  const loadData = async (token, projectId) => {
    try {
      const columnsData = await fetchKanbanColumns(token, projectId);
      console.log("columnsData ==<<<>", columnsData);
      setColumns(columnsData.columns);
    } catch (error) {
      console.error("Failed to fetch data:", error);
      Swal.fire("Error", "Failed to load board data", "error");
    }
  };

  useEffect(() => {
    if (!projectId || !token) return;
    loadData(token, projectId);
  }, [projectId, token]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target) &&
        userDropdownRef.current &&
        !userDropdownRef.current.contains(event.target)
      ) {
        setShowMenu(false);
        setShowStatusMenu(false);
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (isEditingTitle && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isEditingTitle]);

  const handleStatusClick = (newStatusObj, e) => {
    e.stopPropagation();
    onStatusChange?.(task.id, newStatusObj.column_name);
    setShowMenu(false);
    setShowStatusMenu(false);
  };

  const handleUserAssign = (userId, name) => {
    setSelectedUser({ id: userId, name });
    setShowDropdown(false);
  };

  const handleTitleSubmit = async () => {
    if (!editedTitle.trim() || editedTitle === task.title) {
      setIsEditingTitle(false);
      return;
    }

    try {
      const response = await fetch(
        `http://localhost:8000/api/update/task/title/${task.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ title: editedTitle }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        console.error(
          "Failed to update task:",
          errorData.detail || response.statusText
        );
        Swal.fire("Error", "Failed to update task title.", "error");
        return;
      }

      const updatedData = await response.json();
      Swal.fire("Success", "Task title updated successfully!", "success");
      setEditedTitle(updatedData.title);
      task.title = updatedData.title;
      setIsEditingTitle(false);
      setIsEditingTitle(false);
    } catch (error) {
      console.error("Error updating task title:", error);
      Swal.fire(
        "Error",
        "Something went wrong while updating the task.",
        "error"
      );
    }
  };

  return (
    <div
      draggable
      onDragStart={onDragStart}
      className="group relative bg-white border border-gray-200 rounded-xl p-4 cursor-pointer hover:shadow-lg transition-shadow mb-3"
    >
      {/* Menu */}
      <div
        className="absolute top-3 right-3 z-20 opacity-0 group-hover:opacity-100 transition"
        ref={menuRef}
      >
        <button
          onClick={(e) => {
            e.stopPropagation();
            setShowMenu((prev) => !prev);
            setShowStatusMenu(false);
          }}
          className="text-gray-400 hover:text-gray-600 transition-colors"
        >
          <MoreHorizontal size={18} />
        </button>

        {showMenu && (
          <div className="absolute right-[-0.6rem] top-[4rem] mt-1 w-36 bg-white border border-gray-200 shadow-lg rounded-md z-50 divide-y divide-gray-100">
            <div className="relative py-1">
              <button
                className="flex justify-between items-center w-full px-4 py-2 text-sm hover:bg-gray-50 text-gray-700"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowStatusMenu(!showStatusMenu);
                }}
              >
                <span>Change status</span>
                <span>→</span>
              </button>
              {showStatusMenu && (
                <div className="absolute left-full top-0 ml-1 w-48 bg-white border border-gray-200 shadow-lg rounded-md z-50">
                  {columns.map((status) => (
                    <button
                      key={status.id}
                      className="block w-full px-4 py-2 text-sm text-left hover:bg-gray-50 text-gray-700"
                      onClick={(e) => handleStatusClick(status, e)}
                    >
                      {status.column_name}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="py-1">
              {["Copy link", "Add label", "Archive"].map((opt, i) => (
                <button
                  key={i}
                  className="block w-full px-4 py-2 text-sm text-left hover:bg-gray-50 text-gray-700"
                  onClick={(e) => e.stopPropagation()}
                >
                  {opt}
                </button>
              ))}
            </div>
            <div className="py-1">
              <button
                className="block w-full px-4 py-2 text-sm text-left hover:bg-gray-50 text-red-500"
                onClick={() => deleteTask(task.id)}
              >
                Delete
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Title & Edit Icon */}
      <div className="flex items-center justify-between mb-2 pr-6">
        {isEditingTitle ? (
          <input
            ref={inputRef}
            type="text"
            value={editedTitle}
            onChange={(e) => setEditedTitle(e.target.value)}
            onBlur={handleTitleSubmit}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleTitleSubmit();
              if (e.key === "Escape") {
                setIsEditingTitle(false);
                setEditedTitle(task.title);
              }
            }}
            className="w-full text-sm font-medium text-gray-900 border-b border-gray-300 focus:outline-none focus:border-blue-500"
          />
        ) : (
          <>
            <h4 className="text-sm font-medium text-gray-900 truncate">
              {task.title}
            </h4>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setIsEditingTitle(true);
              }}
              className="ml-2 text-gray-400 hover:text-gray-600 opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <Pencil size={14} />
            </button>
          </>
        )}
      </div>

      {/* User Assignment */}
      <div onClick={onClick} className="relative bg-white rounded-md p-3 w-64">
        <div className="flex justify-end items-center mt-2 text-sm text-gray-600 relative gap-2">
          <div className="relative" ref={userDropdownRef}>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowDropdown((prev) => !prev);
              }}
              className="border border-gray-300 bg-gray-100 hover:bg-gray-200 p-1 rounded-full"
            >
              <User size={16} />
            </button>

            {showDropdown && (
              <div className="absolute right-0 top-full mt-1 w-40 bg-white border border-gray-200 shadow-lg rounded-md z-50">
                {[
                  { id: 1, name: "Riya" },
                  { id: 2, name: "Ankit" },
                  { id: 3, name: "Vikram" },
                  { id: 4, name: "Priya" },
                ].map((user) => (
                  <button
                    key={user.id}
                    className="block w-full px-3 py-2 text-sm text-left hover:bg-gray-50"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleUserAssign(user.id, user.name);
                    }}
                  >
                    {user.name}
                  </button>
                ))}
              </div>
            )}
          </div>

          {selectedUser?.name && (
            <span className="text-xs font-medium text-gray-700">
              {selectedUser.name}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default TaskCard;
