// GET /me - the auth middleware already loaded the user (without password data)
const getMe = (req, res) => {
  res.json({ success: true, data: { user: req.user } });
};

module.exports = { getMe };
