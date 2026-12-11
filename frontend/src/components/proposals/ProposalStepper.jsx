import { CheckCircle, XCircle } from "lucide-react";

const ProposalStepper = ({ workflowSteps, currentStep }) => (
  <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
    <h3 className="text-lg text-gray-700 font-semibold mb-4">Proposal Workflow</h3>
    <div className="flex overflow-x-auto pb-2">
      {workflowSteps.map((step) => {
        const isCurrent = currentStep === step.id;
        const isComplete = currentStep > step.id;
        const isRejected = step.name === "Rejected";

        return (
          <div
            key={step.id}
            className="flex flex-col items-center mx-4 min-w-[120px]"
          >
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center mb-2
                ${isRejected ? "bg-red-100 text-red-600"
                  : isCurrent ? "bg-indigo-600 text-white"
                  : isComplete ? "bg-green-100 text-green-600"
                  : "bg-gray-100 text-gray-500"}`}
            >
              {isRejected ? (
                <XCircle className="w-5 h-5" />
              ) : isComplete ? (
                <CheckCircle className="w-5 h-5" />
              ) : (
                step.id
              )}
            </div>

            <span
              className={`text-sm font-medium ${
                isRejected ? "text-red-600"
                : isCurrent ? "text-indigo-600"
                : isComplete ? "text-green-600"
                : "text-gray-500"
              }`}
            >
              {step.name}
            </span>

            {isCurrent && !isRejected && (
              <div className="w-full h-1 mt-2 bg-indigo-600 rounded-full" />
            )}
          </div>
        );
      })}
    </div>
  </div>
);

export default ProposalStepper;
