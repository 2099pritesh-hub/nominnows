// components/SelectedFiltersDisplay.jsx
import React from 'react';
import { X } from 'lucide-react';

const SelectedFiltersDisplay = ({ filters, onRemoveFilter }) => {
  const activeFilters = [];

  // Collect all active filters
  for (const key in filters) {
    if (filters.hasOwnProperty(key)) {
      const value = filters[key];
      if (value && value !== "" && (!Array.isArray(value) || value.length > 0)) {
        if (Array.isArray(value)) {
          value.forEach(item => {
            activeFilters.push({ key: key, label: `${key}: ${item}`, value: item });
          });
        } else {
          activeFilters.push({ key: key, label: `${key}: ${value}`, value: value });
        }
      }
    }
  }

  if (activeFilters.length === 0) {
    return null;
  }

  return (
    <div className="flex flex-wrap gap-2 mb-4">
      {activeFilters.map((filter, index) => (
        <span
          key={index}
          className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-indigo-100 text-indigo-800"
        >
          {filter.label}
          <button
            onClick={() => onRemoveFilter(filter.key, filter.value)}
            className="ml-2 -mr-0.5 h-4 w-4 text-indigo-500 hover:text-indigo-700"
          >
            <X className="h-4 w-4" />
          </button>
        </span>
      ))}
    </div>
  );
};

export default SelectedFiltersDisplay;