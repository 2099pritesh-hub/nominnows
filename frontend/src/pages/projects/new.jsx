// pages/ProjectCreationPage.jsx
"use client";
import React, { useState, useEffect } from "react";
import Sidebar from "@/components/sidebar/Sidebar";
import Header from "@/components/header/Header";
import ProjectForm from "@/components/forms/ProjectForm";
import Swal from "sweetalert2";
import { useRouter } from "next/router";
const ProjectCreationPage = () => {
  const router = useRouter();
  const [roleId, setRoleId] = useState(null);
  const [token, setToken] = useState("");

  const [postingProject, setPostingProject] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    const storedRoleId = parseInt(localStorage.getItem("role_id"), 10);
    setToken(storedToken);
    setRoleId(storedRoleId);
  }, []);

  const handleClearMessage = (msg = "", type = "") => {
    setMessage(msg);
    setMessageType(type);
  };

  // function for post the project
  const handlePostProject = async (formDataFromForm) => {
    const parsedMin = parseFloat(formDataFromForm.minBudget);
    const parsedMax = parseFloat(formDataFromForm.maxBudget);

    if (roleId !== 1) {
      handleClearMessage("Only verified companies can post projects.", "error");
      return;
    }

    if (isNaN(parsedMin) || parsedMin < 5000) {
      handleClearMessage("Minimum project value must be $5,000.", "error");
      return;
    }

    if (isNaN(parsedMax) || parsedMax < parsedMin) {
      handleClearMessage(
        "Maximum budget must be at least equal to the minimum.",
        "error"
      );
      return;
    }
    if (
      !formDataFromForm.projectName ||
      formDataFromForm.techStack.length === 0 ||
      !formDataFromForm.description ||
      !formDataFromForm.timeline
    ) {
      handleClearMessage(
        "Please fill in all required project details.",
        "error"
      );
      return;
    }

    setPostingProject(true);
    handleClearMessage("Creating project...", "info");

    try {
      const response = await fetch("http://localhost:8000/api/post-project", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formDataFromForm),
      });

      const result = await response.json();

      if (!response.ok) {
        handleClearMessage(
          `Error creating project: ${result.message || "Unknown error"}`,
          "error"
        );
        return;
      }

      handleClearMessage("Project created successfully!", "success");

      // ✅ Success popup with countdown and auto redirect
      let countdown = 5; // seconds
      let timerInterval;

      Swal.fire({
        icon: "success",
        title: `Project Posted  successfully!`,
        html: `Redirecting in <strong>${countdown}</strong> seconds`,
        toast: true,
        position: "top-end",
        timer: countdown * 1000,
        timerProgressBar: true,
        showConfirmButton: false,
        willOpen: () => {
          const content = Swal.getHtmlContainer();
          timerInterval = setInterval(() => {
            countdown -= 1;
            if (content)
              content.querySelector("strong").textContent = countdown;
          }, 1000);
        },
        willClose: () => {
          clearInterval(timerInterval);
        },
      }).then(() => {
        router.push("/projects");
      });
    } catch (error) {
      handleClearMessage(`Error: ${error.message}`, "error");
    } finally {
      setPostingProject(false);
    }
  };

  return (
    <div className="flex flex-col lg:flex-row min-h-screen bg-gradient-to-br from-gray-100 via-white to-blue-100">
      <aside className="bg-gray-900 text-white w-full lg:w-64 p-6 flex flex-col shadow-lg">
        <Sidebar />
      </aside>

      <div className="flex-1">
        <Header title="Post Your Project" />
        <main className="p-6 space-y-6">
          <ProjectForm
            onSubmit={handlePostProject}
            isSubmitting={postingProject}
            message={message}
            messageType={messageType}
            clearMessage={handleClearMessage}
            isUpdate={false}
            token={token}
          />
        </main>
      </div>
    </div>
  );
};

export default ProjectCreationPage;
