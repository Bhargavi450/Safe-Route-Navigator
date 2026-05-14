const pool = require('../config/db');

exports.triggerSOS = async (req, res, next) => {
  try {
    const { latitude, longitude } = req.body;
    const firebase_uid = req.user.uid;

    const [users] = await pool.query('SELECT id FROM users WHERE firebase_uid = ?', [firebase_uid]);
    if (users.length === 0) return res.status(404).json({ error: 'User not found' });
    const user_id = users[0].id;

    const [result] = await pool.query(
      'INSERT INTO sos_alerts (user_id, latitude, longitude) VALUES (?, ?, ?)',
      [user_id, latitude, longitude]
    );

    res.status(201).json({ message: 'SOS Triggered', alert_id: result.insertId });
  } catch (error) {
    next(error);
  }
};

exports.notifyContacts = async (req, res, next) => {
  try {
    const { alert_id, latitude, longitude } = req.body;
    const firebase_uid = req.user.uid;

    const [users] = await pool.query('SELECT id FROM users WHERE firebase_uid = ?', [firebase_uid]);
    if (users.length === 0) return res.status(404).json({ error: 'User not found' });
    const user_id = users[0].id;

    const [contacts] = await pool.query('SELECT * FROM trusted_contacts WHERE user_id = ?', [user_id]);
    
    // NOTE: Requires 'twilio' package and valid env keys to actually send SMS.
    if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
      const twilioClient = require('twilio')(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
      for (const contact of contacts) {
        if (contact.phone) {
          try {
            await twilioClient.messages.create({
              body: `EMERGENCY SOS from ${users[0].name || 'a friend'}: I am in danger. Location: https://maps.google.com/?q=${latitude},${longitude}`,
              from: process.env.TWILIO_PHONE,
              to: contact.phone
            });
          } catch(e) { console.error('Twilio error:', e.message); }
        }
      }
    } else {
      console.warn('Twilio credentials not set, skipping actual SMS sending.');
    }
    
    await pool.query(
      'UPDATE sos_alerts SET contacts_notified = ? WHERE id = ?',
      [JSON.stringify(contacts), alert_id]
    );

    res.status(200).json({ message: 'Contacts notified successfully', notified_count: contacts.length });
  } catch (error) {
    next(error);
  }
};

exports.getHistory = async (req, res, next) => {
  try {
    const { uid } = req.params;
    if (req.user.uid !== uid) return res.status(403).json({ error: 'Forbidden' });

    const [users] = await pool.query('SELECT id FROM users WHERE firebase_uid = ?', [uid]);
    if (users.length === 0) return res.status(404).json({ error: 'User not found' });

    const [alerts] = await pool.query('SELECT * FROM sos_alerts WHERE user_id = ? ORDER BY triggered_at DESC', [users[0].id]);
    res.status(200).json(alerts);
  } catch (error) {
    next(error);
  }
};

exports.resolveSOS = async (req, res, next) => {
  try {
    const { id } = req.params;
    await pool.query('UPDATE sos_alerts SET status = ? WHERE id = ?', ['resolved', id]);
    res.status(200).json({ message: 'SOS Resolved' });
  } catch (error) {
    next(error);
  }
};
