'use client';

import dynamic from 'next/dynamic';
import React from 'react';

const CKEditor = dynamic(
  () => import('@ckeditor/ckeditor5-react').then(mod => mod.CKEditor),
  { ssr: false }
);

const ClassicEditor = require('@ckeditor/ckeditor5-build-classic');

const CkEditorClient = ({ data, onChange }) => {
  return (
    <CKEditor
      editor={ClassicEditor}
      data={data || ""}  // ✅ Prevent undefined error
      onChange={(event, editor) => {
        const value = editor.getData();
        onChange(value);
      }}
    />
  );
};

export default CkEditorClient;
