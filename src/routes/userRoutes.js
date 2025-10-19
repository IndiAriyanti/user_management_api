import express from 'express';
import { getUsers, getUserById, uploadAvatar, updateProfile } from '../controllers/userController.js';
import { verifyToken } from '../middleware/auth.js';
import upload from '../middleware/upload.js';

const router = express.Router();

router.get('/', verifyToken, getUsers);
router.get('/:id', verifyToken, getUserById);
router.put('/:id', verifyToken, updateProfile);
router.post('/avatar', verifyToken, upload.single('file'), uploadAvatar);

export default router;
