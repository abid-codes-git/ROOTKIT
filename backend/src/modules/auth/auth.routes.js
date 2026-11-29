const express = require('express');
const { createAuthController } = require('./auth.controller');

function createAuthRouter({ authService, authenticate }) {
  const router = express.Router();
  const controller = createAuthController(authService);

  router.post('/register', controller.register);
  router.post('/login', controller.login);
  router.post('/refresh', controller.refresh);
  router.post('/logout', controller.logout);
  router.get('/me', authenticate, controller.me);

  return router;
}

module.exports = {
  createAuthRouter,
};
