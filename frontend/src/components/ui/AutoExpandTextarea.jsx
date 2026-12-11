import React, { useRef, useEffect } from "react";

const AutoExpandTextarea = ({ name, value, onChange, placeholder = "" }) => {
  const textareaRef = useRef(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto"; 
      textareaRef.current.style.height = textareaRef.current.scrollHeight + "px";
    }
  }, [value]);

  return (
    <textarea
      name={name}
      ref={textareaRef}
      className="w-full p-4 border border-gray-300 rounded-xl text-gray-700 resize-none overflow-hidden focus:outline-none focus:ring-2 focus:ring-indigo-500"
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      required
    />
  );
};

export default AutoExpandTextarea;
