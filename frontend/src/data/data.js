// Fixed labels used by the screens. The real data (subjects, resources, uploads...) comes from MongoDB.
export const TYPES = { notes: 'Notes', pdf: 'PDF', book: 'Book', practice: 'Practice questions', link: 'External link' };
export const SOURCES = ['Verified Source', 'Syllabus Mapped', 'External Resource'];

export const MODES = {
  quiz: { label: 'Quiz', desc: 'Multiple choice with instant feedback.', icon: 'list' },
  flash: { label: 'Flashcards', desc: 'Flip, shuffle and sort what you know.', icon: 'layers' },
  tf: { label: 'True or False', desc: 'Judge statements from your material.', icon: 'check' },
  fill: { label: 'Fill in the Blanks', desc: 'Recall the missing term.', icon: 'pen' },
  short: { label: 'Short Answer', desc: 'Write it out, then self-check.', icon: 'text' },
  quick: { label: 'Quick Revision', desc: 'Rapid-fire key definitions.', icon: 'zap' },
};
