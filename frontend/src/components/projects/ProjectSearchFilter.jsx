// components/ProjectSearchFilter.jsx
import React from 'react';
import {
  ChevronDown,
  ChevronUp,
  SlidersHorizontal,
  DollarSign,
  Clock,
  MapPin,
  Code,
  Tag,
} from 'lucide-react';

const techStackOptions = [
  'React',
  'Angular',
  'Vue',
  'Node.js',
  'Python',
  'Java',
  'Go',
  'PHP',
  'AWS',
  'Azure',
  'GCP',
  'MongoDB',
  'PostgreSQL',
  'MySQL',
  'Next.js',
  'Django',
  'Spring Boot',
  'Docker',
  'Kubernetes',
];

const timelineOptions = [
  '1-3 months',
  '3-6 months',
  '6-12 months',
  '12+ months',
  'Flexible',
];

const regionOptions = [
  'North America',
  'Europe',
  'Asia',
  'South America',
  'Africa',
  'Oceania',
  'Remote',
];

const statusOptions = ['Open', 'Awarded', 'Completed', 'Pending Review'];

const FilterSection = ({ title, icon: Icon, isExpanded, onToggle, children }) => (
  <div className="border-b border-gray-200 last:border-b-0 py-3">
    <button
      className="flex justify-between items-center w-full py-2 text-gray-700 hover:text-indigo-600 transition-colors duration-200"
      onClick={onToggle}
    >
      <h4 className="flex items-center text-md font-semibold">
        {Icon && <Icon className="h-5 w-5 mr-3 text-gray-500" />} {title}
      </h4>
      {isExpanded ? (
        <ChevronUp className="h-5 w-5 text-gray-500" />
      ) : (
        <ChevronDown className="h-5 w-5 text-gray-500" />
      )}
    </button>
    {isExpanded && <div className="mt-3 pb-2 animate-fade-in-down">{children}</div>}
  </div>
);

const ProjectSearchFilter = ({ filters, onFilterChange, expandedSections, toggleSection }) => {
  const handleCheckboxChange = (category, value) => {
    const currentValues = filters[category];
    if (currentValues.includes(value)) {
      onFilterChange({ [category]: currentValues.filter((item) => item !== value) });
    } else {
      onFilterChange({ [category]: [...currentValues, value] });
    }
  };

  const handleRangeChange = (key, value) => {
    const numValue = value === '' ? '' : Number(value);
    onFilterChange({ [key]: numValue });
  };

  return (
    <div className="space-y-2">
      <FilterSection
        title="Tech Stack"
        icon={Code}
        isExpanded={expandedSections.techStack}
        onToggle={() => toggleSection('techStack')}
      >
        <div className="grid grid-cols-2 gap-y-2 gap-x-4 text-sm max-h-48 overflow-y-auto pr-2 custom-scrollbar">
          {techStackOptions.map((tech) => (
            <label
              key={tech}
              className="flex items-center space-x-2 cursor-pointer hover:bg-gray-50 rounded-md py-1 px-1 -mx-1 transition-colors duration-150"
            >
              <input
                type="checkbox"
                className="form-checkbox h-4 w-4 text-indigo-600 rounded focus:ring-indigo-500 border-gray-300"
                checked={filters.techStack.includes(tech)}
                onChange={() => handleCheckboxChange('techStack', tech)}
              />
              <span className="text-gray-700">{tech}</span>
            </label>
          ))}
        </div>
      </FilterSection>

      <FilterSection
        title="Budget"
        icon={DollarSign}
        isExpanded={expandedSections.budget}
        onToggle={() => toggleSection('budget')}
      >
        <div className="flex space-x-3">
          <div className="relative w-1/2">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">$</span>
            <input
              type="number"
              placeholder="Min"
              className="w-full pl-7 pr-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-200"
              value={filters.budgetMin}
              onChange={(e) => handleRangeChange('budgetMin', e.target.value)}
              min="0"
            />
          </div>
          <div className="relative w-1/2">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">$</span>
            <input
              type="number"
              placeholder="Max"
              className="w-full pl-7 pr-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-200"
              value={filters.budgetMax}
              onChange={(e) => handleRangeChange('budgetMax', e.target.value)}
              min="0"
            />
          </div>
        </div>
      </FilterSection>

      <FilterSection
        title="Timeline"
        icon={Clock}
        isExpanded={expandedSections.timeline}
        onToggle={() => toggleSection('timeline')}
      >
        <div className="relative">
          <select
            className="block w-full p-2 border border-gray-300 rounded-md appearance-none bg-white text-sm pr-8 focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-200"
            value={filters.timeline}
            onChange={(e) => onFilterChange({ timeline: e.target.value })}
          >
            <option value="">Any Timeline</option>
            {timelineOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-500">
            <ChevronDown className="h-4 w-4" />
          </div>
        </div>
      </FilterSection>

      <FilterSection
        title="Region"
        icon={MapPin}
        isExpanded={expandedSections.region}
        onToggle={() => toggleSection('region')}
      >
        <div className="grid grid-cols-2 gap-y-2 gap-x-4 text-sm max-h-40 overflow-y-auto pr-2 custom-scrollbar">
          {regionOptions.map((region) => (
            <label
              key={region}
              className="flex items-center space-x-2 cursor-pointer hover:bg-gray-50 rounded-md py-1 px-1 -mx-1 transition-colors duration-150"
            >
              <input
                type="checkbox"
                className="form-checkbox h-4 w-4 text-indigo-600 rounded focus:ring-indigo-500 border-gray-300"
                checked={filters.region.includes(region)}
                onChange={() => handleCheckboxChange('region', region)}
              />
              <span className="text-gray-700">{region}</span>
            </label>
          ))}
        </div>
      </FilterSection>

      <FilterSection
        title="Status"
        icon={Tag}
        isExpanded={expandedSections.status}
        onToggle={() => toggleSection('status')}
      >
        <div className="grid grid-cols-2 gap-y-2 gap-x-4 text-sm">
          {statusOptions.map((status) => (
            <label
              key={status}
              className="flex items-center space-x-2 cursor-pointer hover:bg-gray-50 rounded-md py-1 px-1 -mx-1 transition-colors duration-150"
            >
              <input
                type="checkbox"
                className="form-checkbox h-4 w-4 text-indigo-600 rounded focus:ring-indigo-500 border-gray-300"
                checked={filters.status.includes(status.toLowerCase().replace(/\s/g, '_'))}
                onChange={() =>
                  handleCheckboxChange('status', status.toLowerCase().replace(/\s/g, '_'))
                }
              />
              <span className="text-gray-700">{status}</span>
            </label>
          ))}
        </div>
      </FilterSection>
    </div>
  );
};

export default ProjectSearchFilter;
