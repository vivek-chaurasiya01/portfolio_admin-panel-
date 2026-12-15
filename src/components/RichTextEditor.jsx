import React from 'react';
import { Editor } from '@tinymce/tinymce-react';

export default function RichTextEditor({ value, onChange, height = 380 }) {
  return (
    <div className="rounded-[5px] overflow-hidden border border-slate-300 focus-within:border-emerald-600 transition-colors bg-white">
      <Editor
        tinymceScriptSrc="/tinymce/tinymce.min.js"
        licenseKey="gpl"
        value={value}
        onEditorChange={(content) => onChange(content)}
        init={{
          height,
          menubar: false,
          branding: false,
          promotion: false,
          plugins: [
            'advlist',
            'autolink',
            'lists',
            'link',
            'image',
            'charmap',
            'preview',
            'anchor',
            'searchreplace',
            'visualblocks',
            'code',
            'fullscreen',
            'insertdatetime',
            'table',
            'wordcount',
          ],
          toolbar:
            'undo redo | blocks | bold italic underline strikethrough | ' +
            'alignleft aligncenter alignright alignjustify | ' +
            'bullist numlist outdent indent | link image table | code fullscreen',
          content_style:
            "body { font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif; font-size: 14px; color: #0f172a; line-height: 1.7; padding: 8px 12px; } pre, code { font-family: 'Fira Code', monospace; background: #f1f5f9; padding: 2px 5px; border-radius: 4px; }",
        }}
      />
    </div>
  );
}
