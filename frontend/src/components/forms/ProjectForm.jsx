"use client";
import React, { useState, useEffect } from "react";
import WeekSelect from "../calenders/generateWeekOptions";
import AutoExpandTextarea from "../ui/AutoExpandTextarea";
import { projectSchema } from "@/utils/validation";
import { z } from "zod";
import Swal from "sweetalert2";
import { useRouter } from "next/router";
import Select from "react-select";
import { fetchTechStacks } from "@/utils/api";

const ProjectForm = ({
  initialData = {},
  onSubmit,
  isSubmitting,
  message,
  messageType,
  clearMessage,
  isUpdate = false,
  token
}) => {
  const router = useRouter();
  const [brief, setBrief] = useState("");
  const [techStackInput, setTechStackInput] = useState("");
  const [selectedTechStacks, setSelectedTechStacks] = useState([]);
  const [generatingDescription, setGeneratingDescription] = useState(false);
  const [weeks, setWeeks] = useState(null);
  const [availableTechStacks, setAvailableTechStacks] = useState([]);
  const [loadingTechStacks, setLoadingTechStacks] = useState(true);

  const commissionOptions = [
    { value: "escrow", label: "Platform Escrow (15% commission)" },
    { value: "direct", label: "Direct Deal (0% commission)" },
  ];

  const [formData, setFormData] = useState({
    projectName: "",
    description: "",
    timeline: "",
    minBudget: "",
    maxBudget: "",
    projectType: "fixed-cost",
    status: "draft",
    region: "",
    commissionModel: "escrow", 
  });

  // Load tech stacks from backend
  const loadDropdownData = async () => {
    try {
      setLoadingTechStacks(true);
      const techData = await fetchTechStacks(token);
      console.log('techData ==<<<>>', techData)
      
      if (techData && Array.isArray(techData)) {
        // Extract tech_name from each object if it's an array of objects
        const techNames = techData.map(item => 
          typeof item === 'string' ? item : item.tech_name || item.name || item
        );
        setAvailableTechStacks(techNames);
        
      
      }
    } catch (error) {
      console.error("Error loading tech stacks:", error);
    } finally {
      setLoadingTechStacks(false);
    }
  };

  useEffect(() => {
    loadDropdownData();
  }, [token]);

  // Function to add new tech stack
  const handleTechStackKeyPress = async (e) => {
    if (e.key === "Enter" && techStackInput.trim()) {
      e.preventDefault();
      
      const newTechStack = techStackInput.trim();
      
      // Check if tech stack already selected
      if (selectedTechStacks.includes(newTechStack)) {
        setTechStackInput("");
        return;
      }

      try {
        // Check if tech stack exists in available stacks
        const existsInAvailable = availableTechStacks.some(
          stack => stack.toLowerCase() === newTechStack.toLowerCase()
        );

        if (!existsInAvailable) {
          // API call to add new tech stack to backend
          const res = await fetch("http://localhost:8000/api/new/tech-stack", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              ...(token && { Authorization: `Bearer ${token}` })
            },
            body: JSON.stringify({ tech_name: newTechStack }),
          });

          if (!res.ok) {
            throw new Error("Failed to add new tech stack.");
          }

          const data = await res.json();
          console.log("Tech stack added:", data);

          // Add to available tech stacks
          setAvailableTechStacks(prev => [...prev, newTechStack]);
        }

        // Add to selected stacks
        setSelectedTechStacks(prev => [...prev, newTechStack]);
        setTechStackInput("");

        Swal.fire("Success", "Tech stack added successfully!", "success");
        
      } catch (error) {
        console.error("Error adding tech stack:", error);
        Swal.fire("Error", "Failed to add tech stack. Please try again.", "error");
        
        // Still add to selected stacks even if API fails (for better UX)
        setSelectedTechStacks(prev => [...prev, newTechStack]);
        setTechStackInput("");
      }
    }
  };

  // Function to initialize form data once
  const initializeForm = () => {
    if (initialData) {
      setFormData({
        projectName: initialData.projectName || initialData.project_name || "",
        description: initialData.description || "",
        timeline: parseInt(initialData.timeline) || "",
        minBudget: parseInt(initialData.min_budget) || "",
        maxBudget: initialData.max_budget || "",
        status: initialData.status || "draft",
        region: initialData.region || "",
        projectType: initialData.project_type || "fixed-cost",
        commissionModel: initialData.commissionModel || initialData.commission_model || "escrow", 
      });

      if (Array.isArray(initialData.techStack)) {
        setSelectedTechStacks(initialData.techStack);
      }
    }
  };

  // Load initial data
  useEffect(() => {
    initializeForm();
  }, [initialData?.id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Handle commission model change
  const handleCommissionModelChange = (selectedOption) => {
    setFormData((prev) => ({
      ...prev,
      commissionModel: selectedOption.value,
    }));
  };

  // Function to add tech stack from dropdown
  const handleAddTechStack = (stack) => {
    if (stack && !selectedTechStacks.includes(stack)) {
      setSelectedTechStacks((prev) => [...prev, stack]);
      setTechStackInput("");
    }
  };

  // Function for removing the tech stack
  const handleRemoveTechStack = (stack) => {
    setSelectedTechStacks((prev) => prev.filter((s) => s !== stack));
  };

  // Filter available tech stacks
  const filteredTechStacks = availableTechStacks.filter(
    (stack) =>
      stack.toLowerCase().includes(techStackInput.toLowerCase()) &&
      !selectedTechStacks.includes(stack)
  );

  // Generate project description using AI
  const generatedescription = async (e) => {
    e.preventDefault();
    if (!brief.trim()) {
      clearMessage("Please enter a brief to generate description.", "error");
      return;
    }

    setGeneratingDescription(true);
    clearMessage("Generating description...", "info");

    try {
      const res = await fetch(
        "http://localhost:8000/api/generate-description",
        {
          method: "POST",
          headers: { 
            "Content-Type": "application/json",
            ...(token && { Authorization: `Bearer ${token}` })
          },
          body: JSON.stringify({ brief }),
        }
      );

      const data = await res.json();
      if (data?.response) {
        setFormData((prev) => ({
          ...prev,
          description: data.response.trim(),
        }));
        clearMessage("Description generated successfully!", "success");
      } else {
        throw new Error("Invalid AI response format.");
      }
    } catch (error) {
      clearMessage(`Error generating description: ${error.message}`, "error");
    } finally {
      setGeneratingDescription(false);
    }
  };

  // Handle form submission
  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = { ...formData, techStack: selectedTechStacks };

    try {
      projectSchema.parse(payload);
      onSubmit(payload);
    } catch (error) {
      if (error instanceof z.ZodError) {
        const formattedErrors = error.errors.map(
          (err) => `<li><b>${err.path.join(".")}</b>: ${err.message}</li>`
        );

        Swal.fire({
          icon: "error",
          title: "Validation Error",
          html: `<ul class="text-left">${formattedErrors.join("")}</ul>`,
          confirmButtonColor: "#d33",
          customClass: {
            popup: "text-sm",
          },
        });
      } else {
        Swal.fire("Unexpected Error", "Something went wrong", "error");
      }
    }
  };

  const handleCancel = () => {
    router.back();
  };

  return (
    <section className="bg-white p-8 rounded-2xl shadow-2xl ring-1 ring-gray-200">
      {message && (
        <div
          className={`rounded-lg p-4 mb-6 border-l-4 ${
            messageType === "success"
              ? "bg-green-50 border-green-400 text-green-800"
              : messageType === "error"
              ? "bg-red-50 border-red-400 text-red-800"
              : "bg-blue-50 border-blue-400 text-blue-800"
          }`}
        >
          <div className="flex justify-between items-center">
            <span>{message}</span>
            <button
              onClick={() => clearMessage("", "")}
              className="text-xl leading-none"
            >
              &times;
            </button>
          </div>
        </div>
      )}

      {/* AI Description Generator (only for create mode) */}
      {!isUpdate && (
        <div className="mb-8 p-6">
          <h3 className="text-xl font-semibold mb-4 text-blue-800 flex items-center">
            <svg
              className="w-6 h-6 mr-2 text-blue-600"
              fill="currentColor"
              viewBox="0 0 20 20"
            >
              <path
                fillRule="evenodd"
                d="M6.672 1.911a1.86 1.86 0 011.921-.621A1.86 1.86 0 0110 3.327v14.346a1.86 1.86 0 01-1.407 1.803 1.86 1.86 0 01-1.921-.621l-3.333-5.555a1.86 1.86 0 010-2.394l3.333-5.555zM13.328 1.911a1.86 1.86 0 00-1.921-.621A1.86 1.86 0 0010 3.327v14.346a1.86 1.86 0 001.407 1.803 1.86 1.86 0 001.921-.621l3.333-5.555a1.86 1.86 0 000-2.394l-3.333-5.555z"
                clipRule="evenodd"
              />
            </svg>
            AI-Assist: Generate Project Description
          </h3>

          <AutoExpandTextarea
            name="description"
            value={brief}
            onChange={(e) => setBrief(e.target.value)}
            placeholder="Short project brief here..."
          />
          <button
            onClick={generatedescription}
            disabled={generatingDescription}
            className="mt-4 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-full shadow-md disabled:opacity-50"
          >
            {generatingDescription ? "Generating..." : "Generate Description"}
          </button>
        </div>
      )}

      <div className="">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block mb-2 text-sm font-semibold text-gray-700">
              Project Name <span className="text-red-700">*</span>
            </label>
            <input
              type="text"
              name="projectName"
              className="w-full p-4 border border-gray-300 rounded-xl text-gray-700"
              value={formData.projectName}
              onChange={handleChange}
              placeholder="Enter project name"
              required
            />
          </div>

          <div className="relative">
            <label className="block mb-2 text-sm font-semibold text-gray-700">
              Preferred Tech Stack <span className="text-red-700">*</span>
            </label>
            <input
              type="text"
              className="w-full p-4 border border-gray-300 rounded-xl text-gray-700"
              placeholder={
                loadingTechStacks 
                  ? "Loading tech stacks..." 
                  : "Type tech stack and press Enter to add new"
              }
              value={techStackInput}
              onChange={(e) => setTechStackInput(e.target.value)}
              onKeyDown={handleTechStackKeyPress}
              disabled={loadingTechStacks}
            />

            {techStackInput && filteredTechStacks.length > 0 && (
              <ul className="absolute z-10 bg-white border border-gray-300 rounded-md mt-1 max-h-48 overflow-y-auto shadow-lg w-full">
                {filteredTechStacks.map((stack) => (
                  <li
                    key={stack}
                    onClick={() => handleAddTechStack(stack)}
                    className="px-4 py-2 text-gray-800 cursor-pointer hover:bg-gray-100"
                  >
                    {stack}
                  </li>
                ))}
              </ul>
            )}
            
            <div className="mt-4 flex flex-wrap gap-2">
              {selectedTechStacks.map((stack) => (
                <span
                  key={stack}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full border bg-gray-100 text-gray-800"
                >
                  <span>{stack}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveTechStack(stack)}
                    className="text-gray-500 hover:text-gray-700"
                  >
                    &times;
                  </button>
                </span>
              ))}
            </div>
            
            {loadingTechStacks && (
              <p className="text-sm text-gray-500 mt-2">Loading tech stacks...</p>
            )}
          </div>

          <div className="md:col-span-2">
            <label className="block mb-2 text-sm font-semibold text-gray-700">
              Project Description <span className="text-red-700">*</span>
            </label>
            <AutoExpandTextarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Enter project description..."
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Select Commission Model <span className="text-red-700">*</span>
            </label>
            <Select
              instanceId="commission-model"
              className="text-gray-700"
              options={commissionOptions}
              value={commissionOptions.find(
                (opt) => opt.value === formData.commissionModel
              )}
              onChange={handleCommissionModelChange}
              placeholder="Select commission model..."
              styles={{
                control: (provided) => ({
                  ...provided,
                  padding: '8px',
                  borderRadius: '12px',
                  border: '1px solid #d1d5db',
                  fontSize: '16px',
                }),
                option: (provided, state) => ({
                  ...provided,
                  backgroundColor: state.isHovered ? '#f3f4f6' : 'white',
                  color: '#374151',
                }),
              }}
            />
          </div>

          <div>
            <label className="block mb-2 text-sm font-semibold text-gray-700">
              Timeline (in weeks) <span className="text-red-700">*</span>
            </label>
            <WeekSelect
              selectedWeek={formData.timeline}
              onChange={(value) =>
                setFormData((prev) => ({ ...prev, timeline: value }))
              }
            />
          </div>

          <div>
            <label className="block mb-2 text-sm font-semibold text-gray-700">
              Project Status <span className="text-red-700">*</span>
            </label>
            <select
              name="status"
              className="w-full p-4 border border-gray-300 rounded-xl text-gray-700"
              value={formData.status}
              onChange={handleChange}
            >
              <option value="draft">Draft</option>
              <option value="active">Active</option>
              <option value="paused">Paused</option>
              <option value="under_review">Under Review</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
              <option value="archived">Archived</option>
            </select>
          </div>

          <div>
            <label className="block mb-2 text-sm font-semibold text-gray-700">
              Minimum Project Value ($) <span className="text-red-700">*</span>
            </label>
            <input
              type="number"
              name="minBudget"
              className="w-full p-4 border border-gray-300 rounded-xl text-gray-700"
              placeholder="Minimum $5000"
              min="5000"
              value={formData.minBudget || ""}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <label className="block mb-2 text-sm font-semibold text-gray-700">
              Maximum Project Value ($) <span className="text-red-700">*</span>
            </label>
            <input
              type="text"
              name="maxBudget"
              className="w-full p-4 border border-gray-300 rounded-xl text-gray-700"
              placeholder="Maximum $10000"
              min="5000"
              value={formData.maxBudget || ""}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <label className="block mb-2 text-sm font-semibold text-gray-700">
              Project Type <span className="text-red-700">*</span>
            </label>
            <select
              name="projectType"
              className="w-full p-4 border border-gray-300 rounded-xl text-gray-700"
              value={formData.projectType || "fixed-cost"}
              onChange={handleChange}
              required
            >
              <option value="fixed-cost">Fixed-Cost Project</option>
              <option value="hourly-resource">Hourly Resource Contract</option>
            </select>
          </div>

          <div>
            <label className="block mb-2 text-sm font-semibold text-gray-700">
              Region <span className="text-red-700">*</span>
            </label>
            <input
              type="text"
              name="region"
              className="w-full p-4 border border-gray-300 rounded-xl text-gray-700"
              placeholder="e.g. India or Remote"
              value={formData.region}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="mt-8 flex justify-end space-x-4">
          {/* Cancel Button */}
          <button
            type="button"
            onClick={handleCancel}
            className="bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-8 rounded-full shadow-lg transition-colors duration-200"
          >
            Cancel
          </button>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting || generatingDescription}
            onClick={handleSubmit}
            className={`font-bold py-3 px-8 rounded-full shadow-lg disabled:opacity-50 transition-colors duration-200 ${
              isUpdate
                ? "bg-indigo-600 hover:bg-indigo-700 text-white"
                : "bg-green-600 hover:bg-green-700 text-white"
            }`}
          >
            {isSubmitting
              ? isUpdate
                ? "Updating..."
                : "Posting..."
              : isUpdate
              ? "Update Project"
              : "Post Your Project"}
          </button>
        </div>
      </div>
    </section>
  );
};

export default ProjectForm;