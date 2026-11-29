const { verifyAccessToken } = require('../utils/jwt');
const { User, toSafeUser } = require('../modules/users/user.model');

const USER_SAFE_ATTRIBUTES = [
  'id',
  'name',
  'email',
  'role',
  'is_active',
  'student_or_staff_id',
];

function extractAccessToken(req) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  if (req.cookies && req.cookies.accessToken) {
    return req.cookies.accessToken;
  }
  return null;
}

function createAuthenticateMiddleware(UserModel = User) {
  return async function authenticate(req, res, next) {
    try {
      const token = extractAccessToken(req);
      if (!token) {
        return res.status(401).json({
          success: false,
          message: 'Unauthorized: access token missing',
        });
      }

      let decoded;
      try {
        decoded = verifyAccessToken(token);
      } catch (_err) {
        return res.status(401).json({
          success: false,
          message: 'Unauthorized: invalid or expired token',
        });
      }

      const freshUser = await UserModel.findByPk(decoded.sub, {
        attributes: USER_SAFE_ATTRIBUTES,
      });

      if (!freshUser || freshUser.is_active === false) {
        return res.status(401).json({
          success: false,
          message: 'Account is inactive or not found',
        });
      }

      req.user = toSafeUser(freshUser);
      return next();
    } catch (err) {
      return next(err);
    }
  };
}

const authenticate = createAuthenticateMiddleware(User);

module.exports = {
  authenticate,
  createAuthenticateMiddleware,
};
