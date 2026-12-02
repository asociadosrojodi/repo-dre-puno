'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    return queryInterface.createTable(
      'edition',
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
        numberEdition: {
          type: Sequelize.DataTypes.SMALLINT,
          allowNull: false,
        },
        isbn: {
          type: Sequelize.DataTypes.STRING,
          allowNull: false,
        },
        editorial: {
          type: Sequelize.DataTypes.STRING,
          allowNull: false,
        },
        numberPages: {
          type: Sequelize.DataTypes.INTEGER,
          allowNull: false,
        },
        visits: {
          type: Sequelize.DataTypes.INTEGER,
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
            fields: ['id'],
          },
        },
      },
    );
  },

  down: async (queryInterface) => {
    return queryInterface.dropTable('edition');
  },
};
