const pool = require('../config/db');

exports.createReport = async (req, res, next) => {
  try {
    const { latitude, longitude, description, severity, reason } = req.body;
    const firebase_uid = req.user.uid;
    const imageUrl = req.file ? req.file.path : null;

    // description may contain reason + details combined from frontend
    const fullDescription = reason
      ? `${reason}${description ? ' — ' + description : ''}`
      : (description || '');

    const [users] = await pool.query('SELECT id FROM users WHERE firebase_uid = ?', [firebase_uid]);
    if (users.length === 0) return res.status(404).json({ error: 'User not found' });
    
    const [result] = await pool.query(
      'INSERT INTO danger_reports (user_id, latitude, longitude, description, severity, image_url) VALUES (?, ?, ?, ?, ?, ?)',
      [users[0].id, latitude, longitude, fullDescription, severity || 'medium', imageUrl]
    );

    res.status(201).json({ message: 'Report created', report_id: result.insertId });
  } catch (error) {
    next(error);
  }
};

exports.getAllReports = async (req, res, next) => {
  try {
    // Return ALL reports (verified or not) so new submissions are visible immediately
    const [reports] = await pool.query(`
      SELECT d.*, u.name as reported_by 
      FROM danger_reports d 
      LEFT JOIN users u ON d.user_id = u.id 
      ORDER BY d.created_at DESC
      LIMIT 200
    `);
    res.status(200).json(reports);
  } catch (error) {
    next(error);
  }
};

exports.getReport = async (req, res, next) => {
  try {
    const { id } = req.params;
    const [reports] = await pool.query('SELECT * FROM danger_reports WHERE id = ?', [id]);
    if (reports.length === 0) return res.status(404).json({ error: 'Report not found' });
    res.status(200).json(reports[0]);
  } catch (error) {
    next(error);
  }
};

exports.verifyReport = async (req, res, next) => {
  try {
    const { id } = req.params;
    await pool.query('UPDATE danger_reports SET verified = TRUE WHERE id = ?', [id]);
    res.status(200).json({ message: 'Report verified' });
  } catch (error) {
    next(error);
  }
};

exports.deleteReport = async (req, res, next) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM danger_reports WHERE id = ?', [id]);
    res.status(200).json({ message: 'Report deleted' });
  } catch (error) {
    next(error);
  }
};
