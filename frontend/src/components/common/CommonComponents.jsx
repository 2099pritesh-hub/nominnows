import React from "react";
import { ArrowRight } from "lucide-react";

export const StatCard = ({ title, value, Icon, color }) => (
  <div className="bg-white p-6 rounded-xl shadow-md flex items-center justify-between">
    <div>
      <p className="text-sm text-gray-500">{title}</p>
      <p className={`text-2xl font-bold ${color}`}>{value}</p>
    </div>
    <Icon className={`w-8 h-8 ${color}`} />
  </div>
);

export const ActionButton = ({ label, icon: Icon }) => (
  <button className="flex items-center space-x-2 bg-indigo-600 text-white py-3 px-4 rounded-xl shadow hover:bg-indigo-700 transition">
    <Icon className="w-5 h-5" />
    <span>{label}</span>
  </button>
);

export const AiButton = ({ label, icon: Icon }) => (
  <button className="w-full flex items-center space-x-2 bg-gray-100 py-2 px-3 rounded hover:bg-gray-200">
    <Icon className="w-4 h-4 text-gray-600" />
    <span>{label}</span>
  </button>
);