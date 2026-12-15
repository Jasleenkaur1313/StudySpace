// Deterministic, rule-based question generation.
// NOT an AI model. It finds definition-style sentences ("X is/are ...") in the text
// and turns them into questions. A real AI backend can replace `buildSession`
// with the same return shape: { questions, note, label }.
export const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const RE = /^((?:An?|The)\s+)?([A-Za-z][\w\- /()]{1,40}?)\s+(is|are|refers to|means|ensures|provides|allows|stores|uses|follows)\s+(.{12,})$/;

export function parseFacts(text = '') {
  const sentences = text.replace(/\s+/g, ' ').match(/[^.!?]+[.!?]/g) || [];
  const facts = [];
  for (const raw of sentences) {
    const s = raw.trim();
    const m = s.match(RE);
    if (!m) continue;
    const term = m[2].trim();
    if (term.split(' ').length > 5) continue;
    facts.push({ article: m[1] || '', term, verb: m[3], rest: m[4].replace(/[.!?]$/, ''), sentence: s });
  }
  return facts;
}

const labelFor = () => 'Generated from your document’s extracted text · rule-based, not AI';

export function buildSession(source, { mode, count = 8, difficulty = 'Medium' }) {
  let facts = parseFacts(source.text);
  if (difficulty === 'Easy') facts = [...facts].sort((a, b) => a.sentence.length - b.sentence.length);
  if (difficulty === 'Hard') facts = [...facts].sort((a, b) => b.sentence.length - a.sentence.length);
  const all = facts;
  let note = '';
  let n = Math.min(count, facts.length);
  if (mode === 'quiz' && all.length < 4) return { questions: [], note: 'This material has fewer than four concepts, so multiple-choice questions can’t be built from it.', label: labelFor(source) };
  if (n < count) note = `Only ${n} usable concepts were found in this material, so the session has ${n} items instead of ${count}. No extra facts were invented.`;
  facts = facts.slice(0, n);
  const questions = facts.map((f, i) => {
    const base = { id: `${mode}-${i}`, term: f.term, explanation: f.sentence };
    const other = all.filter((o) => o !== f);
    if (mode === 'quiz') {
      const opts = [f.term, ...other.slice((i * 2) % Math.max(other.length - 2, 1)).concat(other).filter((o, k, a) => a.findIndex((x) => x.term === o.term) === k).slice(0, 3).map((o) => o.term)];
      const options = opts.slice(0, 4).map((t, k) => ({ t, k })).sort((a, b) => ((a.k + i) % 4) - ((b.k + i) % 4)).map((o) => o.t);
      return { ...base, type: 'mcq', prompt: `Which concept is described here: “${cap(f.rest)}”?`, options, answer: f.term };
    }
    if (mode === 'tf') {
      const isTrue = i % 2 === 0 || other.length === 0;
      const swap = other[i % Math.max(other.length, 1)];
      const statement = isTrue ? f.sentence : `${f.article}${f.term} ${f.verb} ${swap.rest}.`;
      return { ...base, type: 'tf', prompt: statement.replace(/^(.)/, (c) => c.toUpperCase()), answer: isTrue, explanation: isTrue ? f.sentence : `Not quite. The material says: ${f.sentence}` };
    }
    if (mode === 'fill') {
      return { ...base, type: 'fill', prompt: f.sentence.replace(new RegExp(esc(f.term), 'i'), '_____'), answer: f.term };
    }
    if (mode === 'short') {
      const keywords = [...new Set(f.rest.toLowerCase().split(/[^a-z]+/).filter((w) => w.length > 5))].slice(0, 4);
      return { ...base, type: 'short', prompt: `In your own words, explain: ${f.term}.`, answer: f.sentence, keywords };
    }
    return { ...base, type: 'card', front: cap(f.term), back: f.sentence };
  });
  return { questions, note, label: labelFor(source) };
}

export function checkFill(input, answer) {
  const norm = (s) => s.toLowerCase().replace(/^(an?|the)\s+/, '').replace(/[^a-z0-9 ]/g, '').trim();
  return norm(input) === norm(answer);
}
