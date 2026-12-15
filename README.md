# StudySpace (React + Node + Express + MongoDB)

```
studyspace-app/
├── frontend/   React + Vite
└── backend/    Node.js + Express + MongoDB (Mongoose)
```

## Run it

1. Start MongoDB (local, or put a MongoDB Atlas link in `backend/.env` as `MONGO_URI`).
2. Backend:
   ```
   cd backend
   npm install
   npm start          # http://localhost:5000
   ```
   The first start automatically fills the Subjects and Resources collections.
3. Frontend (new terminal):
   ```
   cd frontend
   npm install
   npm run dev        # http://localhost:5173
   ```
4. Open http://localhost:5173 -> Get started -> create an account.

## AI chatbot key (free)

1. Go to https://aistudio.google.com/apikey and create a key.
2. Paste it in `backend/.env`:  `GEMINI_API_KEY=your_key`
3. Restart the backend. (If the model name is ever rejected, change `AI_MODEL` in `.env`.)

## See your data in MongoDB

- Easiest: `cd backend && npm run show-data` (prints every collection). `npm run show-users` shows only users + hashed passwords.
- Or open **MongoDB Compass** -> connect to `mongodb://127.0.0.1:27017` -> database `studyspace`.

| Collection | What is saved |
|---|---|
| users | name, email, hashed password, bookmarked resources |
| subjects | 4 subjects with their units (embedded) |
| resources | library links (each references a subject) |
| uploads | your uploaded files' details + extracted text (file itself is in `backend/uploads/`) |
| tasks | study planner tasks |
| sessions | practice results (answers embedded) |
| chats | your chatbot conversation |

## Syllabus topics used (Unit 5 + 7)

- Schemas, models, validation, custom validation: `backend/models/*`
- Referencing (ref) vs embedding: Resource -> Subject (ref), Subject.units (embedded), Session.answers (embedded)
- `populate`: `backend/models/Resource.js`, `controllers/uploadController.js`
- Aggregation: `controllers/subjectController.js`
- Indexes + compound index: `models/Resource.js`, `models/Upload.js`
- Virtuals: `models/Upload.js` (`fileUrl`)
- Static method: `Resource.search` in `models/Resource.js`
- Custom errors + error handling: `utils/AppError.js`, `middleware/errorHandler.js`
- Auth: bcrypt hashing + JWT in an httpOnly cookie, protected routes, login/logout, Auth context
- Full stack CRUD, file upload (multer), loading + error states, search + filters, form validation, Vite proxy
