'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    return queryInterface.createTable(
      'quote',
      {
        id: {
          type: Sequelize.DataTypes.BIGINT,
          allowNull: false,
          autoIncrement: true,
          unique: 'actions_unique',
          primaryKey: true,
        },
        editionId: {
          type: Sequelize.DataTypes.BIGINT,
          allowNull: false,
          references: { model: 'edition', key: 'id' },
        },
        quote: {
          type: Sequelize.DataTypes.STRING,
          allowNull: false,
        },
        format: {
          type: Sequelize.DataTypes.STRING,
          allowNull: false,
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
    return queryInterface.dropTable('quote');
  },
};
