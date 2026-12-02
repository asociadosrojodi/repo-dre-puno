'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    return queryInterface.createTable(
      'student',
      {
        id: {
          type: Sequelize.DataTypes.BIGINT,
          allowNull: false,
          autoIncrement: true,
          unique: 'actions_unique',
          primaryKey: true,
        },

        email: {
          type: Sequelize.DataTypes.STRING,
          allowNull: false,
        },
        password: {
          type: Sequelize.DataTypes.STRING,
          allowNull: false,
        },
        avatar: {
          type: Sequelize.DataTypes.STRING,
          allowNull: true,
        },

        isActive: {
          type: Sequelize.DataTypes.BOOLEAN,
          allowNull: true,
          default: false,
        },
        isEmailVerified: {
          type: Sequelize.DataTypes.BOOLEAN,
          allowNull: true,
          default: false,
        },

        resetPasswordToken: {
          type: Sequelize.DataTypes.STRING,
          allowNull: true,
        },

        lastLogin: {
          type: Sequelize.DataTypes.DATE,
          allowNull: true,
        },
        personId: {
          type: Sequelize.DataTypes.BIGINT,
          allowNull: false,
          foreignKey: true,
          references: { model: 'person', key: 'id' },
        },
        careerId: {
          type: Sequelize.DataTypes.BIGINT,
          allowNull: false,
          foreignKey: true,
          references: { model: 'career', key: 'id' },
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
    return queryInterface.dropTable('student');
  },
};
