'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    return queryInterface.createTable(
      'assessment',
      {
        id: {
          type: Sequelize.DataTypes.BIGINT,
          allowNull: false,
          autoIncrement: true,
          unique: 'actions_unique',
          primaryKey: true,
        },
        userId: {
          type: Sequelize.DataTypes.BIGINT,
          allowNull: false,
          references: { model: 'user', key: 'id' },
        },
        dbSource: {
          type: Sequelize.DataTypes.STRING,
          allowNull: false,
        },
        tableSource: {
          type: Sequelize.DataTypes.STRING,
          allowNull: false,
        },
        idSource: {
          type: Sequelize.DataTypes.BIGINT,
          allowNull: false,
        },
        assessment: {
          type: Sequelize.DataTypes.SMALLINT,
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
    return queryInterface.dropTable('assessment');
  },
};
