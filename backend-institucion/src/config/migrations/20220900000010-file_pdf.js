'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    return queryInterface.createTable(
      'file_pdf',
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
        file: {
          type: Sequelize.DataTypes.STRING,
          allowNull: false,
        },
        isDownloadable: {
          type: Sequelize.DataTypes.BOOLEAN,
          allowNull: false,
        },
        front: {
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
    return queryInterface.dropTable('file_pdf');
  },
};
