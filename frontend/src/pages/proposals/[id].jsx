"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { Loader2 } from "lucide-react";
import Swal from "sweetalert2";

import { fetchProposalById, fetchAgencyContact } from "@/utils/api";

import Header from "@/components/header/Header";
import Sidebar from "@/components/sidebar/Sidebar";

import ProposalHeader from "@/components/proposals/ProposalHeader";
import ProposalStepper from "@/components/proposals/ProposalStepper";
import ProposalMetadata from "@/components/proposals/ProposalMetadata";
import ProposalContent from "@/components/proposals/ProposalContent";
import ProposalWorkflowStep from "@/components/proposals/ProposalWorkflowStep";
import ProposalModal from "@/components/proposals/ProposalModal";

import AgencyProposalView from "@/components/proposals/views/AgencyProposalView";
import CompanyProposalView from "@/components/proposals/views/CompanyProposalView";
import AdminProposalView from "@/components/proposals/views/AdminProposalView";
import GenerateWorkflowSteps from "@/components/proposals/GenerateWorkflowSteps";

const ProposalDetail = () => {
  const router = useRouter();
  const { id } = router.query;

  const [proposal, setProposal] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [roleId, setRoleId] = useState(null);
  const [currentStep, setCurrentStep] = useState(1);
  const [negotiationHistory, setNegotiationHistory] = useState([]);

  const [showDetailedProposalModal, setShowDetailedProposalModal] =
    useState(false);
  const [isDetailedProposalUpdate, setIsDetailedProposalUpdate] =
    useState(false);
  const [isSavingDetailedProposal, setIsSavingDetailedProposal] =
    useState(false);
  const [detailedProposalError, setDetailedProposalError] = useState(null);
  const [milestones, setMilestones] = useState([]);

  const [workflowSteps, setWorkflowSteps] = useState(
    GenerateWorkflowSteps("Submitted")
  );

  useEffect(() => {
    if (!router.isReady) return;

    
    const token = localStorage.getItem("token");
    // If no id is present, redirect to dashboard
    if (!id || !token) {
      router.push('/dashboard');
      return;
    }
    const storedRole = parseInt(localStorage.getItem("role_id"), 10);
    setRoleId(storedRole);

    const loadProposal = async () => {
      try {
        const data = await fetchProposalById(token, id);
        setProposal(data);

        // Map proposal status to currentStep based on the GenerateWorkflowSteps order
        if (data.status === "applied") {
          setCurrentStep(1);
        } else if (data.status === "Shortlisted") {
          setCurrentStep(2);
        } else if (data.status === "detailed_requested") {
          setCurrentStep(3);
        } else if (data.status === "detailed_submitted") {
          setCurrentStep(4);
        } else if (data.status === "Accepted") {
          setCurrentStep(5);
        } else if (data.status === "Hired") {
          setCurrentStep(6);
        } else if (data.status === "Rejected") {
          setCurrentStep(7);
        } 
        setWorkflowSteps(GenerateWorkflowSteps(data.status));
      } catch (err) {
        console.error("Failed to fetch proposal:", err);
        setError("Could not load proposal.");
      } finally {
        setLoading(false);
      }
    };

    if (token && id) loadProposal();
  }, [id]); 


  // function for update proposal status
  const handleStatusUpdate = async (newStatus) => {
    const token = localStorage.getItem("token");
    if (!token || !proposal?.id)
      return Swal.fire("Error", "Missing token or proposal ID.", "error");

    const confirm = await Swal.fire({
      title: `Change proposal status to '${newStatus}'?`,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: `Yes, ${newStatus}`,
    });

    if (!confirm.isConfirmed) return;

    try {
      const response = await fetch(
        `http://localhost:8000/api/proposals/${proposal.id}/status`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status: newStatus }),
        }
      );

      const updated = await response.json();
      if (!response.ok)
        throw new Error(updated.detail || "Could not update status");

      if (updated.status === 200) {
        Swal.fire("Success", `Status updated to '${newStatus}'`, "success").then(() => {
          window.location.reload();
        });
      }
    } catch (error) {
      Swal.fire("Error", error.message || "Failed to update status", "error");
    }
  };

  const handleSubmitDetailedProposal = async (content) => {
    if (!content || content === "<p></p>") {
      setDetailedProposalError("Please provide detailed proposal content");
      return;
    }

    setIsSavingDetailedProposal(true);
    setDetailedProposalError(null);
    const token = localStorage.getItem("token");

    try {
      const response = await fetch(
        `http://localhost:8000/api/proposals/${proposal.id}/detailed`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ content, milestones }),
        }
      );

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Submission failed");

      setProposal((prev) => ({ ...prev, detailed_content: content }));
      setCurrentStep(4);
      setShowDetailedProposalModal(false);
      Swal.fire(
        "Success!",
        "Detailed proposal submitted successfully.",
        "success"
      );
    } catch (err) {
      setDetailedProposalError(err.message);
    } finally {
      setIsSavingDetailedProposal(false);
    }
  };

  const handleRequestChanges = async (changesRequested) => {
    const token = localStorage.getItem("token");
    setIsSavingDetailedProposal(true);

    try {
      const response = await fetch(
        `http://localhost:8000/api/proposals/${proposal.id}/request-changes`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ changes: changesRequested }),
        }
      );

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Request failed");

      setNegotiationHistory((prev) => [
        ...prev,
        {
          version: `v1.${prev.length + 1}`,
          date: new Date().toISOString(),
          changes: changesRequested,
          by: roleId === 1 ? "Company" : "Agency",
        },
      ]);

      Swal.fire("Success", "Change request sent.", "success");
    } catch (err) {
      Swal.fire("Error", err.message, "error");
    } finally {
      setIsSavingDetailedProposal(false);
    }
  };

  const handleRequestContact = async () => {
    const token = localStorage.getItem("token");
    const userId = proposal?.created_by;

    try {
      const user = await fetchAgencyContact(token, userId);
      Swal.fire({
        title: "Agency Contact Info",
        html: `
          <p><strong>Name:</strong> ${user.name}</p>
          <p><strong>Email:</strong> <a href="mailto:${user.email}">${
          user.email
        }</a></p>
          <p><strong>Phone Number:</strong> ${user.phone_number || "N/A"}</p>
        `,
      });
    } catch (err) {
      Swal.fire("Error", err.message || "Failed to fetch contact", "error");
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-50">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-screen items-center justify-center text-red-600">
        {error}
      </div>
    );
  }

  return (
    <div className="h-screen flex overflow-hidden bg-gray-100">
      <div className="lg:hidden fixed top-4 left-4 z-50">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="text-white bg-gray-800 p-2 rounded"
        >
          ☰
        </button>
      </div>

      {/* Sidebar */}
      <aside
        className={`bg-gray-900 text-white w-64 fixed z-40 inset-y-0 left-0 transform lg:translate-x-0 transition-transform duration-200 ease-in-out ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        } lg:relative lg:flex lg:flex-shrink-0`}
      >
        <Sidebar />
      </aside>

      {/* Fixed Header */}
      <header className="fixed top-0 left-0 lg:left-64 right-0 z-20 bg-white shadow h-16">
        <Header title={<span className="hidden sm:inline">Dashboard</span>} />
      </header>

      <main className="flex-1 overflow-y-auto pt-20 px-4 sm:px-6 lg:px-8 bg-gray-100">
        <div className="p-6 flex-1 overflow-y-auto">
          <div className="bg-white rounded-xl shadow-md p-6 space-y-6 border border-gray-200">
            <ProposalHeader title="Proposal Details" proposal={proposal} />
            <ProposalStepper
              workflowSteps={workflowSteps}
              currentStep={currentStep}
            />
            
            <ProposalMetadata proposal={proposal} />
            <ProposalContent proposal={proposal} />

            {roleId === 1 && (
              <CompanyProposalView
                proposal={proposal}
                handleStatusUpdate={handleStatusUpdate}
                handleRequestChanges={handleRequestChanges}
                handleRequestContact={handleRequestContact}
              />
            )}

            {roleId === 2 && (
              <AgencyProposalView
                proposal={proposal}
                handleStatusUpdate={handleStatusUpdate}
                setShowDetailedProposalModal={setShowDetailedProposalModal}
                setIsDetailedProposalUpdate={setIsDetailedProposalUpdate}
              />
            )}

            {roleId === 0 || roleId === 9 ? <AdminProposalView /> : null}
          </div>

        </div>
      </main>

      <ProposalModal
        showModal={showDetailedProposalModal}
        proposalId={proposal?.id}
        projectId={proposal?.project_id}
        onClose={() => setShowDetailedProposalModal(false)}
        initialContent={
          proposal?.detailed_content ||
          proposal?.content ||
          "<p>Write your detailed proposal, including milestones and cost breakdown...</p>"
        }
        isSaving={isSavingDetailedProposal}
        isUpdateMode={isDetailedProposalUpdate}
        title={
          isDetailedProposalUpdate
            ? "Update Detailed Proposal"
            : "Submit Detailed Proposal"
        }
        onSubmit={handleSubmitDetailedProposal}
      />
    </div>
  );
};

export default ProposalDetail;
