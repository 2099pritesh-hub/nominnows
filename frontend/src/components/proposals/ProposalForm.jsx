'use client';

import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import Swal from 'sweetalert2';
import { useRouter } from "next/router";
import { AlertCircle, ClockIcon, Send, Lightbulb } from 'lucide-react';
import Modal from '../ui/Modal';
import Editor from '../editor/Editor';
import RichTextEditor from '../editor/RichTextEditor';

const ProposalForm = ({ proposalData = {}, project, showProposalModal, setShowProposalModal }) => {
  const router = useRouter();
  const [proposalApproach, setProposalApproach] = useState(
    proposalData.approach || '<p>Write your proposal approach here...</p>'
  );
  const [loading, setLoading] = useState({ generating: false, submitting: false });
  const [error, setError] = useState(null);

  useEffect(() => {
    if (proposalData.approach && proposalData.approach !== proposalApproach) {
      setProposalApproach(proposalData.approach);
    }
  }, [proposalData.approach]);

  // 🔹 Generate Proposal Using AI
  const handleGenerateWithAI = async () => {
    if (!project) return setError('Project data not loaded.');

    setLoading(prev => ({ ...prev, generating: true }));
    setError(null);

    try {
      const res = await fetch('http://localhost:8000/api/generate-proposal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ project }),
      });

      const contentType = res.headers.get('content-type');
      const data = contentType.includes('application/json') ? await res.json() : null;

      if (res.ok && data?.proposal) {
        setProposalApproach(data.proposal);
      } else {
        setError('Failed to generate proposal from AI.');
      }
    } catch (err) {
      setError(err.message || 'Something went wrong during generation.');
    } finally {
      setLoading(prev => ({ ...prev, generating: false }));
    }
  };

  // 🔹 Submit Proposal
  const handleSubmitProposal = async () => {
    const token = localStorage.getItem('token');
    if (!token || !project?.id) return;

    setLoading(prev => ({ ...prev, submitting: true }));
    setError(null);

    try {
      const res = await fetch(`http://localhost:8000/api/proposals/${project.id}/submit-proposal`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ content: proposalApproach }),
      });

      const result = await res.json();
      console.log('result ==<<<>>', result)

      if (res.status === 400) {
        Swal.fire({
          icon: 'error',
          title: 'Submission Failed',
          text: result.detail || 'Failed to submit proposal.',
        });
        return;
      }

      Swal.fire({
        icon: 'success',
        title: 'Proposal Submitted!',
        text: 'Your proposal has been submitted successfully.',
        confirmButtonColor: '#6366F1',
      }).then(() => {
        setShowProposalModal(false);
        window.location.reload();
      });
       // ✅ Success popup with countdown and auto redirect
            let countdown = 5; // seconds
            let timerInterval;
      
            Swal.fire({
              icon: "success",
              title: `Proposal Submitted!!`,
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
              router.push("/proposals");
            });

    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: err.message || 'An error occurred while submitting.',
      });
    } finally {
      setLoading(prev => ({ ...prev, submitting: false }));
    }
  };

  return (
    <Modal
      isOpen={showProposalModal}
      onClose={() => setShowProposalModal(false)}
      title="Submit Project Proposal"
      size="xl"
    >
      <div className="space-y-8 p-6 bg-gray-50 rounded-lg">
        {error && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-start shadow-sm">
            <AlertCircle className="w-5 h-5 text-red-600 mr-3 mt-0.5" />
            <p className="text-red-700 font-medium">{error}</p>
          </div>
        )}

        <div className="flex justify-between items-center pb-4 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900">AI-Generated Proposal Draft</h2>
          <button
            onClick={handleGenerateWithAI}
            disabled={loading.generating}
            className={`px-5 py-2.5 bg-sky-600 text-white font-semibold rounded-lg shadow-md hover:bg-sky-700 flex items-center space-x-2 ${loading.generating ? 'opacity-60 cursor-not-allowed' : ''}`}
          >
            {loading.generating ? (
              <>
                <ClockIcon className="w-5 h-5 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Lightbulb className="w-5 h-5" />
                Generate with AI
              </>
            )}
          </button>
        </div>

        <section className="p-6 bg-white rounded-xl shadow-lg border border-gray-100">
          <label className="block text-lg font-semibold text-gray-700 mb-2">Proposal Content</label>
          <RichTextEditor 
        data={proposalApproach} 
        onChange={setProposalApproach} 
      />
        </section>

        <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
          <button
            onClick={() => setShowProposalModal(false)}
            className="px-6 py-2.5 border border-gray-300 rounded-lg text-base font-medium text-gray-700 hover:bg-gray-50"
            disabled={loading.submitting || loading.generating}
          >
            Cancel
          </button>
          <button
            onClick={handleSubmitProposal}
            disabled={loading.submitting}
            className={`px-6 py-2.5 rounded-lg text-base font-medium text-white bg-indigo-600 hover:bg-indigo-700 flex items-center space-x-2 ${loading.submitting ? 'opacity-60 cursor-not-allowed' : ''}`}
          >
            {loading.submitting ? (
              <>
                <ClockIcon className="w-5 h-5 animate-spin" />
                Submitting...
              </>
            ) : (
              <>
                <Send className="w-5 h-5" />
                Submit Proposal
              </>
            )}
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default ProposalForm;
