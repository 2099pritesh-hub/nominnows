"use client";

import React from "react";

const FixedCost = () => {
  return (
    <div className="bg-white text-gray-700 p-6 rounded-lg">
      <h3 className="text-3xl font-bold text-gray-800 mb-6 border-b-2 pb-2">
        Fixed-Cost Projects
      </h3>

      <div className="grid md:grid-cols-2 gap-8 mb-8">
        {/* Company's Perspective */}
        <div>
          <h4 className="text-xl font-semibold text-blue-700 mb-3">
            Company's Perspective:
          </h4>
          <ul className="list-disc list-inside space-y-2 text-lg">
            <li>
              <span className="font-medium">Defines Scope:</span> You outline
              the complete deliverable with specific, measurable milestones.
            </li>
            <li>
              <span className="font-medium">Budget Certainty:</span> Agree on a
              total fixed price for the entire project, ensuring cost
              predictability.
            </li>
            <li>
              <span className="font-medium">Milestone-Based Payments:</span>{" "}
              Funds for each milestone are secured in escrow and released upon
              verified completion.
            </li>
            <li>
              <span className="font-medium">Minimum Value:</span> Project must
              meet a minimum total value of{" "}
              <strong className="text-green-600">$5,000</strong>.
            </li>
          </ul>
        </div>

        {/* Agency's Perspective */}
        <div>
          <h4 className="text-xl font-semibold text-blue-700 mb-3">
            Agency's Perspective:
          </h4>
          <ul className="list-disc list-inside space-y-2 text-lg">
            <li>
              <span className="font-medium">Deliverable-Focused:</span> Commit
              to delivering the entire project according to the defined scope
              and milestones.
            </li>
            <li>
              <span className="font-medium">Payment Security:</span> Escrow
              payments ensure funds are available upon milestone completion.
            </li>
            <li>
              <span className="font-medium">Project Management:</span>
              Responsible for managing resources and timeline to meet agreed
              deadlines within the fixed budget.
            </li>
            <li>
              <span className="font-medium">Risk/Reward:</span> Take on the risk
              of scope creep but benefit from efficient execution.
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t-2 pt-6 mt-6">
        <h4 className="text-2xl font-bold text-gray-800 mb-3">Workflow Summary:</h4>
        <p className="text-lg leading-relaxed bg-blue-50 p-4 rounded-md border border-blue-200">
          You and the agency agree on project scope and milestones. For each
          milestone, you fund an escrow. The agency completes the milestone, you
          review and approve, then release the escrowed funds to the agency.
          This repeats until the project is fully delivered.
        </p>
      </div>
    </div>
  );
};

export default FixedCost;