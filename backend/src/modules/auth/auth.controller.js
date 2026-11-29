const ApiError = require('../../utils/ApiError');
const { getRefreshCookieOptions } = require('../../utils/jwt');
const { validateRegisterInput, validateLoginInput } = require('./auth.validation');

function createAuthController(authService) {
  function setRefreshCookie(res, refreshToken) {
    res.cookie('refreshToken', refreshToken, getRefreshCookieOptions());
  }

  function clearRefreshCookie(res) {
    const { maxAge, ...clearOptions } = getRefreshCookieOptions();
    res.clearCookie('refreshToken', clearOptions);
  }

  async function register(req, res, next) {
    try {
      const validation = validateRegisterInput(req.body);
      if (!validation.isValid) {
        throw new ApiError(400, 'Validation failed', validation.errors);
      }

      const result = await authService.register(validation.data);
      setRefreshCookie(res, result.refreshToken);

      return res.status(201).json({
        success: true,
        message: 'Account registered successfully',
        data: {
          user: result.user,
          accessToken: result.accessToken,
        },
      });
    } catch (err) {
      return next(err);
    }
  }

  async function login(req, res, next) {
    try {
      const validation = validateLoginInput(req.body);
      if (!validation.isValid) {
        throw new ApiError(400, 'Validation failed', validation.errors);
      }

      const result = await authService.login(validation.data);
      setRefreshCookie(res, result.refreshToken);

      return res.status(200).json({
        success: true,
        message: 'Logged in successfully',
        data: {
          user: result.user,
          accessToken: result.accessToken,
        },
      });
    } catch (err) {
      return next(err);
    }
  }

  async function refresh(req, res, next) {
    try {
      const token = req.cookies ? req.cookies.refreshToken : null;
      const result = await authService.refresh(token);
      setRefreshCookie(res, result.refreshToken);

      return res.status(200).json({
        success: true,
        data: {
          user: result.user,
          accessToken: result.accessToken,
        },
      });
    } catch (err) {
      clearRefreshCookie(res);
      return next(err);
    }
  }

  function logout(_req, res) {
    clearRefreshCookie(res);
    return res.status(200).json({
      success: true,
      message: 'Logged out successfully',
    });
  }

  function me(req, res) {
    return res.status(200).json({
      success: true,
      data: {
        user: req.user,
      },
    });
  }

  return {
    register,
    login,
    refresh,
    logout,
    me,
  };
}

module.exports = {
  createAuthController,
};
