// Step 1 (in the browser): read the text inside the file so we can practice and chat from it.
// Step 2: send the file + that text to the backend, which saves the file on disk and the details in MongoDB.
import { api } from './api.js';
import { extractPdfText } from '../utils/pdf.js';
import { extractPptxText } from '../utils/pptx.js';
export const ACCEPT = '.pdf,.txt,.md,.doc,.docx,.ppt,.pptx';
export const MAX_BYTES = 25 * 1024 * 1024;

export async function processFile(file) {
  const ext = file.name.split('.').pop().toLowerCase();
  if (file.size > MAX_BYTES) return { status: 'error', message: 'File is larger than 25 MB.' };
  try {
    if (ext === 'pdf') {
      const { text, pages } = await extractPdfText(file);
      if (text.replace(/\s/g, '').length < 80) return { status: 'no-text', pages, text: '', message: 'No readable text found. This may be a scanned PDF.' };
      return { status: 'ready', pages, text: text.slice(0, 60000) };
    }
    if (ext === 'pptx') {
      const { text, pages } = await extractPptxText(file);
      if (text.replace(/\s/g, '').length < 80) return { status: 'no-text', pages, text: '', message: 'No readable text found. The slides may be mostly images.' };
      return { status: 'ready', pages, text: text.slice(0, 60000) };
    }
    if (ext === 'txt' || ext === 'md') {
      const text = await file.text();
      return text.trim().length < 40 ? { status: 'no-text', text: '', message: 'The file has too little text.' } : { status: 'ready', text: text.slice(0, 60000) };
    }
    return { status: 'unsupported', text: '', message: 'Text extraction supports PDF, PPTX, TXT and MD files. This file was saved without readable text.' };
  } catch {
    return { status: 'error', text: '', message: 'The file couldn’t be read. It may be corrupted or password-protected.' };
  }
}

export const uploadFile = (file, fields) => {
  const form = new FormData();
  Object.entries(fields).forEach(([k, v]) => v !== undefined && v !== null && form.append(k, v));
  form.append('file', file); // the file must be added last
  return api('/uploads', 'POST', form);
};
export const updateUpload = (id, fields) => api('/uploads/' + id, 'PUT', fields);
export const deleteUpload = (id) => api('/uploads/' + id, 'DELETE');
