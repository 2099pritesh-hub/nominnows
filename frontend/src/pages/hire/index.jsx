import React, {useState, useEffect} from "react";
import Link from "next/link";
import { DollarSign, Users, CheckCircle, Clock } from "lucide-react";
import Sidebar from "@/components/sidebar/Sidebar";
import Header from "@/components/header/Header";
import FixedCost from "./fixed-cost";
import HourlyCost from "./hourly-contract";

// Dummy data for the hiring models

const HiringModels = () => {
  const [activeTab, setActiveTab] = useState("fixed-cost");
  return (
    <div className="flex min-h-screen bg-gradient-to-br from-gray-50 to-indigo-50 font-sans antialiased">
      <aside className="bg-gray-800 text-white w-64 p-6 shadow-lg hidden lg:block">
        <Sidebar />
      </aside>

      <main className="flex-1 overflow-y-auto">
        <Header title="4.6 Hiring Models" />
        <div className="min-h-screen bg-gray-100 p-8">
    
      <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-lg overflow-hidden">
        {/* Tabs Navigation */}
        <div className="flex border-b border-gray-200">
          <button
            className={`flex-1 py-4 text-center text-lg font-semibold transition-all duration-300 ${
              activeTab === "fixed-cost"
                ? "bg-blue-600 text-white border-b-4 border-blue-800"
                : "bg-gray-50 text-gray-700 hover:bg-gray-100"
            }`}
            onClick={() => setActiveTab("fixed-cost")}
          >
            Fixed-Cost Projects
          </button>
          <button
            className={`flex-1 py-4 text-center text-lg font-semibold transition-all duration-300 ${
              activeTab === "hourly-cost"
                ? "bg-blue-600 text-white border-b-4 border-blue-800"
                : "bg-gray-50 text-gray-700 hover:bg-gray-100"
            }`}
            onClick={() => setActiveTab("hourly-cost")}
          >
            Hourly Resource Contracts
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-8">
          {activeTab === "fixed-cost" && <FixedCost />}
          {activeTab === "hourly-cost" && <HourlyCost />}
        </div>
      </div>
    </div>

      </main>
    </div>
  );
};

export default HiringModels;
