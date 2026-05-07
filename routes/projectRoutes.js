const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const {
  createProject,
  getAllProjects,
  getProjectById,
  deleteProject
} = require('../controllers/projectController');

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

// Create a new project
router.post('/', createProject);

// Get all projects for the current user
router.get('/', getAllProjects);

// Get a specific project by ID
router.get('/:projectId', getProjectById);

// Delete a project (only owner)
router.delete('/:projectId', deleteProject);

module.exports = router;
