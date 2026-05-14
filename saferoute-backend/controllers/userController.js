const pool = require('../config/db');

exports.getProfile = async (req, res, next) => {
  try {
    const firebase_uid = req.user.uid;
    const [users] = await pool.query('SELECT id, name, email, phone, profile_pic, created_at FROM users WHERE firebase_uid = ?', [firebase_uid]);
    if (users.length === 0) return res.status(404).json({ error: 'User not found' });
    
    res.status(200).json(users[0]);
  } catch (error) {
    next(error);
  }
};

exports.updateProfile = async (req, res, next) => {
  try {
    const firebase_uid = req.user.uid;
    const { name, phone, profile_pic } = req.body;
    
    await pool.query(
      'UPDATE users SET name = COALESCE(?, name), phone = COALESCE(?, phone), profile_pic = COALESCE(?, profile_pic) WHERE firebase_uid = ?',
      [name, phone, profile_pic, firebase_uid]
    );
    
    res.status(200).json({ message: 'Profile updated' });
  } catch (error) {
    next(error);
  }
};

exports.addContact = async (req, res, next) => {
  try {
    const firebase_uid = req.user.uid;
    const { name, phone, email, relation } = req.body;

    const [users] = await pool.query('SELECT id FROM users WHERE firebase_uid = ?', [firebase_uid]);
    if (users.length === 0) return res.status(404).json({ error: 'User not found' });
    const user_id = users[0].id;

    const [contacts] = await pool.query('SELECT COUNT(*) as count FROM trusted_contacts WHERE user_id = ?', [user_id]);
    if (contacts[0].count >= 5) {
      return res.status(400).json({ error: 'Maximum 5 trusted contacts allowed' });
    }

    const [result] = await pool.query(
      'INSERT INTO trusted_contacts (user_id, name, phone, email, relation) VALUES (?, ?, ?, ?, ?)',
      [user_id, name, phone, email, relation]
    );

    res.status(201).json({ message: 'Contact added', contact_id: result.insertId });
  } catch (error) {
    next(error);
  }
};

exports.getContacts = async (req, res, next) => {
  try {
    const { uid } = req.params;
    if (req.user.uid !== uid) return res.status(403).json({ error: 'Forbidden' });

    const [users] = await pool.query('SELECT id FROM users WHERE firebase_uid = ?', [uid]);
    if (users.length === 0) return res.status(404).json({ error: 'User not found' });

    const [contacts] = await pool.query('SELECT * FROM trusted_contacts WHERE user_id = ?', [users[0].id]);
    res.status(200).json(contacts);
  } catch (error) {
    next(error);
  }
};

exports.deleteContact = async (req, res, next) => {
  try {
    const { id } = req.params;
    const firebase_uid = req.user.uid;

    const [users] = await pool.query('SELECT id FROM users WHERE firebase_uid = ?', [firebase_uid]);
    if (users.length === 0) return res.status(404).json({ error: 'User not found' });

    const [result] = await pool.query('DELETE FROM trusted_contacts WHERE id = ? AND user_id = ?', [id, users[0].id]);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Contact not found or unauthorized' });
    }

    res.status(200).json({ message: 'Contact deleted' });
  } catch (error) {
    next(error);
  }
};
