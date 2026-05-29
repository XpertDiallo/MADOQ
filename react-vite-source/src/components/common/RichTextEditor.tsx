import { useEffect, useMemo, useState } from 'react';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Mention from '@tiptap/extension-mention';
import { Bold, Italic, List, Paperclip, Send } from 'lucide-react';
import clsx from 'clsx';
import { users } from '../../data/mockData';

interface RichTextEditorProps {
  value?: string;
  onChange?: (html: string) => void;
  placeholder?: string;
  compact?: boolean;
  withActions?: boolean;
  onSubmit?: (html: string) => void;
  submitLabel?: string;
}

export function RichTextEditor({
  value = '',
  onChange,
  placeholder = 'Saisir une description…',
  compact = false,
  withActions = false,
  onSubmit,
  submitLabel = 'Publier',
}: RichTextEditorProps) {
  const [mentionQuery, setMentionQuery] = useState<string | null>(null);
  const suggestions = useMemo(() => {
    if (mentionQuery === null) return [];
    const q = mentionQuery.toLowerCase();
    return users.filter((user) => user.name.toLowerCase().includes(q) || user.department.toLowerCase().includes(q)).slice(0, 4);
  }, [mentionQuery]);

  const editor = useEditor({
    extensions: [
      StarterKit,
      Mention.configure({
        HTMLAttributes: { class: 'mention-pill' },
        renderText: ({ node }) => `@${node.attrs.label ?? node.attrs.id}`,
        renderHTML: ({ node }) => ['span', { class: 'mention-pill', 'data-id': node.attrs.id }, `@${node.attrs.label ?? node.attrs.id}`],
      }),
    ],
    content: value,
    editorProps: {
      attributes: {
        class: clsx(
          'prose-editor focus:outline-none',
          compact ? 'min-h-[74px] px-3 py-2 text-sm' : 'min-h-[122px] px-3.5 py-3 text-sm',
        ),
        'data-placeholder': placeholder,
      },
    },
    onUpdate: ({ editor: activeEditor }) => {
      const html = activeEditor.getHTML();
      onChange?.(html);
      const text = activeEditor.getText();
      const found = text.match(/@([\p{L}.-]*)$/u);
      setMentionQuery(found ? found[1] : null);
    },
  });

  useEffect(() => {
    if (editor && value !== editor.getHTML() && value === '') editor.commands.clearContent();
  }, [editor, value]);

  const insertMention = (id: string, label: string) => {
    if (!editor) return;
    const { from } = editor.state.selection;
    const textBefore = editor.state.doc.textBetween(0, from, '\n', '\0');
    const match = textBefore.match(/@([\p{L}.-]*)$/u);
    const fromPosition = match ? from - match[0].length : from;
    editor.chain().focus().deleteRange({ from: fromPosition, to: from }).insertContent([
      { type: 'mention', attrs: { id, label } },
      { type: 'text', text: ' ' },
    ]).run();
    setMentionQuery(null);
  };

  return (
    <div className="relative rounded-lg border border-slate-200 bg-white focus-within:border-brand-700/45 focus-within:ring-2 focus-within:ring-brand-700/10">
      <div className="flex items-center gap-1 border-b border-slate-100 px-2 py-1.5">
        <button type="button" aria-label="Gras" onClick={() => editor?.chain().focus().toggleBold().run()} className={clsx('editor-button', editor?.isActive('bold') && 'is-active')}><Bold className="h-4 w-4" /></button>
        <button type="button" aria-label="Italique" onClick={() => editor?.chain().focus().toggleItalic().run()} className={clsx('editor-button', editor?.isActive('italic') && 'is-active')}><Italic className="h-4 w-4" /></button>
        <button type="button" aria-label="Liste" onClick={() => editor?.chain().focus().toggleBulletList().run()} className={clsx('editor-button', editor?.isActive('bulletList') && 'is-active')}><List className="h-4 w-4" /></button>
        {withActions && <button type="button" aria-label="Joindre un fichier" className="editor-button ml-auto"><Paperclip className="h-4 w-4" /></button>}
      </div>
      <EditorContent editor={editor} />
      {suggestions.length > 0 && (
        <div className="absolute bottom-full left-3 z-10 mb-2 min-w-60 overflow-hidden rounded-lg border border-slate-200 bg-white p-1 shadow-panel" aria-label="Suggestions de mention">
          {suggestions.map((user) => (
            <button key={user.id} type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => insertMention(user.id, user.name)} className="focus-ring flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-sm hover:bg-brand-50">
              <span className="font-medium text-slate-800">@{user.name}</span>
              <span className="text-xs text-slate-500">{user.department}</span>
            </button>
          ))}
        </div>
      )}
      {withActions && (
        <div className="flex justify-end border-t border-slate-100 p-2">
          <button type="button" onClick={() => editor && onSubmit?.(editor.getHTML())} className="btn-primary px-3 py-2 text-sm">
            <Send className="h-4 w-4" />{submitLabel}
          </button>
        </div>
      )}
    </div>
  );
}
