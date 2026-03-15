// AquaSupply Pro - Report Routes
const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');
const authMiddleware = require('../middleware/auth');

router.use(authMiddleware);

router.get('/daily', reportController.dailyReport);
router.get('/monthly', reportController.monthlyReport);
router.get('/outstanding', reportController.outstandingReport);
router.get('/product-sales', reportController.productSalesReport);

module.exports = router;
