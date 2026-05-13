"use client"; // This component uses Tiptap hooks, so it must run on client side

import Emoji from "@tiptap/extension-emoji"; // Adds emoji support
import { EditorContent, useEditor } from "@tiptap/react"; // Provides editor UI and editor hook
import StarterKit from "@tiptap/starter-kit"; // Adds bold, italic, heading, bullet list, etc.

type Props = {
  value: string; // Current editor content
  onChange: (value: string) => void; // Sends changed content back to parent page
};

export default function RichTextEditor({ value, onChange }: Props) {
  const editor = useEditor({
    extensions: [
      StarterKit, // Basic editor tools
      Emoji.configure({
        enableEmoticons: true, // Converts emoticons like :) into emojis
      }),
    ],
    content: value, // Initial editor content
    immediatelyRender: false, // Prevents Next.js hydration issue
    onUpdate({ editor }) {
      onChange(editor.getHTML()); // Sends HTML content to parent page
    },
  });

  if (!editor) {
    return null; // Waits until editor is ready
  }

  return (
    <div className="rounded-md border bg-white">
      <div className="flex flex-wrap gap-2 border-b p-2">
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBold().run()}
          className="rounded border px-3 py-1 text-sm"
        >
          Bold
        </button>

        <button
          type="button"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className="rounded border px-3 py-1 text-sm"
        >
          Italic
        </button>

        <button
          type="button"
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 2 }).run()
          }
          className="rounded border px-3 py-1 text-sm"
        >
          Heading
        </button>

        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className="rounded border px-3 py-1 text-sm"
        >
          Bullet List
        </button>
      </div>

      <EditorContent
        editor={editor}
        className="min-h-[250px] p-4 outline-none prose max-w-none"
      />
    </div>
  );
}