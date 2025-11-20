const express = require('express');
const { body, validationResult } = require('express-validator');
const Task = require('../models/task');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

// All task routes require authentication
router.use(authenticate);

// GET /tasks - Get all tasks for logged-in user
router.get('/', async (req, res) => {
    try {
        const tasks = await Task.findByUserId(req.user.id);
        res.json({
            success: true,
            data: tasks
        });
    } catch (error) {
        console.error('Get tasks error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch tasks'
        });
    }
});

// GET /tasks/all - Admin only: Get all tasks from all users
router.get('/all', authorize(['admin']), async (req, res) => {
    try {
        const tasks = await Task.findAll();
        res.json({
            success: true,
            data: tasks
        });
    } catch (error) {
        console.error('Get all tasks error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch all tasks'
        });
    }
});

// POST /tasks - Create a new task
router.post('/', [
    body('title').notEmpty().withMessage('Title is required'),
    body('description').optional()
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: errors.array()
            });
        }

        const { title, description, status = 'pending' } = req.body;
        
        const taskData = {
            title,
            description,
            status,
            user_id: req.user.id
        };

        const task = await Task.create(taskData);
        
        res.status(201).json({
            success: true,
            message: 'Task created successfully',
            data: task
        });
    } catch (error) {
        console.error('Create task error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to create task'
        });
    }
});

// PUT /tasks/:id - Update a task
router.put('/:id', [
    body('title').optional().notEmpty().withMessage('Title cannot be empty'),
    body('status').optional().isIn(['pending', 'in_progress', 'completed']).withMessage('Invalid status')
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                message: 'Validation failed',
                errors: errors.array()
            });
        }

        const taskId = req.params.id;
        const task = await Task.findById(taskId);

        if (!task) {
            return res.status(404).json({
                success: false,
                message: 'Task not found'
            });
        }

        // Check if user owns the task or is admin
        if (task.user_id !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Access denied. You can only update your own tasks.'
            });
        }

        const updatedTask = await Task.update(taskId, req.body);
        
        res.json({
            success: true,
            message: 'Task updated successfully',
            data: updatedTask
        });
    } catch (error) {
        console.error('Update task error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update task'
        });
    }
});

// DELETE /tasks/:id - Delete a task
router.delete('/:id', async (req, res) => {
    try {
        const taskId = req.params.id;
        const task = await Task.findById(taskId);

        if (!task) {
            return res.status(404).json({
                success: false,
                message: 'Task not found'
            });
        }

        // Check if user owns the task or is admin
        if (task.user_id !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Access denied. You can only delete your own tasks.'
            });
        }

        await Task.delete(taskId);
        
        res.json({
            success: true,
            message: 'Task deleted successfully'
        });
    } catch (error) {
        console.error('Delete task error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to delete task'
        });
    }
});

module.exports = router;