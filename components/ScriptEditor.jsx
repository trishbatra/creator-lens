'use client';

import React, { useCallback } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import Highlight from '@tiptap/extension-highlight';
import { TextStyle } from '@tiptap/extension-text-style';
import {
  Bold, Italic, Underline as UnderlineIcon, Strikethrough,
  Highlighter, Heading2, Heading3, List, Undo2, Redo2,
} from 'lucide-react';

const ToolbarBtn = ({ onClick, active, title, children }) => (
  <button
    type="button"
    onClick={onClick}
    title={title}
    className="flex h-7 w-7 items-center justify-center rounded-md transition-all duration-150"
    style={{
      background: active ? 'rgba(255,51,51,0.15)' : 'transparent',
      color: active ? 'var(--accent)' : 'var(--text-3)',
      border: active ? '1px solid rgba(255,51,51,0.3)' : '1px solid transparent',
    }}
    onMouseEnter={e => { if (!active) { e.currentTarget.style.background = 'var(--surface-3)'; e.currentTarget.style.color = 'var(--text-1)'; }}}
    onMouseLeave={e => { if (!active) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-3)'; }}}
  >
    {children}
  </button>
);

const Divider = () => (
  <div className="h-5 w-px mx-1 flex-shrink-0" style={{ background: 'var(--border)' }} />
);

const COLORS = [
  { label: 'White', value: '#ffffff' },
  { label: 'Red', value: '#ff3333' },
  { label: 'Orange', value: '#fb923c' },
  { label: 'Yellow', value: '#fbbf24' },
  { label: 'Green', value: '#34d399' },
  { label: 'Blue', value: '#60a5fa' },
  { label: 'Purple', value: '#a78bfa' },
  { label: 'Muted', value: '#6b7280' },
];

const HIGHLIGHTS = [
  { label: 'Yellow', value: '#fef08a' },
  { label: 'Green', value: '#bbf7d0' },
  { label: 'Red', value: '#fecaca' },
  { label: 'Blue', value: '#bfdbfe' },
  { label: 'Purple', value: '#e9d5ff' },
];

export default function ScriptEditor({ initialContent, onSave, onCancel }) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({ code: false, codeBlock: false }),
      Underline,
      Highlight.configure({ multicolor: true }),
      TextStyle,
    ],
    content: initialContent
      ? `<p>${initialContent.replace(/\n\n/g, '</p><p>').replace(/\n/g, '<br>')}</p>`
      : '<p></p>',
    editorProps: {
      attributes: {
        class: 'tiptap-editor focus:outline-none',
        style: 'min-height: 300px; padding: 0;',
      },
    },
  });

  const getContent = useCallback(() => {
    if (!editor) return '';
    return editor.getText({ blockSeparator: '\n\n' });
  }, [editor]);

  if (!editor) return null;

  return (
    <div className="flex flex-col gap-3">
      {/* Toolbar */}
      <div
        className="flex flex-wrap items-center gap-0.5 rounded-xl px-3 py-2"
        style={{ background: 'var(--surface-3)', border: '1px solid var(--border)' }}
      >
        {/* History */}
        <ToolbarBtn onClick={() => editor.chain().focus().undo().run()} title="Undo">
          <Undo2 className="h-3.5 w-3.5" />
        </ToolbarBtn>
        <ToolbarBtn onClick={() => editor.chain().focus().redo().run()} title="Redo">
          <Redo2 className="h-3.5 w-3.5" />
        </ToolbarBtn>

        <Divider />

        {/* Format */}
        <ToolbarBtn onClick={() => editor.chain().focus().toggleBold().run()} active={editor.isActive('bold')} title="Bold">
          <Bold className="h-3.5 w-3.5" />
        </ToolbarBtn>
        <ToolbarBtn onClick={() => editor.chain().focus().toggleItalic().run()} active={editor.isActive('italic')} title="Italic">
          <Italic className="h-3.5 w-3.5" />
        </ToolbarBtn>
        <ToolbarBtn onClick={() => editor.chain().focus().toggleUnderline().run()} active={editor.isActive('underline')} title="Underline">
          <UnderlineIcon className="h-3.5 w-3.5" />
        </ToolbarBtn>
        <ToolbarBtn onClick={() => editor.chain().focus().toggleStrike().run()} active={editor.isActive('strike')} title="Strikethrough">
          <Strikethrough className="h-3.5 w-3.5" />
        </ToolbarBtn>

        <Divider />

        {/* Headings */}
        <ToolbarBtn onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} active={editor.isActive('heading', { level: 2 })} title="Heading 2">
          <Heading2 className="h-3.5 w-3.5" />
        </ToolbarBtn>
        <ToolbarBtn onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} active={editor.isActive('heading', { level: 3 })} title="Heading 3">
          <Heading3 className="h-3.5 w-3.5" />
        </ToolbarBtn>
        <ToolbarBtn onClick={() => editor.chain().focus().toggleBulletList().run()} active={editor.isActive('bulletList')} title="Bullet list">
          <List className="h-3.5 w-3.5" />
        </ToolbarBtn>

        <Divider />

        {/* Text colors */}
        <div className="flex items-center gap-0.5">
          {COLORS.map(c => (
            <button
              key={c.value}
              type="button"
              title={`Color: ${c.label}`}
              onClick={() => editor.chain().focus().setMark('textStyle', { color: c.value }).run()}
              className="h-4 w-4 rounded-full border transition-transform hover:scale-110"
              style={{
                background: c.value,
                borderColor: editor.isActive('textStyle', { color: c.value }) ? 'white' : 'rgba(255,255,255,0.2)',
              }}
            />
          ))}
        </div>

        <Divider />

        {/* Highlights */}
        <div className="flex items-center gap-0.5">
          <Highlighter className="h-3 w-3 mr-0.5 flex-shrink-0" style={{ color: 'var(--text-3)' }} />
          {HIGHLIGHTS.map(h => (
            <button
              key={h.value}
              type="button"
              title={`Highlight: ${h.label}`}
              onClick={() => editor.chain().focus().toggleHighlight({ color: h.value }).run()}
              className="h-4 w-4 rounded border transition-transform hover:scale-110"
              style={{
                background: h.value,
                borderColor: editor.isActive('highlight', { color: h.value }) ? '#374151' : 'rgba(0,0,0,0.1)',
              }}
            />
          ))}
          <button
            type="button"
            title="Remove highlight"
            onClick={() => editor.chain().focus().unsetHighlight().run()}
            className="ml-0.5 px-1.5 py-0.5 rounded text-[9px] font-mono font-bold transition-all"
            style={{ color: 'var(--text-3)', border: '1px solid var(--border)' }}
            onMouseEnter={e => { e.currentTarget.style.color = 'var(--text-1)'; e.currentTarget.style.borderColor = 'var(--border-strong)'; }}
            onMouseLeave={e => { e.currentTarget.style.color = 'var(--text-3)'; e.currentTarget.style.borderColor = 'var(--border)'; }}
          >
            clear
          </button>
        </div>
      </div>

      {/* Editor area */}
      <div
        className="rounded-xl px-5 py-4"
        style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', minHeight: '280px' }}
        onClick={() => editor.commands.focus()}
      >
        <EditorContent editor={editor} />
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between">
        <button
          onClick={onCancel}
          className="text-sm font-semibold transition-colors"
          style={{ color: 'var(--text-3)' }}
          onMouseEnter={e => (e.currentTarget.style.color = 'var(--text-1)')}
          onMouseLeave={e => (e.currentTarget.style.color = 'var(--text-3)')}
        >
          ← Cancel
        </button>
        <button
          onClick={() => onSave(getContent())}
          className="rounded-xl px-5 py-2.5 font-mono text-sm font-bold text-white transition-all"
          style={{ background: 'var(--accent)', boxShadow: '0 0 16px rgba(255,51,51,0.3)' }}
          onMouseEnter={e => { e.currentTarget.style.background = 'var(--accent-hover)'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'var(--accent)'; }}
        >
          Save changes
        </button>
      </div>

      <style>{`
        .tiptap-editor p { margin-bottom: 0.75rem; line-height: 1.75; font-size: 0.875rem; color: var(--text-1); }
        .tiptap-editor h2 { font-size: 1.1rem; font-weight: 700; margin-bottom: 0.5rem; color: var(--text-1); }
        .tiptap-editor h3 { font-size: 1rem; font-weight: 600; margin-bottom: 0.5rem; color: var(--text-1); }
        .tiptap-editor ul { padding-left: 1.25rem; margin-bottom: 0.75rem; }
        .tiptap-editor li { margin-bottom: 0.25rem; font-size: 0.875rem; color: var(--text-1); }
        .tiptap-editor strong { font-weight: 700; }
        .tiptap-editor em { font-style: italic; }
        .tiptap-editor s { text-decoration: line-through; }
        .tiptap-editor mark { padding: 0.1em 0.2em; border-radius: 3px; }
        .tiptap-editor p:last-child { margin-bottom: 0; }
      `}</style>
    </div>
  );
}
