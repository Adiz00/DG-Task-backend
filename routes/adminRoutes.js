const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const { getUsers } = require('../controllers/adminController');

const router = express.Router();

router.get('/users', authMiddleware, roleMiddleware('admin'), getUsers);

module.exports = router;
