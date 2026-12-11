// components/ui/Modal.jsx
import React, { useEffect } from "react";
// Assuming you still want the X icon, if not, adjust or remove
// import { X } from 'lucide-react'; 

const Modal = ({ isOpen, onClose, title, children }) => {
  useEffect(() => {
    // Prevent scrolling on the body when the modal is open
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }

    // Cleanup function to ensure scroll is re-enabled if component unmounts
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  // If the modal is not open, render nothing
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900 bg-opacity-50 px-4 py-6 sm:px-6 sm:py-8 transition-opacity duration-300 ease-out">
      {/* Background overlay that closes the modal when clicked */}
      <div
        className="absolute inset-0"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal content container */}
      <div
        // REMOVED opacity-0 and scale-95 from the initial class list
        className="relative bg-white rounded-2xl shadow-2xl max-w-4xl w-full mx-auto transform transition-all duration-300 ease-out sm:scale-100 sm:opacity-100"
        onClick={(e) => e.stopPropagation()}
        // The inline style now fully controls the opacity and scale based on isOpen
        style={{ transform: isOpen ? 'scale(1)' : 'scale(0.95)', opacity: isOpen ? '1' : '0' }}
      >
        {/* Modal Header */}
        <div className="flex justify-between items-center px-6 py-4 border-b border-gray-200">
          <h2 className="text-xl font-bold text-gray-800">{title}</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-800 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 rounded-full p-1"
            aria-label="Close modal"
          >
            {/* Using a generic SVG for the close icon here, replace with Lucide's X if preferred */}
            <svg
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Modal Body (children content) */}
        <div className="max-h-[70vh] overflow-y-auto p-6 text-gray-700">
          {children}
        </div>
      </div>
    </div>
  );
};

export default Modal;