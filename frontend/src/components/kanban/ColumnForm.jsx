import React, { useState } from 'react';
import {
  Check,
  X
} from 'lucide-react';

const ColumnForm = ({ onSubmit, onCancel }) => {
  const [name, setName] = useState('');
  const [color, setColor] = useState('#6b7280');

  const colors = ['#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ec4899'];

  return (
    <div className="relative bg-white rounded-lg shadow-sm border border-gray-200 p-4">
      <div>
        <input
          type="text"
          placeholder="Column name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full p-2 border border-gray-300 rounded mb-3 focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-700"
          autoFocus
        />

        <div className="flex gap-2 mb-3">
          {colors.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setColor(c)}
              className={`w-6 h-6 rounded-full border-2 ${color === c ? 'border-gray-800' : 'border-gray-300'}`}
              style={{ backgroundColor: c }}
            />
          ))}
        </div>
      </div>

      {/* Floating Buttons */}
      <div className="absolute -bottom-10 right-0 flex space-x-2">
        <button
          onClick={() => {
            if (name.trim()) {
              onSubmit(name.trim(), color);
              setName('');
            }
          }}
          className="p-2 rounded shadow bg-white hover:bg-green-100 border text-green-600 transition-colors"
        >
          <Check size={16} />
        </button>
        <button
          onClick={onCancel}
          className="p-2 rounded shadow bg-white hover:bg-red-100 border text-red-600 transition-colors"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
};

export default ColumnForm;
