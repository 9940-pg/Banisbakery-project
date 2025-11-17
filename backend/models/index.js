// backend/models/index.js

const { Sequelize, DataTypes } = require('sequelize');
require('dotenv').config(); // Load environment variables

// Load database configuration
const config = require('../config/database.js');
const env = process.env.NODE_ENV || 'development';
const dbConfig = config[env];

// Initialize Sequelize instance
const sequelize = new Sequelize(
  dbConfig.database,
  dbConfig.username,
  dbConfig.password,
  {
    host: dbConfig.host,
    port: dbConfig.port,
    dialect: 'mysql',
    logging: false, // disable SQL logging, change to true for debugging
  }
);

const db = {};

// Import models
db.User = require('./User')(sequelize, DataTypes);
db.Order = require('./Order')(sequelize, DataTypes);
db.Payment = require('./Payment')(sequelize, DataTypes);
db.Address = require('./Address')(sequelize, DataTypes);

// Setup associations if defined
Object.keys(db).forEach(modelName => {
  if (db[modelName].associate) {
    db[modelName].associate(db);
  }
});

// Export Sequelize instance and models
db.sequelize = sequelize;
db.Sequelize = Sequelize;

module.exports = db;
