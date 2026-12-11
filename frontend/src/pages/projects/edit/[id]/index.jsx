"use client";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/router";
import Sidebar from "@/components/sidebar/Sidebar";
import Header from "@/components/header/Header";
import ProjectForm from "@/components/forms/ProjectForm";
import { fetchProjectDetails } from "@/utils/api";
import Swal from "sweetalert2";
const UpdateProject = () => {
  const router = useRouter();
  const { id } = router.query;

  const [roleId, setRoleId] = useState(null);
  const [token, setToken] = useState("");
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updatingProject, setUpdatingProject] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    const storedRoleId = parseInt(localStorage.getItem("role_id"), 10);
    setToken(storedToken);
    setRoleId(storedRoleId);

    const loadProject = async () => {
      try {
        if (id && storedToken) {
          const data = await fetchProjectDetails(id, storedToken);
          console.log("Loaded project data ==>>", data);
          setProject(data);
        }
      } catch (err) {
        setMessage(err.message || "Failed to load project.");
        setMessageType("error");
      } finally {
        setLoading(false);
      }
    };

    loadProject();
  }, [id]);

  const handleClearMessage = (msg = "", type = "") => {
    setMessage(msg);
    setMessageType(type);
  };

  //   function for update project
  const handleUpdateProject = async (formDataFromForm) => {
    if (roleId !== 1) {
      Swal.fire({
        icon: "error",
        title: "Permission Denied",
        text: "You do not have permission to update projects.",
      });
      return;
    }

    const parsedMinBudget = parseFloat(formDataFromForm.minBudget);
    const parsedMaxBudget = parseFloat(formDataFromForm.maxBudget);

    // Validate minimum budget
    if (isNaN(parsedMinBudget) || parsedMinBudget < 5000) {
      Swal.fire({
        icon: "warning",
        title: "Invalid Budget",
        text: "Minimum project value must be at least $5,000.",
      });
      return;
    }

    // Validate maximum budget
    if (isNaN(parsedMaxBudget) || parsedMaxBudget <= parsedMinBudget) {
      Swal.fire({
        icon: "warning",
        title: "Invalid Budget Range",
        text: "Maximum budget must be greater than minimum budget.",
      });
      return;
    }

    if (
      !formDataFromForm.projectName ||
      !formDataFromForm.description ||
      !formDataFromForm.timeline ||
      formDataFromForm.techStack.length === 0
    ) {
      Swal.fire({
        icon: "warning",
        title: "Incomplete Data",
        text: "Please fill in all required project details.",
      });
      return;
    }

    setUpdatingProject(true);

    try {
      const response = await fetch(
        `http://localhost:8000/api/projects-updated/${id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(formDataFromForm),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        Swal.fire({
          icon: "error",
          title: "Update Failed",
          text: result.message || "Unknown error occurred while updating.",
        });
        return;
      }

      Swal.fire({
        icon: "success",
        title: "Success",
        text: "Project updated successfully!",
        confirmButtonText: "Go to Projects",
      }).then(() => {
        router.push("/projects"); 
      });
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: error.message,
      });
    } finally {
      setUpdatingProject(false);
    }
  };

  // UI States
  if (loading) {
    return (
      <div className="flex flex-col lg:flex-row min-h-screen bg-gradient-to-br from-gray-100 via-white to-blue-100">
        <aside className="bg-gray-900 text-white w-full lg:w-64 p-6 flex flex-col shadow-lg">
          <Sidebar roleId={roleId} />
        </aside>
        <div className="flex-1">
          <Header title="Update Project" />
          <main className="p-6 space-y-6">
            <p>Loading project data...</p>
          </main>
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="flex flex-col lg:flex-row min-h-screen bg-gradient-to-br from-gray-100 via-white to-blue-100">
        <aside className="bg-gray-900 text-white w-full lg:w-64 p-6 flex flex-col shadow-lg">
          <Sidebar roleId={roleId} />
        </aside>
        <div className="flex-1">
          <Header title="Update Project" />
          <main className="p-6 space-y-6">
            <div
              className={`p-3 mb-4 rounded-md text-white ${
                messageType === "error" ? "bg-red-500" : "bg-gray-500"
              }`}
            >
              {message || "Project not found or failed to load."}
            </div>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col lg:flex-row min-h-screen bg-gradient-to-br from-gray-100 via-white to-blue-100">
      <aside className="bg-gray-900 text-white w-full lg:w-64 p-6 flex flex-col shadow-lg">
        <Sidebar roleId={roleId} />
      </aside>

      <div className="flex-1">
        <Header title={`Update Project: ${project.projectName || ""}`} />
        <main className="p-6 space-y-6">
          <ProjectForm
            onSubmit={handleUpdateProject}
            initialData={project}
            isSubmitting={updatingProject}
            message={message}
            messageType={messageType}
            clearMessage={handleClearMessage}
            isUpdate={true}
            submitButtonText="Update Project"
            token={token}
          />
        </main>
      </div>
    </div>
  );
};

export default UpdateProject;
