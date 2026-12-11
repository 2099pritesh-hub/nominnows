import React from 'react';
import { Trash2, Settings } from 'lucide-react';
import Swal from 'sweetalert2';

const ProjectSettings = ({ project, setProject, onDeleteProject }) => {
  // ✅ Handle status change
  const handleStatusChange = async (e) => {
    const newStatus = e.target.value;
    const token = localStorage.getItem("token");

    try {
      const response = await fetch(`http://localhost:8000/api/projects/${project.id}/status`, {
        method: "put",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });

      const result = await response.json();
      console.log("🔁 Status update response:", result);

      if (!response.ok) {
        throw new Error(result.detail || result.error || "Failed to update project status");
      }

      setProject((prev) => ({ ...prev, status: newStatus }));

      Swal.fire({
        icon: "success",
        title: "Project Status Updated",
        text: `Status changed to "${newStatus}" successfully!`,
      });
    } catch (err) {
      console.error("❌ Error updating status:", err.message);
      Swal.fire({
        icon: "error",
        title: "Failed to Update Status",
        text: err.message,
      });
    }
  };

  // ✅ Confirm delete
  const confirmDelete = () => {
    Swal.fire({
      title: 'Are you sure?',
      text: "You won't be able to revert this!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#EF4444',
      cancelButtonColor: '#6B7280',
      confirmButtonText: 'Yes, delete it!',
    }).then((result) => {
      if (result.isConfirmed) {
        onDeleteProject(project.id);
      }
    });
  };

  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-bold text-gray-800 flex items-center">
        <Settings className="w-6 h-6 mr-2 text-gray-700" />
        Project Settings
      </h2>

        {/* Project Status */}
      <div className="p-5 bg-gray-50 rounded-lg border border-gray-200 shadow-sm">
        <label htmlFor="project-status" className="block text-lg font-medium text-gray-700 mb-2">
          Project Status
        </label>
        <select
          id="project-status"
          className="w-full md:w-80 border-gray-300 rounded-lg shadow-sm px-4 py-2.5 text-gray-800 focus:ring-indigo-500 focus:border-indigo-500 transition duration-150 ease-in-out"
          value={project.status || "draft"}
          onChange={handleStatusChange}
        >
          <option value="draft">Draft</option>
          <option value="active">Active</option>
          <option value="hired">Hired</option>
          <option value="completed">Completed</option>
          <option value="archived">Archived</option>

          {/* 🔽 Additional Statuses */}
          <option value="paused">Paused</option>
          <option value="cancelled">Cancelled</option>
          <option value="under_review">Under Review</option>
        </select>
      </div>

      {/* Project Visibility */}
      <div className="p-5 bg-gray-50 rounded-lg border border-gray-200 shadow-sm">
        <label className="block text-lg font-medium text-gray-700 mb-3">Project Visibility</label>
        <div className="space-y-3">
          <label className="flex items-center text-gray-700 cursor-pointer">
            <input
              type="radio"
              name="visibility"
              className="h-5 w-5 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded-full"
              defaultChecked
            />
            <span className="ml-3 text-base">Visible to team members only</span>
          </label>
          <label className="flex items-center text-gray-700 cursor-pointer">
            <input
              type="radio"
              name="visibility"
              className="h-5 w-5 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded-full"
            />
            <span className="ml-3 text-base">Visible to all company members</span>
          </label>
        </div>
      </div>

      {/* Delete Project */}
      <div className="pt-6 border-t border-gray-200 flex flex-col items-start p-5 bg-red-50 rounded-lg border border-red-200 shadow-sm">
        <button
          onClick={confirmDelete}
          className="px-6 py-2.5 bg-red-600 text-white rounded-lg hover:bg-red-700 transition duration-300 ease-in-out flex items-center font-medium shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
        >
          <Trash2 className="w-5 h-5 mr-2" />
          Delete Project
        </button>
        <p className="text-sm text-red-700 mt-3">
          <strong>Warning:</strong> This action is irreversible. All associated data will be permanently removed.
        </p>
      </div>
    </div>
  );
};

export default ProjectSettings;
