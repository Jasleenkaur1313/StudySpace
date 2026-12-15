import AppError from './AppError.js';

// Sends the chat to Google Gemini and returns the answer text.
export async function askAI(history, upload) {
  if (!process.env.GEMINI_API_KEY) throw new AppError(503, 'The AI key is missing. Add GEMINI_API_KEY in backend/.env and restart the server.');

  let system = 'You are StudySpace Study Assistant, a friendly tutor for college students who are beginners. '
    + 'Help with Data Structures, DBMS, Operating Systems, AI, and web development (MongoDB, Mongoose, Express, React, Node). '
    + 'Explain in simple words with short examples. Keep answers short and clear.';
  if (upload) system += `\n\nThe student selected this material called "${upload.title}". Use it to answer:\n${upload.text.slice(0, 12000)}`;

  while (history[0]?.role === 'model') history.shift(); // Gemini needs the first message to be from the user

  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${process.env.AI_MODEL || 'gemini-3.5-flash-lite'}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: history.map((m) => ({ role: m.role, parts: [{ text: m.text }] })),
    }),
  });
  const data = await res.json();
  if (!res.ok) throw new AppError(502, data.error?.message || 'The AI service had a problem.');
  return data.candidates?.[0]?.content?.parts?.map((p) => p.text).join('') || 'Sorry, I could not answer that.';
}
