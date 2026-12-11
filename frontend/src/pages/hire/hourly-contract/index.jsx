"use client";

import React from "react";

const HourlyCost = () => {
  return (
    <div className="bg-white text-gray-700 p-6 rounded-lg">
      <h3 className="text-3xl font-bold text-gray-800 mb-6 border-b-2 pb-2">
        Hourly Resource Contracts
      </h3>

      <div className="grid md:grid-cols-2 gap-8 mb-8">
        {/* Company's Perspective */}
        <div>
          <h4 className="text-xl font-semibold text-blue-700 mb-3">
            Company's Perspective:
          </h4>
          <ul className="list-disc list-inside space-y-2 text-lg">
            <li>
              <span className="font-medium">Hiring Dedicated Resources:</span>{" "}
              Directly hire specific individuals from the agency to work on your
              tasks.
            </li>
            <li>
              <span className="font-medium">Flexibility:</span> Ideal for tasks
              with uncertain scope or duration; scale resources up or down as
              needed.
            </li>
            <li>
              <span className="font-medium">Contract Value:</span> Total
              estimated contract value must exceed{" "}
              <strong className="text-green-600">$5,000</strong>.
            </li>
            <li>
              <span className="font-medium">Billing Frequency:</span> Choose
              weekly or monthly billing based on the agency's rates and
              estimated hours.
            </li>
            <li>
              <span className="font-medium">Trust-Based Accountability:</span>{" "}
              Rely on the agency's professionalism for accurate reporting and
              delivery, without platform-enforced time tracking.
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
              <span className="font-medium">Resource Provision:</span> Provide
              qualified individual resources (e.g., developers, designers).
            </li>
            <li>
              <span className="font-medium">Transparency:</span> Offer clear
              hourly rates for each resource, along with their profile and
              estimated hours.
            </li>
            <li>
              <span className="font-medium">Billing:</span> Submit invoices or
              summaries based on agreed frequency and hours worked.
            </li>
            <li>
              <span className="font-medium">Accountability:</span> Deliver work
              based on trust and engagement terms, even without direct time
              tracking.
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t-2 pt-6 mt-6">
        <h4 className="text-2xl font-bold text-gray-800 mb-3">Workflow Summary:</h4>
        <p className="text-lg leading-relaxed bg-blue-50 p-4 rounded-md border border-blue-200">
          You identify a need for dedicated resources. The agency proposes
          resources with their rates and estimated hours. You select resources
          and define a billing frequency. The agency's resources work on your
          tasks, and the agency bills you periodically based on the agreed
          terms, ensuring the total contract value exceeds{" "}
          <strong className="text-green-600">$5,000</strong>.
        </p>
      </div>
    </div>
  );
};

export default HourlyCost;