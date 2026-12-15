export const validateEmail = (v) => (!v ? 'Enter your email address.' : /^\S+@\S+\.\S+$/.test(v) ? '' : 'That email address doesn’t look right.');
export const validateName = (v) => (v.trim().length < 2 ? 'Enter your full name.' : '');

// Same rule as the server: 8+ characters, capital, small letter, number and symbol.
export const validatePassword = (v) => {
  if (!v) return 'Enter a password.';
  if (v.length < 8) return 'Use at least 8 characters.';
  if (!/[a-z]/.test(v)) return 'Add a small letter (a-z).';
  if (!/[A-Z]/.test(v)) return 'Add a capital letter (A-Z).';
  if (!/\d/.test(v)) return 'Add a number (0-9).';
  if (!/[^A-Za-z0-9]/.test(v)) return 'Add a symbol like ! @ # $.';
  return '';
};
