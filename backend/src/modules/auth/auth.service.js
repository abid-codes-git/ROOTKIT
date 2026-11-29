const bcrypt = require('bcrypt');
const { Op } = require('sequelize');
const ApiError = require('../../utils/ApiError');
const {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} = require('../../utils/jwt');
const { User, toSafeUser } = require('../users/user.model');

const SALT_ROUNDS = 10;

function createAuthService(UserModel = User) {
  async function register({ name, email, password, student_or_staff_id }) {
    const existing = await UserModel.findOne({
      where: {
        [Op.or]: [{ email }, { student_or_staff_id }],
      },
    });

    if (existing) {
      if (existing.email === email) {
        throw new ApiError(409, 'An account with this email already exists');
      }
      throw new ApiError(409, 'This Student/Staff ID is already registered');
    }

    const password_hash = await bcrypt.hash(password, SALT_ROUNDS);

    // Always force self-registration to STUDENT to prevent privilege escalation
    const user = await UserModel.create({
      name,
      email,
      password_hash,
      role: 'STUDENT',
      student_or_staff_id,
      is_active: true,
    });

    const safeUser = toSafeUser(user);
    return {
      user: safeUser,
      accessToken: signAccessToken(safeUser),
      refreshToken: signRefreshToken(safeUser),
    };
  }

  async function login({ email, password }) {
    const user = await UserModel.findOne({ where: { email } });
    if (!user) {
      throw new ApiError(401, 'Invalid email or password');
    }

    const passwordMatches = await bcrypt.compare(password, user.password_hash);
    if (!passwordMatches) {
      throw new ApiError(401, 'Invalid email or password');
    }

    if (user.is_active === false) {
      throw new ApiError(401, 'Account is inactive or not found');
    }

    const safeUser = toSafeUser(user);
    return {
      user: safeUser,
      accessToken: signAccessToken(safeUser),
      refreshToken: signRefreshToken(safeUser),
    };
  }

  async function refresh(refreshToken) {
    if (!refreshToken) {
      throw new ApiError(401, 'Refresh token missing');
    }

    let decoded;
    try {
      decoded = verifyRefreshToken(refreshToken);
    } catch (_err) {
      throw new ApiError(401, 'Invalid or expired refresh token');
    }

    if (decoded.type !== 'refresh') {
      throw new ApiError(401, 'Invalid refresh token');
    }

    const user = await UserModel.findByPk(decoded.sub);
    if (!user || user.is_active === false) {
      throw new ApiError(401, 'Account is inactive or not found');
    }

    const safeUser = toSafeUser(user);
    return {
      user: safeUser,
      accessToken: signAccessToken(safeUser),
      refreshToken: signRefreshToken(safeUser),
    };
  }

  return {
    register,
    login,
    refresh,
  };
}

module.exports = {
  createAuthService,
  authService: createAuthService(User),
};
