// One small helper used by every service. It calls the backend and returns the JSON answer.
// If the server says something went wrong, it throws an Error with the server's message.
export async function api(path, method = 'GET', body) {
  const options = { method, credentials: 'include', headers: {} };
  if (body instanceof FormData) options.body = body; // file upload
  else if (body) { options.headers['Content-Type'] = 'application/json'; options.body = JSON.stringify(body); }

  let res;
  try { res = await fetch('/api' + path, options); }
  catch { throw new Error('Cannot reach the server. Is the backend running?'); }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Something went wrong.');
  return data;
}
