"use client";
import React, { useState } from "react";
import { Combobox } from "@headlessui/react";
import { Check, ChevronsUpDown } from "lucide-react";
import countries from "world-countries";

// ✅ Create a sorted list of unique country names
const allCountries = countries
  .map((c) => c.name.common)
  .filter(Boolean)
  .sort((a, b) => a.localeCompare(b));

export default function CountryFilter({ selected, onChange }) {
  const [query, setQuery] = useState("");

  const filteredCountries = allCountries.filter((country) =>
    country.toLowerCase().includes(query.toLowerCase())
  );

  const toggleCountry = (country) => {
    const alreadySelected = selected.includes(country);
    const updated = alreadySelected
      ? selected.filter((c) => c !== country)
      : [...selected, country];

    onChange({ region: updated }); 
  };

  return (
    <div>
      
      <Combobox value={selected} onChange={toggleCountry} multiple>
        <div className="relative">
          <Combobox.Input
            className="w-full border border-gray-300 rounded-md p-2 focus:ring-indigo-500 focus:border-indigo-500 text-gray-700"
            placeholder="Search countries..."
            onChange={(event) => setQuery(event.target.value)}
            value={query}
          />
          <Combobox.Button className="absolute inset-y-0 right-2 flex items-center">
            <ChevronsUpDown className="h-4 w-4 text-gray-500" />
          </Combobox.Button>
          {filteredCountries.length > 0 && (
            <Combobox.Options className="absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-md bg-white py-1 text-base shadow-lg ring-1 ring-black/5 focus:outline-none sm:text-sm">
              {filteredCountries.map((country) => (
                <Combobox.Option
                  key={country}
                  value={country}
                  className={({ active }) =>
                    `cursor-default select-none relative py-2 pl-10 pr-4 ${
                      active ? "bg-indigo-100 text-indigo-800" : "text-gray-900"
                    }`
                  }
                >
                  {({ selected: isSelected }) => (
                    <>
                      <span
                        className={`block truncate ${
                          isSelected ? "font-semibold" : ""
                        }`}
                      >
                        {country}
                      </span>
                      {isSelected && (
                        <span className="absolute inset-y-0 left-2 flex items-center text-indigo-600">
                          <Check className="w-4 h-4" />
                        </span>
                      )}
                    </>
                  )}
                </Combobox.Option>
              ))}
            </Combobox.Options>
          )}
        </div>
      </Combobox>

      {selected.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-2">
          {selected.map((country) => (
            <span
              key={country}
              className="text-sm bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full"
            >
              {country}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
