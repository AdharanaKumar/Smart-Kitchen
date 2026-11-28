import express from 'express';
import { getDeviceStatus, updateDevice } from '../controllers/deviceController.js';

const router = express.Router();

router.get('/', getDeviceStatus);
router.put('/', updateDevice);

export default router;
