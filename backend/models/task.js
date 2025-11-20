const pool = require('../config/database');

class Task {
    static async create(taskData) {
        const { title, description, status = 'pending', user_id } = taskData;
        
        const query = `
            INSERT INTO tasks (title, description, status, user_id) 
            VALUES (?, ?, ?, ?)
        `;
        
        const [result] = await pool.execute(query, [title, description, status, user_id]);
        
        // Get the created task
        const [tasks] = await pool.execute(
            'SELECT * FROM tasks WHERE id = ?',
            [result.insertId]
        );
        
        return tasks[0];
    }

    static async findByUserId(userId) {
        const [rows] = await pool.execute(
            'SELECT * FROM tasks WHERE user_id = ? ORDER BY created_at DESC',
            [userId]
        );
        return rows;
    }

    static async findById(id) {
        const [rows] = await pool.execute(
            'SELECT * FROM tasks WHERE id = ?',
            [id]
        );
        return rows[0];
    }

    static async update(id, updateData) {
        const { title, description, status } = updateData;
        const query = `
            UPDATE tasks 
            SET title = ?, description = ?, status = ?, updated_at = CURRENT_TIMESTAMP 
            WHERE id = ?
        `;
        
        await pool.execute(query, [title, description, status, id]);
        
        // Get updated task
        const [tasks] = await pool.execute(
            'SELECT * FROM tasks WHERE id = ?',
            [id]
        );
        
        return tasks[0];
    }

    static async delete(id) {
        const [result] = await pool.execute(
            'DELETE FROM tasks WHERE id = ?',
            [id]
        );
        return result.affectedRows > 0;
    }

    static async findAll() {
        const [rows] = await pool.execute(
            `SELECT t.*, u.email as user_email 
             FROM tasks t 
             JOIN users u ON t.user_id = u.id 
             ORDER BY t.created_at DESC`
        );
        return rows;
    }
}

module.exports = Task;