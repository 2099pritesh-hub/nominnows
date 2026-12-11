import { FileText } from "lucide-react";
import getStatusIcon from "@/components/badge/getStatusIcon";

const ProposalHeader = ({ proposal }) => (
  <div className="flex justify-between items-center gap-4 p-4 bg-white shadow rounded-xl border border-gray-200">
    <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
      <FileText className="w-6 h-6 text-blue-600" />
      Proposal for: <span className="text-gray-900">{proposal?.project_name}</span>
    </h1>
    <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-sm font-semibold bg-blue-100 text-blue-700 shadow-sm">
      {getStatusIcon(proposal?.status)}
    </span>
  </div>
);

export default ProposalHeader;
