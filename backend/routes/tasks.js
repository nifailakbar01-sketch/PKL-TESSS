const express = require('express');
const pool = require('../db');
const authenticate = require('../middleware/authenticate');
const authorizeRole = require('../middleware/authorizeRole');

const router = express.Router();

/**
 * GET /api/tasks
 * Get all tasks (accessible to GURU and MURID)
 * Response: { success: boolean, data?: Task[], message?: string }
 */
router.get('/', authenticate, authorizeRole(['GURU', 'MURID']), async (req, res) => {
  try {
    const query = `
      SELECT 
        t.id,
        t.title,
        t.description,
        t.status,
        t.priority,
        t.due_date,
        t.created_at,
        t.updated_at,
        u.id as assigned_to_id,
        u.name as assigned_to_name,
        u.email as assigned_to_email,
        creator.id as created_by_id,
        creator.name as created_by_name
      FROM tasks t
      LEFT JOIN users u ON t.assigned_to = u.id
      LEFT JOIN users creator ON t.created_by = creator.id
      ORDER BY t.created_at DESC
    `;

    const result = await pool.query(query);

    const formattedTasks = result.rows.map(row => ({
      id: row.id,
      title: row.title,
      description: row.description,
      status: row.status,
      priority: row.priority,
      due_date: row.due_date,
      created_at: row.created_at,
      updated_at: row.updated_at,
      assigned_to: row.assigned_to_id ? {
        id: row.assigned_to_id,
        name: row.assigned_to_name,
        email: row.assigned_to_email
      } : null,
      created_by: {
        id: row.created_by_id,
        name: row.created_by_name
      }
    }));

    res.json({
      success: true,
      data: formattedTasks
    });

  } catch (error) {
    console.error('Get tasks error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching tasks'
    });
  }
});

/**
 * POST /api/tasks
 * Create a new task (accessible only to GURU)
 * Request: { title: string, description?: string, assigned_to?: integer, priority?: string, due_date?: timestamp }
 * Response: { success: boolean, data?: Task, message?: string }
 */
router.post('/', authenticate, authorizeRole(['GURU']), async (req, res) => {
  try {
    const { title, description, assigned_to, priority, due_date } = req.body;

    // Validation
    if (!title) {
      return res.status(400).json({
        success: false,
        message: 'Title is required'
      });
    }

    // Validate assigned_to if provided
    if (assigned_to) {
      const userCheckQuery = 'SELECT id FROM users WHERE id = $1';
      const userCheckResult = await pool.query(userCheckQuery, [assigned_to]);

      if (userCheckResult.rows.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Assigned user not found'
        });
      }
    }

    const insertQuery = `
      INSERT INTO tasks (title, description, assigned_to, status, priority, due_date, created_by)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING id, title, description, status, priority, due_date, created_at, updated_at, assigned_to, created_by
    `;

    const result = await pool.query(insertQuery, [
      title,
      description || null,
      assigned_to || null,
      'TODO',
      priority || 'MEDIUM',
      due_date || null,
      req.user.id
    ]);

    const task = result.rows[0];

    // Fetch full task details with user info
    const detailQuery = `
      SELECT 
        t.id,
        t.title,
        t.description,
        t.status,
        t.priority,
        t.due_date,
        t.created_at,
        t.updated_at,
        u.id as assigned_to_id,
        u.name as assigned_to_name,
        u.email as assigned_to_email,
        creator.id as created_by_id,
        creator.name as created_by_name
      FROM tasks t
      LEFT JOIN users u ON t.assigned_to = u.id
      LEFT JOIN users creator ON t.created_by = creator.id
      WHERE t.id = $1
    `;

    const detailResult = await pool.query(detailQuery, [task.id]);
    const row = detailResult.rows[0];

    const formattedTask = {
      id: row.id,
      title: row.title,
      description: row.description,
      status: row.status,
      priority: row.priority,
      due_date: row.due_date,
      created_at: row.created_at,
      updated_at: row.updated_at,
      assigned_to: row.assigned_to_id ? {
        id: row.assigned_to_id,
        name: row.assigned_to_name,
        email: row.assigned_to_email
      } : null,
      created_by: {
        id: row.created_by_id,
        name: row.created_by_name
      }
    };

    res.status(201).json({
      success: true,
      data: formattedTask,
      message: 'Task created successfully'
    });

  } catch (error) {
    console.error('Create task error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while creating task'
    });
  }
});

/**
 * PUT /api/tasks/:id
 * Update task details (accessible only to GURU)
 * Request: { title?: string, description?: string, assigned_to?: integer, priority?: string, due_date?: timestamp }
 * Response: { success: boolean, data?: Task, message?: string }
 */
