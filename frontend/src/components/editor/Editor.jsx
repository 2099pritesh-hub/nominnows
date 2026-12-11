'use client';

import { useState, useRef, useEffect } from 'react';
import Toolbar from './Toolbar';
import './Editor.css';

const Editor = ({ data = '', onChange }) => {
  const editorRef = useRef(null);
  const [history, setHistory] = useState({
    undoStack: [],
    redoStack: [],
    current: null
  });
  const [isFocused, setIsFocused] = useState(false);

  // Initialize editor with provided data
  useEffect(() => {
    if (editorRef.current && data !== editorRef.current.innerHTML) {
      editorRef.current.innerHTML = data || '<p><br></p>';
      setHistory({
        undoStack: [],
        redoStack: [],
        current: data
      });
    }
  }, [data]);

  // Save current state to history
  const saveState = () => {
    if (!editorRef.current) return;
    
    const html = editorRef.current.innerHTML;
    if (history.current === html) return;

    setHistory(prev => ({
      undoStack: [...prev.undoStack, prev.current].filter(Boolean),
      redoStack: [],
      current: html
    }));
    
    // Call onChange callback if provided
    if (onChange) {
      onChange(html);
    }
  };

  // Execute command
  const execCommand = (command, value = null) => {
    if (!editorRef.current) return;
    
    saveState();
    document.execCommand(command, false, value);
    setIsFocused(true);
    editorRef.current.focus();
  };

  // Handle editor input
  const handleInput = () => {
    if (!editorRef.current) return;
    const html = editorRef.current.innerHTML;
    saveState();
  };

  // Handle paste event to clean up formatting
  const handlePaste = (e) => {
    e.preventDefault();
    const text = (e.clipboardData || window.clipboardData).getData('text/plain');
    document.execCommand('insertText', false, text);
    saveState();
  };

  // Undo action
  const undo = () => {
    if (history.undoStack.length === 0) return;
    
    const newCurrent = history.undoStack[history.undoStack.length - 1];
    setHistory(prev => ({
      undoStack: prev.undoStack.slice(0, -1),
      redoStack: [...prev.redoStack, prev.current],
      current: newCurrent
    }));
    
    if (editorRef.current) {
      editorRef.current.innerHTML = newCurrent;
      if (onChange) onChange(newCurrent);
    }
  };

  // Redo action
  const redo = () => {
    if (history.redoStack.length === 0) return;
    
    const newCurrent = history.redoStack[history.redoStack.length - 1];
    setHistory(prev => ({
      undoStack: [...prev.undoStack, prev.current],
      redoStack: prev.redoStack.slice(0, -1),
      current: newCurrent
    }));
    
    if (editorRef.current) {
      editorRef.current.innerHTML = newCurrent;
      if (onChange) onChange(newCurrent);
    }
  };

  // Handle editor focus
  const handleFocus = () => {
    setIsFocused(true);
  };

  // Handle editor blur
  const handleBlur = () => {
    setIsFocused(false);
    saveState();
  };

  return (
    <div className={`editor-container ${isFocused ? 'focused' : ''}`}>
      <Toolbar 
        execCommand={execCommand}
        canUndo={history.undoStack.length > 0}
        canRedo={history.redoStack.length > 0}
        onUndo={undo}
        onRedo={redo}
      />
      <div
        ref={editorRef}
        className="editable-area"
        contentEditable
        onInput={handleInput}
        onPaste={handlePaste}
        onFocus={handleFocus}
        onBlur={handleBlur}
        dangerouslySetInnerHTML={{ __html: data || '<p><br></p>' }}
      />
    </div>
  );
};

export default Editor;