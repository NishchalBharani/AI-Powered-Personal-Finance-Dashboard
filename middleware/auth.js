// const jwt = require('jsonwebtoken');
// const CryptoJS = require('crypto-js');

// const HASH_SECRET = 'your-secret-key'; // Must match front-end HASH_SECRET

// const authMiddleware = async (req, res, next) => {
//   try {
//     const token = req.header('Authorization')?.replace('Bearer ', '');
//     if (!token) return res.status(401).json({ error: 'No token provided' });
//     const bytes = CryptoJS.AES.decrypt(token, HASH_SECRET);
//     const originalToken = bytes.toString(CryptoJS.enc.Utf8);
//     if (!originalToken) return res.status(401).json({ error: 'Invalid token' });
//     const decoded = jwt.verify(originalToken, process.env.JWT_SECRET);
//     req.userId = decoded.userId;
//     next();
//   } catch (err) {
//     res.status(401).json({ error: 'Invalid token' });
//   }
// };

// module.exports = authMiddleware;

const jwt = require('jsonwebtoken');

const authMiddleware = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    if (!token) return res.status(401).json({ error: 'No token provided' });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.userId;
    next();
  } catch (err) {
    res.status(401).json({ error: 'Invalid token' });
  }
};

module.exports = authMiddleware;
