// AquaSupply Pro - Auth Routes
const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/auth');

// POST /api/login
router.post('/login', authController.login);

// GET /api/me (protected)
router.get('/me', authMiddleware, authController.me);

module.exports = router;
