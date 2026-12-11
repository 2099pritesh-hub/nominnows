// components/kanban/ColumnMenu.jsx
import React, { useRef, useEffect } from 'react';
import { Edit3, ArrowLeft, ArrowRight, Trash2 } from 'lucide-react';

const ColumnMenu = ({
  columnId,
  columnIndex,
  columnsLength,
  onEdit,
  onMove,
  onDelete,
  onClose,
}) => {
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        onClose();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [onClose]);

  return (
    <div
      ref={menuRef}
      className="absolute right-0 top-8 w-48 bg-white border border-gray-200 rounded-lg shadow-lg z-50"
    >
      <button
        onClick={() => {
          onEdit(columnId);
          onClose();
        }}
        className="w-full flex items-center gap-2 px-4 py-2 text-left text-sm hover:bg-gray-50 text-gray-700"
      >
        <Edit3 className="w-4 h-4" />
        Edit Column
      </button>
      {columnIndex > 0 && (
        <button
          onClick={() => {
            onMove(columnId, -1);
            onClose();
          }}
          className="w-full flex items-center gap-2 px-4 py-2 text-left text-sm hover:bg-gray-50 text-gray-700"
        >
          <ArrowLeft className="w-4 h-4" />
          Move Left
        </button>
      )}
      {columnIndex < columnsLength - 1 && (
        <button
          onClick={() => {
            onMove(columnId, 1);
            onClose();
          }}
          className="w-full flex items-center gap-2 px-4 py-2 text-left text-sm hover:bg-gray-50 text-gray-700"
        >
          <ArrowRight className="w-4 h-4" />
          Move Right
        </button>
      )}
      <button
        onClick={() => {
          onDelete(columnId);
          onClose();
        }}
        className="w-full flex items-center gap-2 px-4 py-2 text-left text-sm hover:bg-gray-50 text-red-600"
      >
        <Trash2 className="w-4 h-4" />
        Delete Column
      </button>
    </div>
  );
};

export default ColumnMenu;