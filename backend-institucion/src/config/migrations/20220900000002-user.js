'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    return queryInterface.createTable(
      'user',
      {
        id: {
          type: Sequelize.DataTypes.BIGINT,
          allowNull: false,
          autoIncrement: true,
          unique: 'actions_unique',
          primaryKey: true,
        },
        roleId: {
          type: Sequelize.DataTypes.BIGINT,
          allowNull: false,
          references: { model: 'role', key: 'id' },
        },
        dni: {
          type: Sequelize.DataTypes.CHAR(8),
          allowNull: true,
          unique: 'actions_unique',
        },
        name: {
          type: Sequelize.DataTypes.STRING,
          allowNull: false,
        },
        lastname: {
          type: Sequelize.DataTypes.STRING,
          allowNull: false,
        },
        email: {
          type: Sequelize.DataTypes.STRING,
          allowNull: false,
          unique: 'actions_unique',
        },
        password: {
          type: Sequelize.DataTypes.STRING,
          allowNull: false,
        },
        token: {
          type: Sequelize.DataTypes.STRING,
          allowNull: true,
        },
        createdAt: {
          type: Sequelize.DataTypes.DATE,
          allowNull: false,
        },
        updatedAt: {
          type: Sequelize.DataTypes.DATE,
          allowNull: true,
        },
        deletedAt: {
          type: Sequelize.DataTypes.DATE,
          allowNull: true,
        },
      },
      {
        uniqueKeys: {
          actions_unique: {
            fields: ['id', 'dni', 'email'],
          },
        },
      },
    );
  },

  down: async (queryInterface) => {
    return queryInterface.dropTable('user');
  },
};
