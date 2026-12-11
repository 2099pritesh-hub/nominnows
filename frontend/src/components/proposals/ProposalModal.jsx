import React, { useState, useEffect } from 'react';
import { AlertCircle, Clock, Send, Lightbulb, Sparkles, FileText, DollarSign } from 'lucide-react';
import Modal from '../ui/Modal';
import Swal from 'sweetalert2';
import { useRouter } from 'next/router';
import { fetchProjectDetails } from '@/utils/api';
import RichTextEditor from '../editor/RichTextEditor';
import WeekSelect from "../calenders/generateWeekOptions";

const ProposalModal = ({
  showModal,
  proposalId,
  projectId,
  onClose,
  isSaving,
  isUpdateMode,
  title,
  initialContent,
  initialCost,
  initialTimeline,
  currentProposalStatus,
  onProposalContentSubmitSuccess,
}) => {
  const [proposalData, setProposalData] = useState({
    approach: initialContent?.trim() || '<p>Write your proposal content here...</p>',
    cost: initialCost || '',
    timeline: initialTimeline || '',
  });

  const [isGenerating, setIsGenerating] = useState(false);
  const [localError, setLocalError] = useState(null);
  const [submissionError, setSubmissionError] = useState(null);
  const [project, setProject] = useState(null);
  const router = useRouter();

  const handleEditorChange = (newContent) => {
    setProposalData(prev => ({ ...prev, approach: newContent }));
    // Clear errors when user starts editing
    if (localError) setLocalError(null);
    if (submissionError) setSubmissionError(null);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setProposalData(prev => ({ ...prev, [name]: value }));
    // Clear errors when user starts editing
    if (localError) setLocalError(null);
  };

  const handleCancel = () => {
    const hasChanges = JSON.stringify(proposalData) !== JSON.stringify({
      approach: initialContent?.trim() || '<p>Write your proposal content here...</p>',
      cost: initialCost || '',
      timeline: initialTimeline || '',
    });

    if (hasChanges) {
      Swal.fire({
        title: "Discard changes?",
        text: "Your unsaved changes will be lost.",
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Yes, discard",
        confirmButtonColor: "#ef4444",
        cancelButtonText: "Continue editing",
      }).then((result) => {
        if (result.isConfirmed) {
          onClose();
        }
      });
    } else {
      onClose();
    }
  };

  const loadProject = async () => {
    try {
      const token = localStorage.getItem('token');
      const data = await fetchProjectDetails(projectId, token);
      setProject(data);
    } catch (err) {
      setSubmissionError(err.message || 'Failed to load project details.');
    }
  };

  useEffect(() => {
    setProposalData({
      approach: initialContent?.trim() || '<p>Write your proposal content here...</p>',
      cost: initialCost || '',
      timeline: initialTimeline || '',
    });
    
    if (projectId) {
      loadProject();
    }
  }, [initialContent, initialCost, initialTimeline, projectId]);

  const handleGenerateWithAI = async () => {
    if (!project) {
      const err = 'Project data not available to generate proposal.';
      setLocalError(err);
      setSubmissionError(err);
      return;
    }

    setIsGenerating(true);
    setLocalError(null);
    setSubmissionError(null);

    try {
      const response = await fetch('http://localhost:8000/api/generate-proposal', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ 
          project,
          generateMilestones: false // Since we removed milestones
        }),
      });

      const contentType = response.headers.get('content-type') || '';

      if (response.ok && contentType.includes('application/json')) {
        const data = await response.json();
        if (data.proposal) {
          setProposalData(prev => ({ 
            ...prev,
            approach: data.proposal.content || data.proposal,
            cost: data.proposal.cost || prev.cost,
            timeline: data.proposal.timeline || prev.timeline,
          }));
          
          // Show success message
          Swal.fire({
            title: 'Success!',
            text: 'AI has generated your proposal content',
            icon: 'success',
            timer: 2000,
            showConfirmButton: false
          });
        } else {
          throw new Error(data.error || data.details || 'AI returned invalid response.');
        }
      } else {
        const errorText = await response.text();
        throw new Error(`Server error: ${response.status} - ${errorText.slice(0, 200)}`);
      }
    } catch (err) {
      const msg = err.message || 'Failed to connect to AI service.';
      console.error('AI generation error:', err);
      setSubmissionError(msg);
      setLocalError(msg);
    } finally {
      setIsGenerating(false);
    }
  };

  const validateProposal = () => {
    const cleanContent = proposalData.approach?.replace(/<[^>]*>/g, '').trim();
    
    if (!cleanContent || cleanContent === 'Write your proposal content here...') {
      return 'Proposal content is required';
    }
    
    if (!proposalData.cost || parseFloat(proposalData.cost) <= 0) {
      return 'Valid project cost is required';
    }
    
    if (!proposalData.timeline) {
      return 'Project timeline is required';
    }
    
    return null;
  };

  const handleSubmit = async () => {
    const validationError = validateProposal();
    if (validationError) {
      Swal.fire(validationError);
      return;
    }

    const token = localStorage.getItem('token');

    if (!token) {
      Swal.fire('Unauthorized', 'Please login to continue.', 'error');
      return;
    }

    if (!proposalId || !projectId) {
      Swal.fire('Missing Data', 'Proposal ID or Project ID is missing.', 'error');
      return;
    }

    let newStatusToSend = "detailed_submitted";
    if (currentProposalStatus === "Submitted") {
      newStatusToSend = "detailed_submitted";
    } else if (currentProposalStatus === "detailed_requested") {
      newStatusToSend = "detailed_submitted";
    }

    try {
      const requestBody = {
        content: proposalData.approach,
        project_id: projectId,
        status: newStatusToSend,
        cost: parseFloat(proposalData.cost),
        timeline: proposalData.timeline,
      };

      console.log('Submitting proposal:', requestBody);

      const response = await fetch(`http://localhost:8000/api/proposals/${proposalId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(requestBody),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.detail || result.message || 'Failed to update proposal.');
      }

      Swal.fire({
        title: 'Success!',
        text: 'Your detailed proposal has been submitted successfully!',
        icon: 'success',
        confirmButtonColor: '#10b981'
      }).then(() => {
        if (onProposalContentSubmitSuccess) {
          onProposalContentSubmitSuccess(newStatusToSend);
        } else {
          router.push(`/proposals/${proposalId}`).then(() => router.reload());
        }
      });

      onClose();
    } catch (error) {
      console.error('Submission error:', error);
      Swal.fire('Error', error.message || 'Unexpected error occurred.', 'error');
    }
  };

  return (
    <Modal
      isOpen={showModal}
      onClose={handleCancel}
      title={title || (isUpdateMode ? 'Update Detailed Proposal' : 'Submit Detailed Proposal')}
      size="xl"
    >
      <div className="space-y-8 p-8 bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl">
        {/* Error Display */}
        {(submissionError || localError) && (
          <div className="p-5 bg-red-50 border border-red-200 rounded-2xl flex items-start shadow-sm animate-pulse">
            <AlertCircle className="w-6 h-6 text-red-600 mr-3 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-red-800 font-semibold text-sm">Error</p>
              <p className="text-red-700 text-sm mt-1">{submissionError || localError}</p>
            </div>
          </div>
        )}

        {/* Header Section */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-6 border-b-2 border-gray-200">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl shadow-lg">
              <FileText className="w-8 h-8 text-white" />
            </div>
            <div>
              <h2 className="text-3xl font-bold text-gray-900">Detailed Proposal</h2>
              <p className="text-gray-600 text-sm mt-1">Create a comprehensive proposal for your project</p>
            </div>
          </div>
          
          <button
            type="button"
            onClick={handleGenerateWithAI}
            className={`px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-semibold rounded-2xl shadow-lg hover:from-emerald-600 hover:to-teal-700 flex items-center space-x-3 transition-all duration-300 transform hover:scale-105 ${
              isGenerating ? 'opacity-70 cursor-not-allowed scale-95' : ''
            }`}
            disabled={isGenerating}
          >
            {isGenerating ? (
              <>
                <Clock className="w-5 h-5 animate-spin" />
                <span>Generating...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                <span>Generate with AI</span>
              </>
            )}
          </button>
        </div>

        {/* Proposal Content Section */}
        <section className="p-8 bg-white rounded-3xl shadow-xl border border-gray-200">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-blue-100 rounded-xl">
              <Lightbulb className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900">Proposal Content</h3>
              <p className="text-gray-600 text-sm">Describe your approach and methodology</p>
            </div>
          </div>
          
          <div className="border-2 border-dashed border-gray-200 rounded-2xl p-1 focus-within:border-blue-400 transition-colors">
            <RichTextEditor
              initialContent={proposalData.approach}
              onChange={handleEditorChange}
            />
          </div>
        </section>

        {/* Project Details Section */}
        <section className="p-8 bg-white rounded-3xl shadow-xl border border-gray-200">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-green-100 rounded-xl">
              <DollarSign className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900">Project Details</h3>
              <p className="text-gray-600 text-sm">Define cost and timeline</p>
            </div>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-gray-700">
                Total Project Cost (USD) <span className="text-red-700"> *</span> 
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-500 font-bold text-lg">
                  $
                </span>
                <input
                  type="number"
                  name="cost"
                  min="1"
                  step="0.01"
                  value={proposalData.cost}
                  onChange={handleInputChange}
                  className="pl-8 pr-3 py-2 border rounded-lg w-full focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"

                  placeholder="5000.00"
                />
              </div>
            </div>
        
            <div className="space-y-2">
              <label className="block text-sm font-semibold text-gray-700">
                Project Timeline <span className="text-red-700"> *</span> 
              </label>
              <div className="relative">
                <WeekSelect
                  selectedWeek={proposalData.timeline}
                  onChange={(value) => setProposalData(prev => ({ ...prev, timeline: value }))}
                />
              </div>
            </div>
          </div>
        </section>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row justify-end gap-4 pt-8 border-t-2 border-gray-200">
          <button
            onClick={handleCancel}
            className="px-8 py-4 rounded-2xl text-base font-semibold text-white bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 shadow-lg transition-all duration-300 transform hover:scale-105"
            disabled={isSaving}
          >
            Cancel
          </button>
          
          <button
            onClick={handleSubmit}
            className={`px-8 py-4 rounded-2xl text-base font-semibold text-white bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 flex items-center justify-center space-x-3 shadow-lg transition-all duration-300 transform hover:scale-105 ${
              isSaving ? 'opacity-70 cursor-not-allowed scale-95' : ''
            }`}
            disabled={isSaving}
          >
            {isSaving ? (
              <>
                <Clock className="w-6 h-6 animate-spin" />
                <span>Submitting...</span>
              </>
            ) : (
              <>
                <Send className="w-6 h-6" />
                <span>Submit Proposal</span>
              </>
            )}
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default ProposalModal;