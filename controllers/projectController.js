const prisma = require('../lib/prisma');

// Validation helper
const validateProjectInput = (data) => {
  const errors = [];
  
  if (!data.name || typeof data.name !== 'string' || data.name.trim().length === 0) {
    errors.push('Project name is required and must be a non-empty string');
  }
  
  if (data.name && data.name.length > 255) {
    errors.push('Project name must not exceed 255 characters');
  }
  
  if (data.description && typeof data.description !== 'string') {
    errors.push('Project description must be a string');
  }
  
  return errors;
};

// Create Project
const createProject = async (req, res) => {
  try {
    const currentUserId = req.user?.userId;
    
    if (!currentUserId) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    
    const { name, description } = req.body;
    
    // Validation
    const validationErrors = validateProjectInput({ name, description });
    if (validationErrors.length > 0) {
      return res.status(400).json({ 
        message: 'Validation error',
        errors: validationErrors 
      });
    }
    
    const project = await prisma.project.create({
      data: {
        name: name.trim(),
        description: description?.trim() || null,
        ownerId: currentUserId,
      },
      include: {
        owner: {
          select: {
            id: true,
            email: true,
          }
        }
      }
    });
    
    return res.status(201).json({
      message: 'Project created successfully',
      project
    });
  } catch (error) {
    console.error('Create project error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// Get All Projects
const getAllProjects = async (req, res) => {
  try {
    const currentUserId = req.user?.userId;
    
    if (!currentUserId) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    
    const projects = await prisma.project.findMany({
      where: {
        ownerId: currentUserId,
      },
      include: {
        owner: {
          select: {
            id: true,
            email: true,
          }
        },
        _count: {
          select: { tasks: true }
        }
      },
      orderBy: {
        createdAt: 'desc',
      }
    });
    
    return res.status(200).json({
      message: 'Projects retrieved successfully',
      count: projects.length,
      projects
    });
  } catch (error) {
    console.error('Get all projects error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// Get Project by ID
const getProjectById = async (req, res) => {
  try {
    const currentUserId = req.user?.userId;
    const { projectId } = req.params;
    
    if (!currentUserId) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    
    if (!projectId) {
      return res.status(400).json({ message: 'Project ID is required' });
    }
    
    const project = await prisma.project.findUnique({
      where: { id: projectId },
      include: {
        owner: {
          select: {
            id: true,
            email: true,
          }
        },
        tasks: {
          select: {
            id: true,
            title: true,
            description: true,
            status: true,
            createdAt: true,
            updatedAt: true,
          },
          orderBy: {
            createdAt: 'desc',
          }
        },
        _count: {
          select: { tasks: true }
        }
      }
    });
    
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }
    
    // Check authorization
    if (project.ownerId !== currentUserId) {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    return res.status(200).json({
      message: 'Project retrieved successfully',
      project
    });
  } catch (error) {
    console.error('Get project by ID error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

// Delete Project (only by project owner)
const deleteProject = async (req, res) => {
  try {
    const currentUserId = req.user?.userId;
    const { projectId } = req.params;
    
    if (!currentUserId) {
      return res.status(401).json({ message: 'Unauthorized' });
    }
    
    if (!projectId) {
      return res.status(400).json({ message: 'Project ID is required' });
    }
    
    const project = await prisma.project.findUnique({
      where: { id: projectId }
    });
    
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }
    
    // Check authorization - only owner can delete
    if (project.ownerId !== currentUserId) {
      return res.status(403).json({ message: 'Only project owner can delete this project' });
    }
    
    await prisma.project.delete({
      where: { id: projectId }
    });
    
    return res.status(200).json({
      message: 'Project deleted successfully'
    });
  } catch (error) {
    console.error('Delete project error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
};

module.exports = {
  createProject,
  getAllProjects,
  getProjectById,
  deleteProject
};
