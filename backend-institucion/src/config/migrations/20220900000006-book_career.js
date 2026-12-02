'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    return queryInterface.createTable(
      'book_career',
      {
        id: {
          type: Sequelize.DataTypes.BIGINT,
          allowNull: false,
          autoIncrement: true,
          unique: 'actions_unique',
          primaryKey: true,
        },
        bookId: {
          type: Sequelize.DataTypes.BIGINT,
          allowNull: false,
          references: { model: 'book', key: 'id' },
        },
        careerId: {
          type: Sequelize.DataTypes.BIGINT,
          allowNull: false,
          references: { model: 'career', key: 'id' },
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
    return queryInterface.dropTable('book_career');
  },
};
