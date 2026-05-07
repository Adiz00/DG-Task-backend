const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const {
  createTask,
  getTasksByProject,
  updateTaskStatus,
  deleteTask
} = require('../controllers/taskController');

const router = express.Router({ mergeParams: true });

// All routes require authentication
router.use(authMiddleware);

// Create a new task in a project
router.post('/', createTask);

// Get all tasks for a specific project
router.get('/', getTasksByProject);

// Update task status
router.patch('/:taskId/status', updateTaskStatus);

// Delete a task
router.delete('/:taskId', deleteTask);

module.exports = router;
