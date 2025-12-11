// backend/middleware/role.js
function permit(...allowedRoles) {
  return (req, res, next) => {
    try {
      const user = req.user; // authenticateToken ने set केलेला
      if (!user) return res.status(401).json({ ok: false, msg: 'Not authenticated' });
      if (!allowedRoles.includes(user.role)) return res.status(403).json({ ok: false, msg: 'Forbidden: insufficient role' });
      next();
    } catch (err) {
      console.error('Role middleware error:', err);
      return res.status(500).json({ ok: false, msg: 'Server error' });
    }
  };
}

module.exports = { permit };
