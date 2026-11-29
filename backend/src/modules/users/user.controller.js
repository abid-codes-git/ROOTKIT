function createUserController(userService) {
  async function listUsers(_req, res, next) {
    try {
      const users = await userService.listUsers();
      return res.status(200).json({
        success: true,
        data: { users },
      });
    } catch (err) {
      return next(err);
    }
  }

  return {
    listUsers,
  };
}

module.exports = {
  createUserController,
};
