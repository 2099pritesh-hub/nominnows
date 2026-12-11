"use client";

import React from "react";
import { CheckCircle, X, FileText, Clock, Send, Phone, Briefcase, DollarSign, MessageSquare, Eye, Edit } from "lucide-react";
import Swal from "sweetalert2";
import Link from "next/link";

const ProposalWorkflowStep = ({
  currentStep,
  roleId, // 1 for Company, 2 for Agency
  proposal,
  isSavingDetailedProposal,
  setIsDetailedProposalUpdate,
  setShowDetailedProposalModal,
  handleStatusUpdate,
  handleRequestChanges,
  handleCancelNegotiation,
  handleInitiateCommunication, 
}) => {
  const renderStep = () => {
    console.log('currentStep ==<<>>>', currentStep)
    
    switch (currentStep) {
      
      case 1: // Applied (Step 1: Proposal Submission)
        return (
          <div className="rounded-xl p-6 shadow-sm border border-gray-200 text-gray-700 mt-6">
            <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Proposal Status: **{proposal.status}**
            </h3>
            <div className="bg-blue-50 border border-blue-100 rounded-lg p-4">
              <p className="text-blue-700">
                {roleId === 2 
                  ? "Your initial proposal has been submitted and is awaiting company review."
                  : "A new proposal has been received and is awaiting your review."
                }
              </p>
            </div>
          </div>
        );

      case 2: // Shortlisted (Step 2: Company Review & Shortlisting)
        return (
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 text-gray-700 mt-6">
            <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <Clock className="w-5 h-5" />
              {roleId === 1 ? "Review Initial Proposals" : "Proposal Under Review"}
            </h3>
            <div className="space-y-4">
              <div className="bg-blue-50 border border-blue-100 rounded-lg p-4">
                <p className="text-blue-700">
                  {roleId === 1
                    ? "Review agencies' initial proposals. Shortlist promising ones to request a detailed breakdown."
                    : "Your proposal is currently being reviewed by the company. You'll be notified once a decision is made."}
                </p>
              </div>
              
              {roleId === 1 && (
                <div className="flex gap-3">
                  <button
                    onClick={() => handleStatusUpdate("detailed_requested")}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-2"
                  >
                    <Send className="w-4 h-4" />
                    Request Detailed Proposal
                  </button>
                  <button
                    onClick={() => handleStatusUpdate("Rejected")}
                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 flex items-center gap-2"
                  >
                    <X className="w-4 h-4" />
                    Reject Proposal
                  </button>
                </div>
              )}
            </div>
          </div>
        );

      case 3: // detailed_requested (Step 3: Detailed Proposal Requested)
        if (roleId === 1) {
          // Company view: Has requested detailed proposal, waiting for agency
          return (
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 mt-6">
              <h3 className="text-xl font-semibold mb-4 text-gray-700 flex items-center gap-2">
                <Clock className="w-5 h-5" />
                Awaiting Detailed Proposal
              </h3>
              <div className="space-y-4">
                <div className="bg-yellow-50 border border-yellow-100 rounded-lg p-4">
                  <p className="text-yellow-700">
                    You have requested a detailed proposal from this agency. They are now preparing it for your review.
                  </p>
                </div>
                <button
                  onClick={handleCancelNegotiation}
                  className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
                >
                  Cancel Request
                </button>
              </div>
            </div>
          );
        } else {
          // Agency view: Need to submit detailed proposal
          return (
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 mt-6">
              <h3 className="text-xl font-semibold mb-4 text-gray-700 flex items-center gap-2">
                <Send className="w-5 h-5" />
                Detailed Proposal Requested
              </h3>
              <div className="space-y-4">
                <div className="bg-green-50 border border-green-100 rounded-lg p-4">
                  <p className="text-green-700">
                    Great news! The company has requested a detailed proposal from you. Please submit your comprehensive proposal with milestones and pricing.
                  </p>
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={() => setShowDetailedProposalModal(true)}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
                    disabled={isSavingDetailedProposal}
                  >
                    <FileText className="w-4 h-4" />
                    {isSavingDetailedProposal ? 'Submitting...' : 'Submit Detailed Proposal'}
                  </button>
                  <button
                    onClick={handleCancelNegotiation}
                    className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
                  >
                    Decline Request
                  </button>
                </div>
              </div>
            </div>
          );
        }

      case 4: // detailed_submitted (Step 4: Detailed Proposal Submitted)
        if (roleId === 1) {
          // Company view: Review detailed proposal and decide
          return (
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 mt-6">
              <h3 className="text-xl font-semibold mb-4 text-gray-700 flex items-center gap-2">
                <Eye className="w-5 h-5" />
                Review Detailed Proposal
              </h3>
              <div className="space-y-4">
                <div className="bg-blue-50 border border-blue-100 rounded-lg p-4">
                  <p className="text-blue-700">
                    The agency has submitted their detailed proposal with milestones and pricing. Review and make your decision.
                  </p>
                </div>
                
                {/* Show proposal details here if available */}
                {proposal.detailed_proposal && (
                  <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                    <h4 className="font-medium text-gray-800 mb-2">Proposal Details:</h4>
                    <div className="text-sm text-gray-600 space-y-2">
                      <p><strong>Budget:</strong> ${proposal.detailed_proposal.budget}</p>
                      <p><strong>Timeline:</strong> {proposal.detailed_proposal.timeline}</p>
                      <p><strong>Milestones:</strong> {proposal.detailed_proposal.milestones?.length || 0} defined</p>
                    </div>
                  </div>
                )}
                
                <div className="flex gap-3">
                  <button
                    onClick={() => handleStatusUpdate("Accepted")}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-2"
                  >
                    <CheckCircle className="w-4 h-4" />
                    Accept Proposal
                  </button>
                  <button
                    onClick={handleRequestChanges}
                    className="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 flex items-center gap-2"
                  >
                    <Edit className="w-4 h-4" />
                    Request Changes
                  </button>
                  <button
                    onClick={() => handleStatusUpdate("Rejected")}
                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 flex items-center gap-2"
                  >
                    <X className="w-4 h-4" />
                    Reject Proposal
                  </button>
                  <button
                    onClick={handleCancelNegotiation}
                    className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
                  >
                    Cancel Negotiation
                  </button>
                </div>
              </div>
            </div>
          );
        } else {
          // Agency view: Waiting for company decision
          return (
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 mt-6">
              <h3 className="text-xl font-semibold mb-4 text-gray-700 flex items-center gap-2">
                <Clock className="w-5 h-5" />
                Proposal Under Review
              </h3>
              <div className="space-y-4">
                <div className="bg-yellow-50 border border-yellow-100 rounded-lg p-4">
                  <p className="text-yellow-700">
                    Your detailed proposal has been submitted and is currently under review by the company. You'll be notified once they make a decision.
                  </p>
                </div>
                
                {/* Show what was submitted */}
                {proposal.detailed_proposal && (
                  <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                    <h4 className="font-medium text-gray-800 mb-2">Your Submitted Proposal:</h4>
                    <div className="text-sm text-gray-600 space-y-2">
                      <p><strong>Budget:</strong> ${proposal.detailed_proposal.budget}</p>
                      <p><strong>Timeline:</strong> {proposal.detailed_proposal.timeline}</p>
                      <p><strong>Milestones:</strong> {proposal.detailed_proposal.milestones?.length || 0} defined</p>
                    </div>
                  </div>
                )}
                
                <button
                  onClick={() => setIsDetailedProposalUpdate(true) || setShowDetailedProposalModal(true)}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
                >
                  <Edit className="w-4 h-4" />
                  Update Proposal
                </button>
              </div>
            </div>
          );
        }

      case 5: // Accepted (Step 5: Proposal Accepted - Ready for Hiring)
        return (
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 mt-6 text-center text-gray-700">
            <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">Proposal Accepted!</h3>
            <p className="text-gray-600 mb-6">
              Congratulations! The detailed proposal has been accepted. You're ready to formalize the hiring process.
            </p>
            
            {roleId === 1 && ( // Company's action to formalize hiring
              <div className="space-y-4">
                <div className="bg-green-50 border border-green-100 rounded-lg p-4">
                  <p className="text-green-700 mb-4">
                    You've accepted this proposal. Click below to formalize the hiring and start the project.
                  </p>
                </div>
                <button
                  onClick={() => handleStatusUpdate("Hired")}
                  className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2 mx-auto"
                >
                  <Briefcase className="w-5 h-5" />
                  Formalize Hiring
                </button>
              </div>
            )}
            
            {roleId === 2 && ( // Agency view: Await company to formalize hiring
               <div className="bg-blue-50 border border-blue-100 rounded-lg p-4 mt-4">
                 <p className="text-blue-700">
                   The company has accepted your detailed proposal. They will now formalize the hiring process, and you'll be able to start working on the project.
                 </p>
               </div>
            )}
          </div>
        );

      case 6: // Hired (Step 6: Project Started)
        return (
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 mt-6 text-center text-gray-700">
            <Briefcase className="w-12 h-12 text-indigo-500 mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">You're Hired!</h3>
            <p className="text-gray-600 mb-6">
              The hiring process is complete. You can now access the communication board to start collaborating on the project.
            </p>

            <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-6 max-w-md mx-auto shadow-md hover:shadow-lg transition-shadow">
              <h3 className="text-lg font-semibold text-indigo-800 mb-4 flex items-center justify-center">
                <MessageSquare className="h-5 w-5 mr-2 text-indigo-600" />
                Go to Communication Board
              </h3>
              <p className="text-sm text-indigo-700 mb-4">
                Start communicating with your {roleId === 1 ? 'hired agency' : 'client'} and manage your project milestones.
              </p>
              <Link href={`/communication-board/${proposal.id}`}>
                <button className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-4 rounded-xl transition duration-200 flex items-center justify-center gap-2">
                  <MessageSquare className="w-4 h-4" />
                  Access Project Board
                </button>
              </Link>
            </div>
          </div>
        );

      case 7: // Rejected (Terminal State)
        return (
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 mt-6 text-center text-gray-700">
            <X className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">Proposal Rejected</h3>
            <p className="text-gray-600 mb-6">
              {roleId === 1 
                ? "You have rejected this proposal. The agency cannot reapply to this project."
                : "Unfortunately, your proposal was rejected by the company."
              }
            </p>
            <div className="bg-red-50 border border-red-100 rounded-lg p-4 text-left max-w-md mx-auto">
              <h4 className="font-medium text-red-800 mb-2">What happens next:</h4>
              <ul className="text-sm text-red-700 space-y-1">
                {roleId === 2 ? (
                  <>
                    <li>• You cannot reapply to this specific project</li>
                    <li>• Look for other opportunities on the platform</li>
                    <li>• Review feedback if provided by the company</li>
                  </>
                ) : (
                  <>
                    <li>• This agency is now excluded from this project</li>
                    <li>• You can continue reviewing other proposals</li>
                    <li>• Consider providing feedback for future improvements</li>
                  </>
                )}
              </ul>
            </div>
          </div>
        );

      case 8: // Cancelled (Terminal State)
        return (
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 mt-6 text-center text-gray-700">
            <X className="w-12 h-12 text-gray-500 mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">Proposal Cancelled</h3>
            <p className="text-gray-600 mb-6">
              The proposal negotiation has been cancelled by {roleId === 1 ? 'you' : 'the company'}.
            </p>
            <div className="bg-gray-50 border border-gray-100 rounded-lg p-4 text-left max-w-md mx-auto">
              <h4 className="font-medium text-gray-800 mb-2">What this means:</h4>
              <ul className="text-sm text-gray-700 space-y-1">
                <li>• The negotiation process has ended</li>
                <li>• The project may reopen for new proposals</li>
                <li>• No further action is required</li>
              </ul>
            </div>
          </div>
        );

      default:
        return (
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 mt-6 text-center text-gray-700">
            <div className="text-gray-400 mb-4">
              <FileText className="w-12 h-12 mx-auto" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Unknown Status</h3>
            <p className="text-gray-600">
              The current proposal status is not recognized. Please contact support.
            </p>
          </div>
        );
    }
  };

  return renderStep();
};

export default ProposalWorkflowStep;