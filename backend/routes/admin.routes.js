
import { Router } from 'express';
import { auth, adminOnly } from '../middleware/auth.js';
import * as c from '../controllers/admin.controller.js';

const r = Router();

r.use(auth, adminOnly);

r.get('/overview', c.overview);
r.get('/users', c.usersList);
r.patch('/users/:id', c.setUser);

export default r;
