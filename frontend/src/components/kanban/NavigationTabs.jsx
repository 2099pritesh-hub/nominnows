"use client";
import React, { useState, useRef, useEffect } from "react";
import {
  
  Plus,
  

} from "lucide-react";

const NavigationTabs = ({ activeView, setActiveView, navItems }) => {
    return (
      <div className="mb-6 border-b">
        <div className="flex items-center gap-6">
          {navItems.map((item) => (
            <button
              key={item.name}
              onClick={() => setActiveView(item.name)}
              className={`flex items-center gap-2 px-3 py-3 text-sm font-medium border-b-2 transition-colors ${
                item.name === activeView
                  ? "border-blue-600 text-blue-600"
                  : "border-transparent text-gray-600 hover:text-gray-900"
              }`}
            >
              <item.icon className="w-4 h-4" />
              {item.name}
            </button>
          ))}
          <button className="flex items-center justify-center w-8 h-8 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded">
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  };
  


export default NavigationTabs;