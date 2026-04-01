const express = require('express');
const router = express.Router();
const { getUsers, getStats, deleteUser } = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/auth');
router.get('/users', protect, adminOnly, getUsers);
router.get('/stats', protect, adminOnly, getStats);
router.delete('/users/:id', protect, adminOnly, deleteUser);
module.exports = router;
