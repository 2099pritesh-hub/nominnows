// components/editor/Toolbar.jsx
import React from 'react';
// If you want to use Lucide icons as in previous versions, import them here
// import { Bold, Italic, Underline, Strikethrough, Superscript, Subscript, List, ListOrdered, AlignLeft, AlignCenter, AlignRight, Link, Image as ImageIcon, RotateCcw, RotateCw, MinusCircle } from 'lucide-react';

const ToolbarButton = ({
  active,
  onClick,
  children,
  title,
  disabled = false
}) => (
  <button
    type="button"
    onClick={onClick}
    title={title}
    disabled={disabled}
    className={`p-2 rounded hover:bg-gray-100 ${active ? 'bg-indigo-200 text-indigo-800' : 'bg-white text-gray-700'} ${ // More distinct active state
      disabled ? 'opacity-50 cursor-not-allowed' : ''
    } border border-gray-300 shadow-sm flex items-center justify-center`} // Added border and shadow for better look
    aria-label={title}
    aria-pressed={active}
  >
    {children}
  </button>
);

const ToolbarSeparator = () => (
  <div className="border-r border-gray-300 h-6 mx-1"></div>
);

const Toolbar = ({
  execCommand,
  canUndo,
  canRedo,
  bold: isBold,
  italic: isItalic,
  underline: isUnderline,
  strikethrough: isStrikethrough,
  superscript: isSuperscript,
  subscript: isSubscript,
  unorderedList: isUnorderedList,
  orderedList: isOrderedList,
  justifyLeft: isJustifyLeft,
  justifyCenter: isJustifyCenter,
  justifyRight: isJustifyRight,
  onOpenLinkModal,
  onOpenImageModal
}) => {
  return (
    <div className="flex flex-wrap items-center gap-1 p-2 border-b border-gray-300 bg-gray-50 rounded-t-lg"> {/* Added rounded-t-lg */}
      {/* Undo/Redo */}
      <ToolbarButton
        onClick={() => execCommand('undo')}
        title="Undo"
        disabled={!canUndo}
      >
        {/* Using standard emojis for now based on your code, but Lucide icons are recommended */}
        <span aria-hidden="true">↩️</span>
      </ToolbarButton>

      <ToolbarButton
        onClick={() => execCommand('redo')}
        title="Redo"
        disabled={!canRedo}
      >
        <span aria-hidden="true">↪️</span>
      </ToolbarButton>

      <ToolbarSeparator />

      {/* Text formatting */}
      <ToolbarButton
        onClick={() => execCommand('bold')}
        title="Bold"
        active={isBold}
      >
        <span aria-hidden="true" className="font-bold">B</span>
      </ToolbarButton>

      <ToolbarButton
        onClick={() => execCommand('italic')}
        title="Italic"
        active={isItalic}
      >
        <span aria-hidden="true" className="italic">I</span>
      </ToolbarButton>

      <ToolbarButton
        onClick={() => execCommand('underline')}
        title="Underline"
        active={isUnderline}
      >
        <span aria-hidden="true" className="underline">U</span>
      </ToolbarButton>

      <ToolbarButton
        onClick={() => execCommand('strikeThrough')}
        title="Strikethrough"
        active={isStrikethrough}
      >
        <span aria-hidden="true" className="line-through">S</span>
      </ToolbarButton>

      <ToolbarButton
        onClick={() => execCommand('superscript')}
        title="Superscript"
        active={isSuperscript}
      >
        <span aria-hidden="true">X<sup>2</sup></span>
      </ToolbarButton>

      <ToolbarButton
        onClick={() => execCommand('subscript')}
        title="Subscript"
        active={isSubscript}
      >
        <span aria-hidden="true">X<sub>2</sub></span>
      </ToolbarButton>

      <ToolbarSeparator />

      {/* Lists */}
      <ToolbarButton
        onClick={() => execCommand('insertUnorderedList')}
        title="Bullet List"
        active={isUnorderedList}
      >
        <span aria-hidden="true">• List</span>
      </ToolbarButton>

      <ToolbarButton
        onClick={() => execCommand('insertOrderedList')}
        title="Numbered List"
        active={isOrderedList}
      >
        <span aria-hidden="true">1. List</span>
      </ToolbarButton>

      <ToolbarSeparator />

      {/* Alignment */}
      <ToolbarButton
        onClick={() => execCommand('justifyLeft')}
        title="Align Left"
        active={isJustifyLeft}
      >
        <span aria-hidden="true">⬅️</span> {/* Changed to more common arrows */}
      </ToolbarButton>

      <ToolbarButton
        onClick={() => execCommand('justifyCenter')}
        title="Align Center"
        active={isJustifyCenter}
      >
        <span aria-hidden="true">↔️</span> {/* Changed to more common arrows */}
      </ToolbarButton>

      <ToolbarButton
        onClick={() => execCommand('justifyRight')}
        title="Align Right"
        active={isJustifyRight}
      >
        <span aria-hidden="true">➡️</span> {/* Changed to more common arrows */}
      </ToolbarButton>

      <ToolbarSeparator />

      {/* Links & Images */}
      <ToolbarButton
        onClick={onOpenLinkModal}
        title="Insert Link"
      >
        <span aria-hidden="true">🔗</span>
      </ToolbarButton>

      <ToolbarButton
        onClick={onOpenImageModal}
        title="Insert Image"
      >
        <span aria-hidden="true">🖼️</span>
      </ToolbarButton>

      {/* Clear Formatting */}
      <ToolbarButton
        onClick={() => execCommand('removeFormat')}
        title="Clear Formatting"
      >
        <span aria-hidden="true">🚫</span> {/* Using a common 'no' symbol */}
      </ToolbarButton>

      {/* Heading dropdown */}
      <select
        onChange={(e) => execCommand('formatBlock', e.target.value)}
        defaultValue=""
        title="Headings"
        className="px-2 py-1.5 border border-gray-300 rounded bg-white text-gray-700 hover:border-gray-400 cursor-pointer text-sm"
      >
        <option value="" disabled>Format</option>
        <option value="h1">Heading 1</option>
        <option value="h2">Heading 2</option>
        <option value="h3">Heading 3</option>
        <option value="p">Paragraph</option>
      </select>

      {/* Font Size Dropdown */}
      <select
        onChange={(e) => execCommand('fontSize', e.target.value)}
        defaultValue=""
        title="Font Size"
        className="px-2 py-1.5 border border-gray-300 rounded bg-white text-gray-700 hover:border-gray-400 cursor-pointer text-sm"
      >
        <option value="" disabled>Size</option>
        {[1, 2, 3, 4, 5, 6, 7].map(size => (
          <option key={size} value={size}>{size * 3 + 8}px</option>
        ))}
      </select>

      {/* Font Color Picker */}
      <input
        type="color"
        title="Font Color"
        onChange={(e) => execCommand('foreColor', e.target.value)}
        className="w-8 h-8 p-0 border border-gray-300 rounded cursor-pointer"
      />

      {/* Highlight Color Picker */}
      <input
        type="color"
        title="Highlight Color"
        onChange={(e) => execCommand('backColor', e.target.value)}
        className="w-8 h-8 p-0 border border-gray-300 rounded cursor-pointer"
      />
    </div>
  );
};

export default Toolbar;