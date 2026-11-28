import express from 'express';
import { getAlerts, clearAlerts } from '../controllers/alertController.js';

const router = express.Router();

router.get('/', getAlerts);
router.delete('/', clearAlerts);

export default router;
