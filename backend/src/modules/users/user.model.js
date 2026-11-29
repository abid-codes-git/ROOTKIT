const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/database');

const ROLES = ['STUDENT', 'STAFF', 'ADMIN'];

const User = sequelize.define(
  'User',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING(120),
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING(160),
      allowNull: false,
      unique: true,
    },
    password_hash: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    role: {
      type: DataTypes.ENUM(...ROLES),
      allowNull: false,
      defaultValue: 'STUDENT',
    },
    student_or_staff_id: {
      type: DataTypes.STRING(60),
      allowNull: false,
      unique: true,
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
  },
  {
    tableName: 'users',
    underscored: true,
    timestamps: true,
  }
);

function toSafeUser(user) {
  if (!user) return null;
  const raw = typeof user.toJSON === 'function' ? user.toJSON() : user;
  const { password_hash, ...safeUser } = raw;
  return safeUser;
}

module.exports = {
  User,
  ROLES,
  toSafeUser,
};
