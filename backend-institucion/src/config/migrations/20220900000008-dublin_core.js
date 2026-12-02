'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    return queryInterface.createTable(
      'dublin_core',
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
        title: {
          type: Sequelize.DataTypes.STRING,
          allowNull: false,
        },
        keywords: {
          type: Sequelize.DataTypes.STRING,
          allowNull: false,
        },
        description: {
          type: Sequelize.DataTypes.TEXT,
          allowNull: false,
        },
        source: {
          type: Sequelize.DataTypes.STRING,
          allowNull: false,
        },
        language: {
          type: Sequelize.DataTypes.STRING,
          allowNull: false,
        },
        relation: {
          type: Sequelize.DataTypes.STRING,
          allowNull: false,
        },
        coverage: {
          type: Sequelize.DataTypes.STRING,
          allowNull: false,
        },
        date: {
          type: Sequelize.DataTypes.STRING,
          allowNull: false,
        },
        resourceType: {
          type: Sequelize.DataTypes.STRING,
          allowNull: false,
        },
        format: {
          type: Sequelize.DataTypes.STRING,
          allowNull: false,
        },
        idResource: {
          type: Sequelize.DataTypes.BIGINT,
          allowNull: false,
        },
        creator: {
          type: Sequelize.DataTypes.STRING,
          allowNull: false,
        },
        editor: {
          type: Sequelize.DataTypes.STRING,
          allowNull: false,
        },
        collaborator: {
          type: Sequelize.DataTypes.STRING,
          allowNull: false,
        },
        rights: {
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
    return queryInterface.dropTable('dublin_core');
  },
};
