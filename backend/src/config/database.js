const { Sequelize } = require('sequelize');
const env = require('./env');

function createSequelizeInstance() {
  if (!env.databaseUrl) {
    return new Sequelize('academic_room_booking', 'postgres', 'postgres', {
      host: 'localhost',
      dialect: 'postgres',
      logging: false,
    });
  }

  return new Sequelize(env.databaseUrl, {
    dialect: 'postgres',
    logging: false,
    dialectOptions: env.dbSsl
      ? {
          ssl: {
            require: true,
            rejectUnauthorized: false,
          },
        }
      : {},
  });
}

const sequelize = createSequelizeInstance();

async function connectDatabase() {
  if (!env.databaseUrl) {
    throw new Error('DATABASE_URL is not set. Configure backend/.env before starting the server.');
  }
  await sequelize.authenticate();
  await sequelize.sync();
}

module.exports = {
  sequelize,
  connectDatabase,
};
