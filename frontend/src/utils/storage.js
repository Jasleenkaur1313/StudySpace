import { useState, useEffect } from 'react';
// Only used for the theme choice (a small browser setting). All study data lives in MongoDB.
export function load(key, fallback) {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch { return fallback; }
}
export function save(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch { /* storage full or blocked */ } }
export function useLocalStorage(key, initial) {
  const [v, setV] = useState(() => load(key, initial));
  useEffect(() => save(key, v), [key, v]);
  return [v, setV];
}
