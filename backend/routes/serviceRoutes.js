/**
 * Service catalog routes (/api/services).
 */
const express = require('express');
const serviceController = require('../controllers/serviceController');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.use(requireAuth);

router.get('/', serviceController.getAllServices);
router.get('/:id', serviceController.getServiceById);
router.post('/', serviceController.createService);

module.exports = router;
