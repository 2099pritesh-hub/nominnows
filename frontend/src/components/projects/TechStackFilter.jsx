// components/projects/TechStackFilter.jsx
"use client";
import { useState } from "react";
import { Combobox } from "@headlessui/react";
import { Check, ChevronsUpDown } from "lucide-react";

import { TeachStack } from "../constants/teachStack";
const TechStackFilter = ({ selected = [], onChange }) => {
  const [query, setQuery] = useState("");
  const [filtered, setFiltered] = useState(TeachStack);

  const handleSelect = (tech) => {
    if (!selected.includes(tech)) {
      const updated = [...selected, tech];
      onChange({ techStack: updated });
    }
    setQuery(""); 
  };

  const handleRemove = (tech) => {
    const updated = selected.filter((t) => t !== tech);
    onChange({ techStack: updated });
  };

  const filteredTechs = TeachStack.filter(
    (tech) => tech.toLowerCase().includes(query.toLowerCase()) && !selected.includes(tech)
  );

  return (
    <div>
    

      <Combobox onChange={handleSelect}>
        <div className="relative">
          <Combobox.Input
            className="w-full p-2 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500 text-gray-700"
            placeholder="Type to search..."
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <Combobox.Options className="absolute z-10 mt-1 w-full bg-white border border-gray-200 rounded-md shadow-lg max-h-60 overflow-auto text-sm">
            {filteredTechs.length === 0 && (
              <div className="px-4 py-2 text-gray-500">No matches</div>
            )}
            {filteredTechs.map((tech) => (
              <Combobox.Option
                key={tech}
                value={tech}
                className="px-4 py-2 hover:bg-indigo-50 cursor-pointer"
              >
                {tech}
              </Combobox.Option>
            ))}
          </Combobox.Options>
        </div>
      </Combobox>

      {selected.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-2">
          {selected.map((tech) => (
            <span
              key={tech}
              className="inline-flex items-center bg-indigo-100 text-indigo-700 text-sm px-2 py-1 rounded-full"
            >
              {tech}
              <button
                onClick={() => handleRemove(tech)}
                className="ml-2 text-indigo-600 hover:text-indigo-900"
              >
                ×
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
};

export default TechStackFilter;
