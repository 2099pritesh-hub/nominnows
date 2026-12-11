"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import Toolbar from "./Toolbar";

const SimpleModal = ({ isOpen, onClose, title, children }) => {
  if (!isOpen || typeof document === "undefined" || !document.body) return null;

  return createPortal(
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-lg w-full max-w-md shadow-lg">
        <div className="flex justify-between items-center mb-4 border-b pb-2">
          <h2 className="text-xl font-semibold">{title}</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-xl"
            aria-label="Close"
          >
            &times;
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body
  );
};

// Utility to save/restore caret
const saveCaret = () => {
  const sel = window.getSelection();
  return sel && sel.rangeCount > 0 ? sel.getRangeAt(0) : null;
};

const restoreCaret = (range) => {
  if (!range) return;
  const sel = window.getSelection();
  sel.removeAllRanges();
  sel.addRange(range);
};

const RichTextEditor = ({ initialContent = "", onChange }) => {
  const editorRef = useRef(null);
  const isUpdating = useRef(false);
  const inputTimeoutRef = useRef(null);

  const [history, setHistory] = useState([initialContent || "<p><br></p>"]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [formattingStates, setFormattingStates] = useState({});
  const [showLinkModal, setShowLinkModal] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");
  const [linkText, setLinkText] = useState("");
  const [showImageModal, setShowImageModal] = useState(false);
  const [imageUrl, setImageUrl] = useState("");

  const saveHistory = useCallback(() => {
    if (isUpdating.current || !editorRef.current) return;
  
    const html = editorRef.current.innerHTML;
    if (html && html !== history[historyIndex]) {
      setHistory((prev) => [...prev.slice(0, historyIndex + 1), html]);
      setHistoryIndex((prev) => prev + 1);
      if (onChange) onChange(html); 
    }
  }, [history, historyIndex, onChange]);
  

  const updateFormattingStates = useCallback(() => {
    setFormattingStates({
      bold: document.queryCommandState("bold"),
      italic: document.queryCommandState("italic"),
      underline: document.queryCommandState("underline"),
      strikeThrough: document.queryCommandState("strikeThrough"),
      superscript: document.queryCommandState("superscript"),
      subscript: document.queryCommandState("subscript"),
      insertOrderedList: document.queryCommandState("insertOrderedList"),
      insertUnorderedList: document.queryCommandState("insertUnorderedList"),
      justifyLeft: document.queryCommandState("justifyLeft"),
      justifyCenter: document.queryCommandState("justifyCenter"),
      justifyRight: document.queryCommandState("justifyRight"),
    });
  }, []);

  const handleInput = useCallback(() => {
    if (isUpdating.current) return;

    if (inputTimeoutRef.current) {
      clearTimeout(inputTimeoutRef.current);
    }

    inputTimeoutRef.current = setTimeout(() => {
      saveHistory();
      updateFormattingStates();
    }, 300);
  }, [saveHistory, updateFormattingStates]);

  const handleKeyDown = useCallback((e) => {
    if (e.key === "Enter") {
      document.execCommand("insertParagraph", false);
      saveHistory();
    }
  }, [saveHistory]);

  const execCommand = useCallback((command, value = null) => {
    if (!editorRef.current) return;
    editorRef.current.focus();
    document.execCommand(command, false, value);
    saveHistory();
    updateFormattingStates();
  }, [saveHistory, updateFormattingStates]);

  const undo = useCallback(() => {
    if (historyIndex > 0) {
      const range = saveCaret();
      isUpdating.current = true;
      const newIndex = historyIndex - 1;
      setHistoryIndex(newIndex);
      editorRef.current.innerHTML = history[newIndex];
      isUpdating.current = false;
      restoreCaret(range);
      onChange?.(history[newIndex]);
    }
  }, [history, historyIndex, onChange]);

  const redo = useCallback(() => {
    if (historyIndex < history.length - 1) {
      const range = saveCaret();
      isUpdating.current = true;
      const newIndex = historyIndex + 1;
      setHistoryIndex(newIndex);
      editorRef.current.innerHTML = history[newIndex];
      isUpdating.current = false;
      restoreCaret(range);
      onChange?.(history[newIndex]);
    }
  }, [history, historyIndex, onChange]);

  const handleInsertLink = () => {
    if (!linkUrl.trim()) return;
    editorRef.current.focus();
    const url = new URL(linkUrl);
    const text = linkText.trim();

    if (text) {
      document.execCommand("insertHTML", false,
        `<a href="${url}" target="_blank" rel="noopener noreferrer">${text}</a>`);
    } else {
      document.execCommand("createLink", false, url);
    }

    setShowLinkModal(false);
    setLinkUrl("");
    setLinkText("");
    saveHistory();
  };

  const handleInsertImage = () => {
    if (!imageUrl.trim()) return;

    const imgHtml = `<img src="${imageUrl}" alt="Image" style="max-width:100%; height:auto;" />`;
    editorRef.current.focus();
    document.execCommand("insertHTML", false, imgHtml);

    setShowImageModal(false);
    setImageUrl("");
    saveHistory();
  };

  // Runs only once to bind events
  useEffect(() => {
    const editor = editorRef.current;
    if (!editor) return;

    const handleSelectionChange = () => {
      if (!isUpdating.current) updateFormattingStates();
    };

    editor.addEventListener("input", handleInput);
    editor.addEventListener("keydown", handleKeyDown);
    document.addEventListener("selectionchange", handleSelectionChange);

    return () => {
      editor.removeEventListener("input", handleInput);
      editor.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("selectionchange", handleSelectionChange);
      if (inputTimeoutRef.current) clearTimeout(inputTimeoutRef.current);
    };
  }, []); // No dynamic deps here!

  // Runs when initial content changes (once or manually triggered)
  useEffect(() => {
    if (!editorRef.current) return;

    isUpdating.current = true;
    editorRef.current.innerHTML = initialContent || "<p><br></p>";
    setHistory([initialContent || "<p><br></p>"]);
    setHistoryIndex(0);
    isUpdating.current = false;
  }, []);

  return (
    <div className="border rounded-lg shadow bg-white">
      <Toolbar
        execCommand={execCommand}
        onUndo={undo}
        onRedo={redo}
        canUndo={historyIndex > 0}
        canRedo={historyIndex < history.length - 1}
        onOpenLinkModal={() => setShowLinkModal(true)}
        onOpenImageModal={() => setShowImageModal(true)}
        {...formattingStates}
      />

      <div
        ref={editorRef}
        contentEditable
        className="p-4 min-h-[200px] outline-none overflow-y-auto text-left"
        style={{
          fontSize: "16px",
          lineHeight: "1.5",
          color: "#333",
          direction: "ltr",
          unicodeBidi: "plaintext",
        }}
        role="textbox"
        aria-label="Rich text editor"
      />

      {/* Link Modal */}
      <SimpleModal
        isOpen={showLinkModal}
        onClose={() => setShowLinkModal(false)}
        title="Insert Link"
      >
        <div className="space-y-4">
          <input
            type="url"
            placeholder="https://example.com"
            className="w-full px-3 py-2 border rounded-md"
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
          />
          <input
            type="text"
            placeholder="Link Text (optional)"
            className="w-full px-3 py-2 border rounded-md"
            value={linkText}
            onChange={(e) => setLinkText(e.target.value)}
          />
          <div className="flex justify-end gap-2">
            <button onClick={() => setShowLinkModal(false)} className="px-4 py-2 border rounded-md">
              Cancel
            </button>
            <button
              onClick={handleInsertLink}
              className="px-4 py-2 bg-indigo-600 text-white rounded-md"
              disabled={!linkUrl}
            >
              Insert
            </button>
          </div>
        </div>
      </SimpleModal>

      {/* Image Modal */}
      <SimpleModal
        isOpen={showImageModal}
        onClose={() => setShowImageModal(false)}
        title="Insert Image"
      >
        <div className="space-y-4">
          <input
            type="url"
            placeholder="https://example.com/image.jpg"
            className="w-full px-3 py-2 border rounded-md"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
          />
          <div className="flex justify-end gap-2">
            <button onClick={() => setShowImageModal(false)} className="px-4 py-2 border rounded-md">
              Cancel
            </button>
            <button
              onClick={handleInsertImage}
              className="px-4 py-2 bg-indigo-600 text-white rounded-md"
              disabled={!imageUrl}
            >
              Insert
            </button>
          </div>
        </div>
      </SimpleModal>
    </div>
  );
};

export default RichTextEditor;
