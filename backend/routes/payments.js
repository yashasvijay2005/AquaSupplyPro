// AquaSupply Pro - Payment Routes
const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');
const authMiddleware = require('../middleware/auth');

router.use(authMiddleware);

router.get('/', paymentController.getAll);
router.post('/', paymentController.create);

module.exports = router;
