import React from 'react';
import Select from 'react-select';

const generateWeekOptions = (maxWeeks = 52) => {
  return Array.from({ length: maxWeeks }, (_, i) => ({
    value: i + 1,
    label: `${i + 1} Week${i + 1 > 1 ? 's' : ''}`,
  }));
};

const WeekSelect = ({ selectedWeek, onChange }) => {
  const weekOptions = generateWeekOptions();

  return (
    <div className="mb-4 text-gray-700">
      <Select
        instanceId="week-select"
        options={weekOptions}
        value={weekOptions.find((opt) => opt.value === selectedWeek)} 
        onChange={(selectedOption) => onChange(selectedOption.value)} 
        placeholder="Select week duration..."
      />
    </div>
  );
};

export default WeekSelect;
