const { User, toSafeUser } = require('./user.model');

const USER_ATTRIBUTES = [
  'id',
  'name',
  'email',
  'role',
  'student_or_staff_id',
  'is_active',
  'created_at',
  'updated_at',
];

function createUserService(UserModel = User) {
  async function listUsers() {
    const users = await UserModel.findAll({
      attributes: USER_ATTRIBUTES,
      order: [['created_at', 'DESC']],
    });
    return users.map(toSafeUser);
  }

  return {
    listUsers,
  };
}

module.exports = {
  createUserService,
  userService: createUserService(User),
};
