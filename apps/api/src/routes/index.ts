import { Router } from 'express';

import userRoutes from '../modules/users/user.routes';
import authRoutes from '../modules/auth/auth.routes';
import emergencyRoutes from "../modules/emergency/emergency.routes";
//import emergencyRoutes from "../modules/emergency/emergency.routes";

const router = Router();

router.use('/users', userRoutes);
router.use('/auth', authRoutes);
router.use("/emergency", emergencyRoutes);

//console.log("✅ Routes Loaded");
console.log("✅ routes/index.ts loaded");

export default router;