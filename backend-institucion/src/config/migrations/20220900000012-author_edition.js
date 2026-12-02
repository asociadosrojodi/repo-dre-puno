'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    return queryInterface.createTable(
      'author_edition',
      {
        id: {
          type: Sequelize.DataTypes.BIGINT,
          allowNull: false,
          autoIncrement: true,
          unique: 'actions_unique',
          primaryKey: true,
        },
        authorId: {
          type: Sequelize.DataTypes.BIGINT,
          allowNull: false,
          references: { model: 'author', key: 'id' },
        },
        editionId: {
          type: Sequelize.DataTypes.BIGINT,
          allowNull: false,
          references: { model: 'edition', key: 'id' },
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
    return queryInterface.dropTable('author_edition');
  },
};
