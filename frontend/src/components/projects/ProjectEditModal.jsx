import React, { useState, useEffect } from "react";
import Modal from "@/components/ui/Modal.jsx";
import Swal from "sweetalert2";
import { Edit, X, Loader2 } from "lucide-react";
import TextareaField from "../ui/TextareaField";
import InputField from "../ui/InputField";

const ProjectEditModal = ({
  showModal,
  onClose,
  project,
  onProjectUpdated,
}) => {
  const [formData, setFormData] = useState({
    project_name: "",
    description: "",
    budget: "",
    timeline: "",
    tech_stack: "",
    requirements: "",
    status: "Pending",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionError, setSubmissionError] = useState(null);

  useEffect(() => {
    if (project) {
      setFormData({
        project_name: project.project_name || "",
        description: project.description || "",
        budget: project.budget || "",
        timeline: project.timeline ? project.timeline.split("T")[0] : "",
        tech_stack: project.tech_stack?.join(", ") || "",
        requirements: project.requirements || "",
        status: project.status || "Pending",
      });
    }
  }, [project]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmissionError(null);

    const token = localStorage.getItem("token");
    if (!token) {
      setSubmissionError("Authentication token not found.");
      setIsSubmitting(false);
      return;
    }

    try {
      const payload = {
        ...formData,
        budget: parseFloat(formData.budget),
        tech_stack: formData.tech_stack
          .split(",")
          .map((tech) => tech.trim())
          .filter(Boolean),
      };

      const response = await fetch(
        `http://localhost:8000/api/projects/${project.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || data.message || "Failed to update project."
        );
      }

      Swal.fire({
        icon: "success",
        title: "Project Updated!",
        text: "Project details have been successfully updated.",
        background: "#1f2937",
        color: "#f3f4f6",
        confirmButtonColor: "#6366f1",
      });

      onProjectUpdated(data);
      onClose();
    } catch (err) {
      console.error("Update error:", err);
      Swal.fire({
        icon: "error",
        title: "Update Failed",
        text: err.message,
        background: "#1f2937",
        color: "#f3f4f6",
        confirmButtonColor: "#6366f1",
      });
      setSubmissionError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal isOpen={showModal} onClose={onClose}>
      <div className="relative bg-white rounded-2xl shadow-xl max-w-3xl w-full mx-auto overflow-hidden border border-gray-200">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-indigo-50 to-white flex justify-between items-center">
          <h2 className="text-2xl font-semibold text-gray-800 flex items-center">
            <Edit className="mr-2 w-5 h-5 text-indigo-600" />
            Edit Project Details
          </h2>
          <button onClick={onClose}>
            <X className="w-5 h-5 text-gray-500 hover:text-red-500 transition" />
          </button>
        </div>

        {/* Form Body */}
        <div className="p-6 space-y-6 bg-white">
          <form onSubmit={handleSubmit} className="space-y-6">
            <InputField
              label="Project Name"
              name="project_name"
              value={formData.project_name}
              onChange={handleInputChange}
              required
              variant="modern"
            />

            <TextareaField
              label="Description"
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              required
              variant="modern"
              rows={8}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <InputField
                label="Budget"
                name="budget"
                type="number"
                value={formData.budget}
                onChange={handleInputChange}
                required
                variant="modern"
                startAdornment={<span className="text-gray-500">$</span>}
              />
              <InputField
                label="timeline"
                name="timeline"
                type="date"
                value={formData.timeline}
                onChange={handleInputChange}
                required
                variant="modern"
              />
            </div>

            <InputField
              label="Technology Stack (comma-separated)"
              name="tech_stack"
              value={formData.tech_stack}
              onChange={handleInputChange}
              placeholder="e.g., React, Django, PostgreSQL"
              variant="modern"
            />

            <hr className="border-t border-gray-200 my-4" />

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Status
              </label>
              <select
                name="status"
                value={formData.status}
                onChange={handleInputChange}
                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 bg-white text-gray-900 shadow-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
              >
                {["Pending", "Active", "Completed", "Cancelled", "On Hold"].map(
                  (status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  )
                )}
              </select>
            </div>

            {submissionError && (
              <div className="p-3 bg-red-100 text-red-700 rounded-lg text-sm">
                {submissionError}
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 bg-red-500 text-white rounded-lg hover:bg-red-600 transition font-medium flex items-center shadow-sm hover:shadow-md disabled:opacity-70"
                disabled={isSubmitting}
              >
                <X className="w-4 h-4 mr-2" />
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 flex items-center transition font-medium shadow-sm hover:shadow-md disabled:opacity-70"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" />
                    Updating...
                  </>
                ) : (
                  <>
                    <Edit className="w-4 h-4 mr-2" />
                    Update Project
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Modal>
  );
};

export default ProjectEditModal;
