const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/database');

const ROOM_TYPES = ['CLASSROOM', 'LAB', 'SEMINAR_ROOM'];
const ROOM_STATUSES = ['ACTIVE', 'MAINTENANCE'];

const Room = sequelize.define(
  'Room',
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
    room_number: {
      type: DataTypes.STRING(40),
      allowNull: false,
      unique: true,
    },
    type: {
      type: DataTypes.ENUM(...ROOM_TYPES),
      allowNull: false,
    },
    capacity: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    building: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    floor: {
      type: DataTypes.STRING(40),
      allowNull: false,
    },
    amenities: {
      type: DataTypes.JSONB,
      allowNull: false,
      defaultValue: [],
    },
    status: {
      type: DataTypes.ENUM(...ROOM_STATUSES),
      allowNull: false,
      defaultValue: 'ACTIVE',
    },
  },
  {
    tableName: 'rooms',
    underscored: true,
    timestamps: true,
  }
);

module.exports = {
  Room,
  ROOM_TYPES,
  ROOM_STATUSES,
};
