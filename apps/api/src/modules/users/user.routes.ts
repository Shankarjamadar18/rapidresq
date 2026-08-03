import { Router } from 'express';
import { UserController } from './user.controller';

const router = Router();

const controller = new UserController();

router.get('/profile', controller.profile);

export default router;