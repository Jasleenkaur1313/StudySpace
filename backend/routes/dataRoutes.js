import { Router } from 'express';
import multer from 'multer';
import protect from '../middleware/protect.js';
import safe from '../utils/safe.js';
import * as subjects from '../controllers/subjectController.js';
import * as resources from '../controllers/resourceController.js';
import * as uploads from '../controllers/uploadController.js';
import * as tasks from '../controllers/taskController.js';
import * as sessions from '../controllers/sessionController.js';
import * as chat from '../controllers/chatController.js';

// multer saves uploaded files into the "uploads" folder (max 25 MB).
const upload = multer({
  limits: { fileSize: 25 * 1024 * 1024 },
  storage: multer.diskStorage({
    destination: 'uploads',
    filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname.replace(/[^\w.-]/g, '_')),
  }),
});

const router = Router();
router.use(protect); // every route below needs a logged-in user

router.get('/subjects', safe(subjects.list));

router.get('/resources', safe(resources.list));
router.post('/resources/:id/save', safe(resources.toggleSave));
router.post('/resources/:id/notes', safe(resources.notes));

router.get('/uploads', safe(uploads.list));
router.post('/uploads', upload.single('file'), safe(uploads.create));
router.put('/uploads/:id', safe(uploads.update));
router.delete('/uploads/:id', safe(uploads.remove));

router.get('/tasks', safe(tasks.list));
router.post('/tasks', safe(tasks.create));
router.put('/tasks/:id', safe(tasks.update));
router.delete('/tasks/:id', safe(tasks.remove));

router.get('/sessions', safe(sessions.list));
router.post('/sessions', safe(sessions.create));

router.get('/chats', safe(chat.list));
router.get('/chats/:id', safe(chat.one));
router.post('/chats', safe(chat.send));
router.delete('/chats/:id', safe(chat.remove));

export default router;
