import Subject from '../models/Subject.js';
import Resource from '../models/Resource.js';

const subjects = [
  { slug: 'dsa', name: 'Data Structures and Algorithms', short: 'DSA', icon: 'binary',
    description: 'Arrays, linked lists, trees, graphs and the algorithms that run on them.',
    units: [
      { id: 'u1', title: 'Unit 1: Arrays', topics: ['Array basics', 'Two pointers', 'Sliding window'] },
      { id: 'u2', title: 'Unit 2: Linked Lists', topics: ['Singly linked list', 'Doubly linked list'] },
      { id: 'u3', title: 'Unit 3: Stacks & Queues', topics: ['Stack', 'Queue', 'Applications'] },
      { id: 'u4', title: 'Unit 4: Trees', topics: ['Binary trees', 'Binary search trees'] },
      { id: 'u5', title: 'Unit 5: Graphs', topics: ['Representation', 'BFS and DFS'] },
      { id: 'u6', title: 'Unit 6: Hashing', topics: ['Hash functions', 'Collision handling'] } ] },
  { slug: 'dbms', name: 'Database Management Systems', short: 'DBMS', icon: 'database',
    description: 'Relational design, SQL, normalization and transaction management.',
    units: [
      { id: 'u1', title: 'Unit 1: Relational Model', topics: ['Keys', 'ER diagrams'] },
      { id: 'u2', title: 'Unit 2: SQL', topics: ['Queries', 'Joins', 'Indexes'] },
      { id: 'u3', title: 'Unit 3: Normalization', topics: ['1NF to BCNF', 'Functional dependencies'] },
      { id: 'u4', title: 'Unit 4: Transactions', topics: ['ACID', 'Concurrency', 'Deadlock'] } ] },
  { slug: 'os', name: 'Operating Systems', short: 'OS', icon: 'cpu',
    description: 'Processes, scheduling, memory management and synchronization.',
    units: [
      { id: 'u1', title: 'Unit 1: Processes & Threads', topics: ['Process states', 'Context switch'] },
      { id: 'u2', title: 'Unit 2: CPU Scheduling', topics: ['FCFS, SJF', 'Round robin'] },
      { id: 'u3', title: 'Unit 3: Synchronization', topics: ['Semaphores', 'Deadlock'] },
      { id: 'u4', title: 'Unit 4: Memory', topics: ['Paging', 'Virtual memory'] } ] },
  { slug: 'ai', name: 'Artificial Intelligence', short: 'AI', icon: 'bot',
    description: 'Search, learning, neural networks and language understanding.',
    units: [
      { id: 'u1', title: 'Unit 1: Search', topics: ['BFS', 'Heuristics'] },
      { id: 'u2', title: 'Unit 2: Machine Learning', topics: ['Supervised', 'Unsupervised', 'Overfitting'] },
      { id: 'u3', title: 'Unit 3: Neural Networks', topics: ['Layers', 'Training'] },
      { id: 'u4', title: 'Unit 4: NLP', topics: ['Language models', 'Applications'] } ] },
];

// [subject, unit, title, type, source, date, url]
const G = 'https://www.geeksforgeeks.org/';
const resources = [
  ['dsa', 'u1', 'Arrays: Complete Notes', 'notes', 'Syllabus Mapped', '2026-10-20', G + 'array-data-structure/'],
  ['dsa', 'u1', 'Two Pointer Problems', 'practice', 'Syllabus Mapped', '2026-10-18', G + 'two-pointers-technique/'],
  ['dsa', 'u3', 'DSA Complete Tutorial', 'pdf', 'Syllabus Mapped', '2026-10-17', G + 'dsa-tutorial-learn-data-structures-and-algorithms/'],
  ['dsa', 'u4', 'Introduction to Algorithms (CLRS)', 'book', 'Verified Source', '2026-10-02', 'https://mitpress.mit.edu/9780262046305/introduction-to-algorithms/'],
  ['dsa', 'u5', 'VisuAlgo: Graph Traversal', 'link', 'External Resource', '2026-10-09', 'https://visualgo.net'],
  ['dbms', 'u1', 'DBMS Tutorial', 'notes', 'Syllabus Mapped', '2026-10-19', G + 'dbms/'],
  ['dbms', 'u2', 'SQL Practice Exercises', 'practice', 'Syllabus Mapped', '2026-10-16', 'https://www.w3schools.com/sql/sql_exercises.asp'],
  ['dbms', 'u4', 'Transactions and ACID Explained', 'pdf', 'Syllabus Mapped', '2026-10-12', G + 'acid-properties-in-dbms/'],
  ['dbms', 'u1', 'Database System Concepts', 'book', 'Verified Source', '2026-09-30', 'https://www.db-book.com/'],
  ['dbms', 'u2', 'SQL Tutorial', 'link', 'External Resource', '2026-10-05', 'https://www.w3schools.com/sql/'],
  ['os', 'u1', 'Operating System Concepts', 'book', 'Verified Source', '2026-10-15', 'https://www.os-book.com/'],
  ['os', 'u2', 'CPU Scheduling Notes', 'notes', 'Syllabus Mapped', '2026-10-14', G + 'cpu-scheduling-in-operating-systems/'],
  ['os', 'u4', 'Memory Management', 'pdf', 'Syllabus Mapped', '2026-10-08', G + 'memory-management-in-operating-system/'],
  ['os', 'u1', 'Operating Systems: Three Easy Pieces', 'link', 'External Resource', '2026-10-01', 'https://pages.cs.wisc.edu/~remzi/OSTEP/'],
  ['ai', 'u2', 'Machine Learning Basics', 'notes', 'Syllabus Mapped', '2026-10-21', G + 'machine-learning/'],
  ['ai', 'u1', 'Search Algorithms in AI', 'practice', 'Syllabus Mapped', '2026-10-13', G + 'search-algorithms-in-ai/'],
  ['ai', 'u1', 'Artificial Intelligence: A Modern Approach', 'book', 'Verified Source', '2026-09-29', 'https://aima.cs.berkeley.edu/'],
  ['ai', 'u4', 'Deep Learning Courses', 'link', 'External Resource', '2026-10-03', 'https://www.deeplearning.ai'],
];

// Runs when the server starts. Fills the Subject and Resource collections only if they are empty.
export async function seedIfEmpty() {
  if (!(await Subject.countDocuments())) await Subject.insertMany(subjects);
  if (!(await Resource.countDocuments())) {
    const bySlug = Object.fromEntries((await Subject.find()).map((s) => [s.slug, s._id]));
    await Resource.insertMany(resources.map(([s, unit, title, type, source, added, url]) => ({ subject: bySlug[s], unit, title, type, source, added, url })));
    console.log('Subjects and resources added to MongoDB');
  }
}
