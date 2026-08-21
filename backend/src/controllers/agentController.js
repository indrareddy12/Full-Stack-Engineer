const db = require('../db');

/**
 * Get all voice agent configs
 */
async function getAllAgents(req, res, next) {
  try {
    const result = await db.query('SELECT * FROM agents ORDER BY created_at DESC');
    res.json({
      success: true,
      data: result.rows
    });
  } catch (err) { 
    next(err);
  }
}


/**
 * Create a new voice agent config
 */
async function createAgent(req, res, next) { 
  try {
    const { name, voice_id, system_prompt, welcome_message } = req.body;

    // Basic request validation
    if (!name || !voice_id || !system_prompt || !welcome_message) {
      return res.status(400).json({
        success: false,
        error: 'Missing required parameters: name, voice_id, system_prompt, welcome_message are required.'
      });
    }

    const queryText = `
      INSERT INTO agents (name, voice_id, system_prompt, welcome_message)
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `;
    const params = [name, voice_id, system_prompt, welcome_message];

    const result = await db.query(queryText, params);
    
    res.status(201).json({
      success: true,
      message: 'Agent configured successfully',
      data: result.rows[0]
    });
  } catch (err) {
    // Check for PostgreSQL unique constraint violation (code 23505)
    if (err.code === '23505') {
      return res.status(409).json({
        success: false,
        error: 'An agent with this name already exists.'
      });
    }
    next(err);
  }
}

/**
 * Delete a voice agent config
 */
async function deleteAgent(req, res, next) {
  try {
    const { id } = req.params;

    const queryText = 'DELETE FROM agents WHERE id = $1 RETURNING *';
    const result = await db.query(queryText, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Agent config not found.'
      });
    }

    res.json({
      success: true,
      message: 'Agent config and history cleared.',
      data: result.rows[0]
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getAllAgents,
  createAgent,
  deleteAgent
};
