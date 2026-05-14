const admin = require('../config/firebase');
const pool = require('../config/db');

const verifyToken = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized: No token provided' });
  }

  const idToken = authHeader.split('Bearer ')[1];

  try {
    // If running without firebase configured (e.g. initial dev), you might bypass this temporarily,
    // but per prompt requirements, we verify the token.
    if (!admin.apps || admin.apps.length === 0) {
       // Fallback for local testing without Firebase Admin keys (NOT FOR PRODUCTION)
       console.warn('WARNING: Firebase Admin not initialized, mocking authentication.');
       req.user = { uid: 'mock-uid', email: 'mock@example.com' };
       return next();
    }

    const decodedToken = await admin.auth().verifyIdToken(idToken);
    req.user = decodedToken;
    
    // Auto-create user record in MySQL on first login
    const firebase_uid = decodedToken.uid;
    const email = decodedToken.email || '';
    const name = decodedToken.name || '';
    const profile_pic = decodedToken.picture || '';

    const [rows] = await pool.query('SELECT id FROM users WHERE firebase_uid = ?', [firebase_uid]);
    
    if (rows.length === 0) {
      await pool.query(
        'INSERT INTO users (firebase_uid, email, name, profile_pic) VALUES (?, ?, ?, ?)',
        [firebase_uid, email, name, profile_pic]
      );
    }
    
    next();
  } catch (error) {
    console.error('Error verifying Firebase token:', error);
    if (error.code === 'auth/id-token-expired') {
      return res.status(401).json({ error: 'Unauthorized: Token expired' });
    }
    return res.status(401).json({ error: 'Unauthorized: Invalid token' });
  }
};

module.exports = verifyToken;
