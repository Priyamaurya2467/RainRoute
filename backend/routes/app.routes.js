import { Router } from 'express';
import {
  list,
  detail,
  create,
  mine,
  dashboard,
  update,
  remove,
  mapReports
} from '../controllers/app.controller.js';

import { auth } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = Router();

// Public routes
router.get('/reports', list);
router.get('/reports/:id', detail);

// Protected routes
router.get('/dashboard', auth, dashboard);
router.get('/my/reports', auth, mine);
router.get('/map/reports', mapReports);
router.post('/reports', auth, upload.single('photo'), create);
router.put('/reports/:id', auth, update);
router.delete('/reports/:id', auth, remove);

export default router;