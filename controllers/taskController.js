const prisma = require('../lib/prisma');

// Valid task statuses
const VALID_STATUSES = ['todo', 'in-progress', 'done'];

// Validation helper for task input
const validateTaskInput = (data, isUpdate = false) => {
  const errors = [];
  
  if (!isUpdate) {
    // For creation, title is required
    if (!data.title || typeof data.title !== 'string' || data.title.trim().length === 0) {
      errors.push('Task title is required and must be a non-empty string');
    }
  } else {
    // For update, title is optional but must be valid if provided
    if (data.title !== undefined && (typeof data.title !== 'string' || data.title.trim().length === 0)) {
      errors.push('Task title must be a non-empty string');
    }
  }
  
  if (data.title && data.title.length > 255) {
    errors.push('Task title must not exceed 255 characters');
  }
  
  if (data.description && typeof data.description !== 'string') {
    errors.push('Task description must be a string');
  }
  
  if (data.status && !VALID_STATUSES.includes(data.status)) {
    errors.push(`Task status must be one of: ${VALID_STATUSES.join(', ')}`);
  }
  
  return errors;
};

// Create Task
const createTask = async (req, res) => {
  try {
    const currentUserId = req.user?.userId;
    const { projectId } = req.params;
    const { title, description } = req.body;
    
    if (!currentUserId) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    
    if (!projectId) {
      return res.status(400).json({ message: 'Project ID is required' });
    }
    
    // Validation
    const validationErrors = validateTaskInput({ title, description });
    if (validationErrors.length > 0) {
      return res.status(400).json({ 
        message: 'Validation error',
        errors: validationErrors 
      });
    }
    
    // Check if project exists and user is the owner
    const project = await prisma.project.findUnique({
      where: { id: projectId }
    });
    
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }
    
    if (project.ownerId !== currentUserId) {
      return res.status(403).json({ message: 'You can only create tasks in your own projects' });
    }
    
    const task = await prisma.task.create({
      data: {
        title: title.trim(),
        description: description?.trim() || null,
        projectId,
        status: 'todo' // Default status
      }
    });
    
    return res.status(201).json({
      message: 'Task created successfully',
      task
    });
  } catch (error) {
    console.error('Create task error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// Get Tasks by Project
const getTasksByProject = async (req, res) => {
  try {
    const currentUserId = req.user?.userId;
    const { projectId } = req.params;
    
    if (!currentUserId) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    
    if (!projectId) {
      return res.status(400).json({ message: 'Project ID is required' });
    }
    
    // Check if project exists and user is the owner
    const project = await prisma.project.findUnique({
      where: { id: projectId }
    });
    
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }
    
    if (project.ownerId !== currentUserId) {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    const tasks = await prisma.task.findMany({
      where: {
        projectId,
      },
      orderBy: {
        createdAt: 'desc',
      }
    });
    
    return res.status(200).json({
      message: 'Tasks retrieved successfully',
      projectId,
      count: tasks.length,
      tasks
    });
  } catch (error) {
    console.error('Get tasks by project error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// Update Task Status
const updateTaskStatus = async (req, res) => {
  try {
    const currentUserId = req.user?.userId;
    const { projectId, taskId } = req.params;
    const { status } = req.body;
    
    if (!currentUserId) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    
    if (!projectId || !taskId) {
      return res.status(400).json({ message: 'Project ID and Task ID are required' });
    }
    
    if (!status) {
      return res.status(400).json({ message: 'Status is required' });
    }
    
    // Validation
    const validationErrors = validateTaskInput({ status }, true);
    if (validationErrors.length > 0) {
      return res.status(400).json({ 
        message: 'Validation error',
        errors: validationErrors 
      });
    }
    
    // Check if project exists and user is the owner
    const project = await prisma.project.findUnique({
      where: { id: projectId }
    });
    
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }
    
    if (project.ownerId !== currentUserId) {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    // Check if task exists and belongs to the project
    const task = await prisma.task.findUnique({
      where: { id: taskId }
    });
    
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    
    if (task.projectId !== projectId) {
      return res.status(400).json({ message: 'Task does not belong to this project' });
    }
    
    const updatedTask = await prisma.task.update({
      where: { id: taskId },
      data: {
        status
      }
    });
    
    return res.status(200).json({
      message: 'Task status updated successfully',
      task: updatedTask
    });
  } catch (error) {
    console.error('Update task status error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// Delete Task
const deleteTask = async (req, res) => {
  try {
    const currentUserId = req.user?.userId;
    const { projectId, taskId } = req.params;
    
    if (!currentUserId) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    
    if (!projectId || !taskId) {
      return res.status(400).json({ message: 'Project ID and Task ID are required' });
    }
    
    // Check if project exists and user is the owner
    const project = await prisma.project.findUnique({
      where: { id: projectId }
    });
    
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }
    
    if (project.ownerId !== currentUserId) {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    // Check if task exists and belongs to the project
    const task = await prisma.task.findUnique({
      where: { id: taskId }
    });
    
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    
    if (task.projectId !== projectId) {
      return res.status(400).json({ message: 'Task does not belong to this project' });
    }
    
    await prisma.task.delete({
      where: { id: taskId }
    });
    
    return res.status(200).json({
      message: 'Task deleted successfully'
    });
  } catch (error) {
    console.error('Delete task error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

module.exports = {
  createTask,
  getTasksByProject,
  updateTaskStatus,
  deleteTask
};
