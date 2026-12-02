'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    return queryInterface.createTable(
      'person',
      {
        id: {
          type: Sequelize.DataTypes.BIGINT,
          allowNull: false,
          autoIncrement: true,
          unique: 'actions_unique',
          primaryKey: true,
        },
        name: {
          type: Sequelize.DataTypes.STRING,
          allowNull: false,
        },
        lastName: {
          type: Sequelize.DataTypes.STRING,
          allowNull: false,
          },
        documentNumber: {
          type: Sequelize.DataTypes.STRING,
          allowNull: false,
          },
        phone: {
          type: Sequelize.DataTypes.STRING,
          allowNull: false,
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
            fields: ['id'],
          },
        },
      },
    );
  },

  down: async (queryInterface) => {
    return queryInterface.dropTable('person');
  },
};
