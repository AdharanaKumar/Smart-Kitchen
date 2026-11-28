import express from 'express';
import { toggleSimulation, triggerSimulationCondition } from '../controllers/simulationController.js';

const router = express.Router();

router.post('/toggle', toggleSimulation);
router.post('/trigger', triggerSimulationCondition);

export default router;
