exports.verifyTokenRoute = (req, res) => {
  res.status(200).json({
    message: 'Token is valid',
    user: {
      uid: req.user.uid,
      email: req.user.email,
      name: req.user.name || '',
      picture: req.user.picture || ''
    }
  });
};