router.put('/:id', authenticate, authorizeRole(['GURU']), async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, assigned_to, priority, due_date } = req.body;

    // Check if task exists
    const checkQuery = 'SELECT id FROM tasks WHERE id = $1';
    const checkResult = await pool.query(checkQuery, [id]);

    if (checkResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }

    // Validate assigned_to if provided
    if (assigned_to !== undefined && assigned_to !== null) {
      const userCheckQuery = 'SELECT id FROM users WHERE id = $1';
      const userCheckResult = await pool.query(userCheckQuery, [assigned_to]);

      if (userCheckResult.rows.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Assigned user not found'
        });
      }
    }

    // Build update query dynamically
    const updates = [];
    const values = [];
    let paramCount = 1;

    if (title !== undefined) {
      updates.push(`title = $${paramCount}`);
      values.push(title);
      paramCount++;
    }

    if (description !== undefined) {
      updates.push(`description = $${paramCount}`);
      values.push(description);
      paramCount++;
    }

    if (assigned_to !== undefined) {
      updates.push(`assigned_to = $${paramCount}`);
      values.push(assigned_to);
      paramCount++;
    }

    if (priority !== undefined) {
      updates.push(`priority = $${paramCount}`);
      values.push(priority);
      paramCount++;
    }

    if (due_date !== undefined) {
      updates.push(`due_date = $${paramCount}`);
      values.push(due_date);
      paramCount++;
    }

    if (updates.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No fields to update'
      });
    }

    updates.push(`updated_at = CURRENT_TIMESTAMP`);
    values.push(id);

    const updateQuery = `
      UPDATE tasks
      SET ${updates.join(', ')}
      WHERE id = $${paramCount}
      RETURNING id, title, description, status, priority, due_date, created_at, updated_at, assigned_to, created_by
    `;

    const result = await pool.query(updateQuery, values);

    // Fetch full task details with user info
    const detailQuery = `
      SELECT 
        t.id,
        t.title,
        t.description,
        t.status,
        t.priority,
        t.due_date,
        t.created_at,
        t.updated_at,
        u.id as assigned_to_id,
        u.name as assigned_to_name,
        u.email as assigned_to_email,
        creator.id as created_by_id,
        creator.name as created_by_name
      FROM tasks t
      LEFT JOIN users u ON t.assigned_to = u.id
      LEFT JOIN users creator ON t.created_by = creator.id
      WHERE t.id = $1
    `;

    const detailResult = await pool.query(detailQuery, [id]);
    const row = detailResult.rows[0];

    const formattedTask = {
      id: row.id,
      title: row.title,
      description: row.description,
      status: row.status,
      priority: row.priority,
      due_date: row.due_date,
      created_at: row.created_at,
      updated_at: row.updated_at,
      assigned_to: row.assigned_to_id ? {
        id: row.assigned_to_id,
        name: row.assigned_to_name,
        email: row.assigned_to_email
      } : null,
      created_by: {
        id: row.created_by_id,
        name: row.created_by_name
      }
    };

    res.json({
      success: true,
      data: formattedTask,
      message: 'Task updated successfully'
    });

  } catch (error) {
    console.error('Update task error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating task'
    });
  }
});

/**
 * PATCH /api/tasks/:id/status
 * Update task status (accessible to GURU and MURID)
 * Request: { status: string }
 * Response: { success: boolean, data?: Task, message?: string }
 */
router.patch('/:id/status', authenticate, authorizeRole(['GURU', 'MURID']), async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    // Validation
    if (!status) {
      return res.status(400).json({
        success: false,
        message: 'Status is required'
      });
    }

    // Check if task exists
    const checkQuery = 'SELECT id FROM tasks WHERE id = $1';
    const checkResult = await pool.query(checkQuery, [id]);

    if (checkResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }

    // Update status
    const updateQuery = `
      UPDATE tasks
      SET status = $1, updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
      RETURNING id, title, description, status, priority, due_date, created_at, updated_at, assigned_to, created_by
    `;

    const result = await pool.query(updateQuery, [status, id]);

    // Fetch full task details with user info
    const detailQuery = `
      SELECT 
        t.id,
        t.title,
        t.description,
        t.status,
        t.priority,
        t.due_date,
        t.created_at,
        t.updated_at,
        u.id as assigned_to_id,
        u.name as assigned_to_name,
        u.email as assigned_to_email,
        creator.id as created_by_id,
        creator.name as created_by_name
      FROM tasks t
      LEFT JOIN users u ON t.assigned_to = u.id
      LEFT JOIN users creator ON t.created_by = creator.id
      WHERE t.id = $1
    `;

    const detailResult = await pool.query(detailQuery, [id]);
    const row = detailResult.rows[0];

    const formattedTask = {
      id: row.id,
      title: row.title,
      description: row.description,
      status: row.status,
      priority: row.priority,
      due_date: row.due_date,
      created_at: row.created_at,
      updated_at: row.updated_at,
      assigned_to: row.assigned_to_id ? {
        id: row.assigned_to_id,
        name: row.assigned_to_name,
        email: row.assigned_to_email
      } : null,
      created_by: {
        id: row.created_by_id,
        name: row.created_by_name
      }
    };

    res.json({
      success: true,
      data: formattedTask,
      message: 'Task status updated successfully'
    });

  } catch (error) {
    console.error('Update task status error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating task status'
    });
  }
});

/**
 * DELETE /api/tasks/:id
 * Delete task (accessible only to GURU)
 * Response: { success: boolean, message?: string }
 */
router.delete('/:id', authenticate, authorizeRole(['GURU']), async (req, res) => {
  try {
    const { id } = req.params;

    // Check if task exists
    const checkQuery = 'SELECT id FROM tasks WHERE id = $1';
    const checkResult = await pool.query(checkQuery, [id]);

    if (checkResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }

    // Delete task
    const deleteQuery = 'DELETE FROM tasks WHERE id = $1';
    await pool.query(deleteQuery, [id]);

    res.json({
      success: true,
      message: 'Task deleted successfully'
    });

  } catch (error) {
    console.error('Delete task error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting task'
    });
  }
});

module.exports = router;
