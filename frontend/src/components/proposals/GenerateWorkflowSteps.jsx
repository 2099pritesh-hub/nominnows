const GenerateWorkflowSteps = (currentStatus) => {
  // Base workflow steps according to PRD and component logic
  let statuses = [
    "Applied",           // Step 1: Agency submits initial proposal
    "Shortlisted",       // Step 2: Company reviews and shortlists
    "detailed_requested", // Step 3: Company requests detailed proposal
    "detailed_submitted", // Step 4: Agency submits detailed proposal
    "Accepted",          // Step 5: Company accepts the detailed proposal
    "Hired",             // Step 6: Final hiring confirmation
  ];

  // Terminal states that can happen at different points
  const terminalStates = ["Rejected", "Cancelled"];

  // Handle different workflow paths based on current status
  if (currentStatus === "Hired") {
    // Success path - show all steps up to hired, exclude terminal states
    statuses = statuses.filter(s => !terminalStates.includes(s));
  } 
  else if (currentStatus === "Rejected") {
    // Rejection can happen after any step, so include it in the flow
    // Remove steps that come after the rejection point
    const rejectionIndex = statuses.findIndex(s => s === "Shortlisted") + 1;
    statuses = statuses.slice(0, rejectionIndex).concat(["Rejected"]);
  } 
  else if (currentStatus === "Cancelled") {
    // Cancellation can happen during negotiation phase
    // Typically after detailed_submitted but before final acceptance
    const cancellationIndex = statuses.findIndex(s => s === "detailed_submitted") + 1;
    statuses = statuses.slice(0, cancellationIndex).concat(["Cancelled"]);
  }
  else {
    // For ongoing proposals, don't show terminal states
    statuses = statuses.filter(s => !terminalStates.includes(s));
  }

  const currentIndex = statuses.indexOf(currentStatus);

  return statuses.map((s, idx) => ({
    id: idx + 1,
    name: s,
    status: 
      idx < currentIndex 
        ? "complete" 
        : idx === currentIndex 
        ? "active" 
        : "pending",
  }));
};

// Helper function to get step number for the ProposalWorkflowStep component
const getStepNumber = (status) => {
  const stepMapping = {
    "Applied": 1,
    "Shortlisted": 2, 
    "detailed_requested": 3,
    "detailed_submitted": 4, 
    "Accepted": 4,         
    "Hired": 5,
    "Rejected": 6,
    "Cancelled": 7
  };
  
  return stepMapping[status] || 1;
};

export default GenerateWorkflowSteps;