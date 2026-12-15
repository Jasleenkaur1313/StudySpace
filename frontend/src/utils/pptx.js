// Browser-side PowerPoint (.pptx) text extraction. A .pptx is a zip of XML slides.
import JSZip from 'jszip';

const decode = (s) => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'");

export async function extractPptxText(file) {
  const zip = await JSZip.loadAsync(await file.arrayBuffer());
  const slides = Object.keys(zip.files)
    .filter((n) => /^ppt\/slides\/slide\d+\.xml$/.test(n))
    .sort((a, b) => parseInt(a.match(/\d+/)[0], 10) - parseInt(b.match(/\d+/)[0], 10));
  let text = '';
  for (const name of slides) {
    const xml = await zip.files[name].async('string');
    // One paragraph (<a:p>) = one bullet/line; join its text runs, then end it with a full stop.
    const paras = [...xml.matchAll(/<a:p>([\s\S]*?)<\/a:p>/g)]
      .map((p) => decode([...p[1].matchAll(/<a:t>([^<]*)<\/a:t>/g)].map((m) => m[1]).join('')).trim())
      .filter(Boolean)
      .map((t) => (/[.!?:]$/.test(t) ? t.replace(/:$/, '.') : t + '.'));
    text += paras.join(' ') + '\n';
  }
  return { text: text.trim(), pages: slides.length };
}
