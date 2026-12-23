const router = require('express').Router();
const { register, login } = require('../controllers/authController');
const { requireAuth } = require('../middleware/auth');
const { getMe } = require('../controllers/userController');

router.post('/register', register);
router.post('/signup', register);
router.post('/login', login);
router.post('/logout', (req, res) => {
  const secure = Boolean(process.env.RENDER) || process.env.NODE_ENV === 'production';
  for (const name of ['tm_token', 'token']) {
    if (req.cookies[name]) {
      res.clearCookie(name, { path: '/', httpOnly: true, secure, sameSite: secure ? 'none' : 'lax' });
    }
  }
  res.json({ ok: true });
});
router.get('/me', requireAuth, getMe);

module.exports = router;
