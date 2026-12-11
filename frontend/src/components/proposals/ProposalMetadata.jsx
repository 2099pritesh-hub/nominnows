import { User, Clock, DollarSign, Code } from "lucide-react";

const ProposalMetadata = ({ proposal }) => (
  <div className="text-gray-700 space-y-3 pt-4">
    <div className="flex items-center gap-2">
      <User className="w-5 h-5 text-gray-500" />
      <span>Submitted by: {proposal?.agency_name || "Unknown"}</span>
    </div>
    <div className="flex items-center gap-2">
      <Clock className="w-5 h-5 text-gray-500" />
      <span>
        Submitted on: {proposal?.created_at ? new Date(proposal.created_at).toLocaleString() : "N/A"}
      </span>
    </div>
    <div className="flex items-center gap-2">
      <DollarSign className="w-5 h-5 text-gray-500" />
      <span> Min Budget: <span className="text-lg font-medium text-gray-800 gap-1">$</span>
      {proposal?.min_budget || "N/A"}</span>
    </div>
    <div className="flex items-center gap-2">
      <DollarSign className="w-5 h-5 text-gray-500" />
      <span> Max Budget: <span className="text-lg font-medium text-gray-800 gap-1">$</span>
      {proposal?.max_budget || "N/A"}</span>
    </div>

   
    <div className="flex items-center gap-2">
      <Code className="w-5 h-5 text-gray-500" />
      <span>Technology: {proposal?.tech_stack?.join(", ") || "Not specified"}</span>
    </div>
  </div>
);

export default ProposalMetadata;