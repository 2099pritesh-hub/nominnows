"use client";
import React, { useState, useEffect, useRef } from "react";

const InlineTaskInput = ({ onSubmit, onCancel }) => {
  const [value, setValue] = useState("");
  const inputRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && value.trim() !== "") {
      e.preventDefault();
      onSubmit(value.trim());
      setValue(""); // clear input
    } else if (e.key === "Escape") {
      onCancel();
    }
  };

  return (
    <input
      ref={inputRef}
      value={value}
      onChange={(e) => setValue(e.target.value)}
      onKeyDown={handleKeyDown}
      onBlur={() => onCancel()}
      placeholder="Enter task title"
      className="w-full px-2 py-1 border border-gray-300 rounded text-sm text-gray-700"
    />
  );
};

export default InlineTaskInput;
