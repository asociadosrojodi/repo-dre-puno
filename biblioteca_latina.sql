/*
 Navicat Premium Data Transfer

 Source Server         : BibliotecaLatinaMV
 Source Server Type    : MySQL
 Source Server Version : 80043 (8.0.43-0ubuntu0.24.04.2)
 Source Host           : 192.168.213.137:3306
 Source Schema         : latina

 Target Server Type    : MySQL
 Target Server Version : 80043 (8.0.43-0ubuntu0.24.04.2)
 File Encoding         : 65001

 Date: 01/10/2025 09:56:23
*/

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ----------------------------
-- Table structure for assessment
-- ----------------------------
DROP TABLE IF EXISTS `assessment`;
CREATE TABLE `assessment`  (
  `id` int NOT NULL AUTO_INCREMENT,
  `studentId` bigint NOT NULL,
  `dbSource` varchar(255) CHARACTER SET latin1 COLLATE latin1_swedish_ci NOT NULL,
  `tableSource` varchar(255) CHARACTER SET latin1 COLLATE latin1_swedish_ci NOT NULL,
  `idSource` bigint NOT NULL,
  `assessment` smallint NOT NULL DEFAULT 0,
  `createdAt` datetime NULL DEFAULT NULL,
  `updatedAt` datetime NULL DEFAULT NULL,
  `deletedAt` datetime NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 5 CHARACTER SET = latin1 COLLATE = latin1_swedish_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of assessment
-- ----------------------------

-- ----------------------------
-- Table structure for author
-- ----------------------------
DROP TABLE IF EXISTS `author`;
CREATE TABLE `author`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `name` varchar(255) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci NOT NULL,
  `lastname` varchar(255) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci NOT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NULL DEFAULT NULL,
  `deletedAt` datetime NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `actions_unique`(`id` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 9 CHARACTER SET = utf8mb3 COLLATE = utf8mb3_general_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of author
-- ----------------------------
INSERT INTO `author` VALUES (5, 'José Manuel', 'Fernández Rodríguez', '2023-10-16 23:56:50', '2023-10-16 23:56:50', NULL);
INSERT INTO `author` VALUES (6, 'Encarnación', 'López Fernández', '2023-10-16 23:57:08', '2023-10-16 23:57:08', NULL);
INSERT INTO `author` VALUES (7, 'Doe', 'Jhon', '2025-09-26 17:32:55', '2025-09-26 17:32:55', NULL);
INSERT INTO `author` VALUES (8, 'Doe', 'Jhona', '2025-09-27 15:50:27', '2025-09-27 15:50:27', NULL);

-- ----------------------------
-- Table structure for author_edition
-- ----------------------------
DROP TABLE IF EXISTS `author_edition`;
CREATE TABLE `author_edition`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `authorId` bigint NOT NULL,
  `editionId` bigint NOT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `actions_unique`(`id` ASC) USING BTREE,
  INDEX `authorId`(`authorId` ASC) USING BTREE,
  INDEX `editionId`(`editionId` ASC) USING BTREE,
  CONSTRAINT `author_edition_ibfk_1` FOREIGN KEY (`authorId`) REFERENCES `author` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `author_edition_ibfk_2` FOREIGN KEY (`editionId`) REFERENCES `edition` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 23 CHARACTER SET = utf8mb3 COLLATE = utf8mb3_general_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of author_edition
-- ----------------------------
INSERT INTO `author_edition` VALUES (5, 5, 4);
INSERT INTO `author_edition` VALUES (6, 6, 4);

-- ----------------------------
-- Table structure for book
-- ----------------------------
DROP TABLE IF EXISTS `book`;
CREATE TABLE `book`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `categoryId` bigint NOT NULL,
  `title` varchar(255) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci NOT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NULL DEFAULT NULL,
  `deletedAt` datetime NULL DEFAULT NULL,
  `isBought` tinyint(1) NOT NULL DEFAULT 1,
  `isPrintable` tinyint(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `actions_unique`(`id` ASC) USING BTREE,
  INDEX `categoryId`(`categoryId` ASC) USING BTREE,
  CONSTRAINT `book_ibfk_1` FOREIGN KEY (`categoryId`) REFERENCES `category` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 8 CHARACTER SET = utf8mb3 COLLATE = utf8mb3_general_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of book
-- ----------------------------
INSERT INTO `book` VALUES (4, 1, 'Introducción al Álgebra', '2023-10-16 23:57:20', '2023-11-20 17:32:50', NULL, 1, 0);

-- ----------------------------
-- Table structure for book_career
-- ----------------------------
DROP TABLE IF EXISTS `book_career`;
CREATE TABLE `book_career`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `bookId` bigint NOT NULL,
  `careerId` bigint NOT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `actions_unique`(`id` ASC) USING BTREE,
  INDEX `bookId`(`bookId` ASC) USING BTREE,
  INDEX `careerId`(`careerId` ASC) USING BTREE,
  CONSTRAINT `book_career_ibfk_1` FOREIGN KEY (`bookId`) REFERENCES `book` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `book_career_ibfk_2` FOREIGN KEY (`careerId`) REFERENCES `career` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 14 CHARACTER SET = utf8mb3 COLLATE = utf8mb3_general_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of book_career
-- ----------------------------
INSERT INTO `book_career` VALUES (3, 4, 5);

-- ----------------------------
-- Table structure for book_content
-- ----------------------------
DROP TABLE IF EXISTS `book_content`;
CREATE TABLE `book_content`  (
  `id` int NOT NULL AUTO_INCREMENT,
  `fileId` bigint NOT NULL,
  `page` int NOT NULL,
  `content` mediumtext CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `formattedContent` mediumtext CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `fileId`(`fileId` ASC) USING BTREE,
  CONSTRAINT `book_content_ibfk_1` FOREIGN KEY (`fileId`) REFERENCES `file` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE = InnoDB AUTO_INCREMENT = 122771 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_general_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of book_content
-- ----------------------------

-- ----------------------------
-- Table structure for career
-- ----------------------------
DROP TABLE IF EXISTS `career`;
CREATE TABLE `career`  (
  `id` bigint NOT NULL,
  `name` varchar(255) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci NOT NULL,
  `visits` int NULL DEFAULT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NULL DEFAULT NULL,
  `deletedAt` datetime NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `actions_unique`(`id` ASC) USING BTREE
) ENGINE = InnoDB CHARACTER SET = utf8mb3 COLLATE = utf8mb3_general_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of career
-- ----------------------------
INSERT INTO `career` VALUES (5, 'General', NULL, '2023-10-17 00:09:37', '2023-10-17 00:09:37', NULL);
INSERT INTO `career` VALUES (15, 'Producción Agropecuaria', NULL, '2025-08-05 21:53:33', '2025-08-05 21:53:33', NULL);
INSERT INTO `career` VALUES (17, 'Contabilidad', NULL, '2025-05-21 15:20:17', '2025-05-21 15:20:17', NULL);
INSERT INTO `career` VALUES (18, 'Computación e Informática', NULL, '2025-05-21 16:45:41', '2025-05-21 16:45:41', NULL);
INSERT INTO `career` VALUES (21, 'Construcción Civil', NULL, '2025-05-21 16:33:09', '2025-05-21 16:33:09', NULL);
INSERT INTO `career` VALUES (22, 'Manejo Forestal', NULL, '2025-05-21 16:38:13', '2025-05-21 16:38:13', NULL);
INSERT INTO `career` VALUES (78, 'Terapia fisica y Rehabilitacion', NULL, '2025-05-21 16:57:21', '2025-05-21 16:57:21', NULL);
INSERT INTO `career` VALUES (81, 'Medio ambiente y recursos naturales', NULL, '2025-05-21 16:40:10', '2025-05-21 16:40:10', NULL);
INSERT INTO `career` VALUES (85, 'Gestión Logística', NULL, '2025-05-21 16:43:34', '2025-05-21 16:43:34', NULL);

-- ----------------------------
-- Table structure for category
-- ----------------------------
DROP TABLE IF EXISTS `category`;
CREATE TABLE `category`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `name` varchar(255) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci NOT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NULL DEFAULT NULL,
  `deletedAt` datetime NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `actions_unique`(`id` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 6 CHARACTER SET = utf8mb3 COLLATE = utf8mb3_general_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of category
-- ----------------------------
INSERT INTO `category` VALUES (1, 'Libros Propios', '2022-10-21 16:32:37', '2022-10-21 16:32:37', NULL);
INSERT INTO `category` VALUES (2, 'Ebook', '2025-09-30 09:35:02', NULL, NULL);
INSERT INTO `category` VALUES (3, 'Revistas', '2025-09-30 09:35:05', NULL, NULL);
INSERT INTO `category` VALUES (4, 'Folletos', '2025-09-30 09:35:07', NULL, NULL);
INSERT INTO `category` VALUES (5, 'Diapositivas', '2025-09-30 09:35:08', NULL, NULL);

-- ----------------------------
-- Table structure for comment
-- ----------------------------
DROP TABLE IF EXISTS `comment`;
CREATE TABLE `comment`  (
  `id` int NOT NULL AUTO_INCREMENT,
  `studentId` bigint NOT NULL,
  `dbSource` varchar(255) CHARACTER SET latin1 COLLATE latin1_swedish_ci NOT NULL,
  `tableSource` varchar(255) CHARACTER SET latin1 COLLATE latin1_swedish_ci NOT NULL,
  `idSource` bigint NOT NULL,
  `comment` text CHARACTER SET latin1 COLLATE latin1_swedish_ci NOT NULL,
  `createdAt` datetime NULL DEFAULT NULL,
  `updatedAt` datetime NULL DEFAULT NULL,
  `deletedAt` datetime NULL DEFAULT NULL,
  `replyId` int NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `replyId_foreign_key`(`replyId` ASC) USING BTREE,
  CONSTRAINT `replyId_foreign_key` FOREIGN KEY (`replyId`) REFERENCES `comment` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE = InnoDB AUTO_INCREMENT = 7 CHARACTER SET = latin1 COLLATE = latin1_swedish_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of comment
-- ----------------------------

-- ----------------------------
-- Table structure for dublin_core
-- ----------------------------
DROP TABLE IF EXISTS `dublin_core`;
CREATE TABLE `dublin_core`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `editionId` bigint NOT NULL,
  `title` varchar(255) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci NOT NULL,
  `keywords` varchar(255) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci NULL DEFAULT NULL,
  `description` text CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci NOT NULL,
  `source` varchar(255) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci NOT NULL,
  `language` varchar(255) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci NOT NULL,
  `relation` varchar(255) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci NULL DEFAULT NULL,
  `coverage` varchar(255) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci NULL DEFAULT NULL,
  `date` varchar(255) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci NOT NULL,
  `resourceType` varchar(255) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci NULL DEFAULT NULL,
  `format` varchar(255) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci NULL DEFAULT NULL,
  `idResource` bigint NULL DEFAULT NULL,
  `creator` varchar(255) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci NULL DEFAULT NULL,
  `editor` varchar(255) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci NULL DEFAULT NULL,
  `collaborator` varchar(255) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci NULL DEFAULT NULL,
  `rights` varchar(255) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci NULL DEFAULT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NULL DEFAULT NULL,
  `deletedAt` datetime NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `actions_unique`(`id` ASC) USING BTREE,
  INDEX `editionId`(`editionId` ASC) USING BTREE,
  CONSTRAINT `dublin_core_ibfk_1` FOREIGN KEY (`editionId`) REFERENCES `edition` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 7 CHARACTER SET = utf8mb3 COLLATE = utf8mb3_general_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of dublin_core
-- ----------------------------
INSERT INTO `dublin_core` VALUES (2, 4, 'Introducción al Álgebra', '', 'El paso de lo concreto a lo abstracto supone uno de los caminos de más difícil recorrido para nuestros\nalumnos y alumnas. El razonamiento algebraico implica representar, generalizar y formalizar patrones y\nregularidades y, para ello, el uso de símbolos y de expresiones literales se convierte en una herramienta necesaria\npara la resolución de problemas y la modelización de situaciones diversas. Esta realidad conceptual se\ntransforma para nuestro alumnado en una doble dificultar, por un lado el trabajo con expresiones literales y por\nel otro traducir enunciados a lenguaje algebraico.', 'Desconocido', 'Español', '', '', '2023', NULL, '', NULL, '', '', '', '', '2023-10-16 23:58:22', '2023-10-16 23:58:22', NULL);

-- ----------------------------
-- Table structure for edition
-- ----------------------------
DROP TABLE IF EXISTS `edition`;
CREATE TABLE `edition`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `bookId` bigint NOT NULL,
  `numberEdition` smallint NOT NULL,
  `isbn` varchar(255) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci NOT NULL,
  `editorial` varchar(255) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci NOT NULL,
  `numberPages` int NOT NULL,
  `visits` int NULL DEFAULT NULL,
  `rating` decimal(10, 2) NULL DEFAULT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NULL DEFAULT NULL,
  `deletedAt` datetime NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `actions_unique`(`id` ASC) USING BTREE,
  INDEX `bookId`(`bookId` ASC) USING BTREE,
  CONSTRAINT `edition_ibfk_1` FOREIGN KEY (`bookId`) REFERENCES `book` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 11 CHARACTER SET = utf8mb3 COLLATE = utf8mb3_general_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of edition
-- ----------------------------
INSERT INTO `edition` VALUES (4, 4, 1, '0009376721237', 'Desconocida', 25, NULL, 2.00, '2023-10-16 23:57:20', '2024-01-14 05:18:22', NULL);

-- ----------------------------
-- Table structure for favorite
-- ----------------------------
DROP TABLE IF EXISTS `favorite`;
CREATE TABLE `favorite`  (
  `id` int NOT NULL AUTO_INCREMENT,
  `studentId` bigint NOT NULL,
  `dbSource` varchar(255) CHARACTER SET latin1 COLLATE latin1_swedish_ci NOT NULL,
  `tableSource` varchar(255) CHARACTER SET latin1 COLLATE latin1_swedish_ci NOT NULL,
  `idSource` bigint NOT NULL,
  `createdAt` datetime NULL DEFAULT NULL,
  `updatedAt` datetime NULL DEFAULT NULL,
  `deletedAt` datetime NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 12 CHARACTER SET = latin1 COLLATE = latin1_swedish_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of favorite
-- ----------------------------

-- ----------------------------
-- Table structure for file
-- ----------------------------
DROP TABLE IF EXISTS `file`;
CREATE TABLE `file`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `editionId` bigint NOT NULL,
  `file` varchar(255) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci NOT NULL,
  `encryptedFileUrl` varchar(255) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci NOT NULL,
  `isDownloadable` tinyint(1) NOT NULL,
  `front` varchar(255) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci NOT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NULL DEFAULT NULL,
  `deletedAt` datetime NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `actions_unique`(`id` ASC) USING BTREE,
  INDEX `editionId`(`editionId` ASC) USING BTREE,
  CONSTRAINT `file_ibfk_1` FOREIGN KEY (`editionId`) REFERENCES `edition` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 13 CHARACTER SET = utf8mb3 COLLATE = utf8mb3_general_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of file
-- ----------------------------
INSERT INTO `file` VALUES (12, 4, 'document/1759329806255.pdf', '', 0, 'front/1759329808474.webp', '2025-10-01 07:04:22', '2025-10-01 14:43:28', NULL);

-- ----------------------------
-- Table structure for institution
-- ----------------------------
DROP TABLE IF EXISTS `institution`;
CREATE TABLE `institution`  (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `ruc` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `direction` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `logo` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL,
  `isUniversity` tinyint(1) NOT NULL,
  `isPublic` tinyint(1) NOT NULL,
  `subdomainId` bigint NOT NULL,
  `startDate` datetime NULL DEFAULT NULL,
  `endDate` datetime NULL DEFAULT NULL,
  `requestSecurePassword` tinyint(1) NOT NULL,
  `createdAt` datetime NULL DEFAULT NULL,
  `updatedAt` datetime NULL DEFAULT NULL,
  `deletedAt` datetime NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 1 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_general_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of institution
-- ----------------------------

-- ----------------------------
-- Table structure for last_read
-- ----------------------------
DROP TABLE IF EXISTS `last_read`;
CREATE TABLE `last_read`  (
  `id` int NOT NULL AUTO_INCREMENT,
  `studentId` bigint NOT NULL,
  `dbSource` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `tableSource` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `idSource` bigint NOT NULL,
  `lastRead` datetime NULL DEFAULT NULL,
  `createdAt` datetime NULL DEFAULT NULL,
  `updatedAt` datetime NULL DEFAULT NULL,
  `deletedAt` datetime NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 9 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of last_read
-- ----------------------------

-- ----------------------------
-- Table structure for menu
-- ----------------------------
DROP TABLE IF EXISTS `menu`;
CREATE TABLE `menu`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `roleId` bigint NULL DEFAULT NULL,
  `name` varchar(255) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci NOT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NULL DEFAULT NULL,
  `deletedAt` datetime NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `actions_unique`(`id` ASC) USING BTREE,
  INDEX `roleId`(`roleId` ASC) USING BTREE,
  CONSTRAINT `menu_ibfk_1` FOREIGN KEY (`roleId`) REFERENCES `role` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 4 CHARACTER SET = utf8mb3 COLLATE = utf8mb3_general_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of menu
-- ----------------------------
INSERT INTO `menu` VALUES (1, 1, 'Menú - Super Administrador', '2022-10-25 15:42:47', NULL, NULL);
INSERT INTO `menu` VALUES (2, 2, 'Menú - Administrador', '2022-10-25 15:42:47', NULL, NULL);
INSERT INTO `menu` VALUES (3, 3, 'Menú - User', '2022-10-25 15:42:47', NULL, NULL);

-- ----------------------------
-- Table structure for menu_option
-- ----------------------------
DROP TABLE IF EXISTS `menu_option`;
CREATE TABLE `menu_option`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `menuId` bigint NULL DEFAULT NULL,
  `optionId` bigint NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `actions_unique`(`id` ASC) USING BTREE,
  INDEX `menuId`(`menuId` ASC) USING BTREE,
  INDEX `optionId`(`optionId` ASC) USING BTREE,
  CONSTRAINT `menu_option_ibfk_1` FOREIGN KEY (`menuId`) REFERENCES `menu` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `menu_option_ibfk_2` FOREIGN KEY (`optionId`) REFERENCES `option` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 15 CHARACTER SET = utf8mb3 COLLATE = utf8mb3_general_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of menu_option
-- ----------------------------
INSERT INTO `menu_option` VALUES (1, 1, 1);
INSERT INTO `menu_option` VALUES (2, 1, 2);
INSERT INTO `menu_option` VALUES (3, 1, 3);
INSERT INTO `menu_option` VALUES (4, 1, 4);
INSERT INTO `menu_option` VALUES (5, 1, 5);
INSERT INTO `menu_option` VALUES (6, 1, 6);
INSERT INTO `menu_option` VALUES (7, 1, 7);
INSERT INTO `menu_option` VALUES (8, 1, 8);
INSERT INTO `menu_option` VALUES (9, 1, 9);
INSERT INTO `menu_option` VALUES (10, 1, 10);
INSERT INTO `menu_option` VALUES (11, 1, 11);
INSERT INTO `menu_option` VALUES (12, 1, 12);
INSERT INTO `menu_option` VALUES (13, 1, 13);
INSERT INTO `menu_option` VALUES (14, 1, 14);

-- ----------------------------
-- Table structure for module
-- ----------------------------
DROP TABLE IF EXISTS `module`;
CREATE TABLE `module`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `name` varchar(255) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci NOT NULL,
  `icon` text CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NULL DEFAULT NULL,
  `deletedAt` datetime NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `actions_unique`(`id` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 2 CHARACTER SET = utf8mb3 COLLATE = utf8mb3_general_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of module
-- ----------------------------
INSERT INTO `module` VALUES (1, 'General', NULL, '2022-10-25 15:42:47', NULL, NULL);

-- ----------------------------
-- Table structure for option
-- ----------------------------
DROP TABLE IF EXISTS `option`;
CREATE TABLE `option`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `optionId` bigint NULL DEFAULT NULL,
  `moduleId` bigint NULL DEFAULT NULL,
  `name` varchar(255) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci NOT NULL,
  `nameUrl` varchar(255) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci NULL DEFAULT NULL,
  `icon` text CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci NULL,
  `show` tinyint(1) NOT NULL,
  `order` int NOT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NULL DEFAULT NULL,
  `deletedAt` datetime NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `actions_unique`(`id` ASC) USING BTREE,
  INDEX `optionId`(`optionId` ASC) USING BTREE,
  INDEX `moduleId`(`moduleId` ASC) USING BTREE,
  CONSTRAINT `option_ibfk_1` FOREIGN KEY (`optionId`) REFERENCES `option` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `option_ibfk_2` FOREIGN KEY (`moduleId`) REFERENCES `module` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 15 CHARACTER SET = utf8mb3 COLLATE = utf8mb3_general_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of option
-- ----------------------------
INSERT INTO `option` VALUES (1, NULL, 1, 'Libros Asignados', 'BooksAdmin', 'bi-book-half', 0, 0, '2022-10-25 15:42:47', NULL, '2025-09-19 10:06:15');
INSERT INTO `option` VALUES (2, NULL, 1, 'Repositorio', 'Books', 'bi-book-half', 1, 1, '2022-11-18 09:20:02', NULL, NULL);
INSERT INTO `option` VALUES (3, NULL, 1, 'Carreras', 'Careers', 'bi-mortarboard', 1, 4, '2022-10-25 15:42:47', NULL, NULL);
INSERT INTO `option` VALUES (4, NULL, 1, 'Shortcuts', 'Shortcuts', 'bi-lightning-fill', 1, 8, '2022-10-25 15:42:47', NULL, NULL);
INSERT INTO `option` VALUES (5, NULL, 1, 'Administradores', 'Users', 'bi-people-fill', 1, 2, '2022-10-25 15:42:47', NULL, NULL);
INSERT INTO `option` VALUES (6, NULL, 1, 'ManagerUser', 'ManageUser', 'bi-person-fill-gear', 0, 0, '2022-11-09 15:47:25', NULL, '2025-09-19 10:06:15');
INSERT INTO `option` VALUES (7, NULL, 1, 'BookEditions', 'BookEditions', 'bi-book-fill', 0, 0, '2022-11-09 15:48:02', NULL, '2025-09-19 10:06:15');
INSERT INTO `option` VALUES (8, NULL, 1, 'BooksCareers', 'BooksCareers', 'bi-book-fill', 0, 11, '2022-11-09 15:48:23', NULL, NULL);
INSERT INTO `option` VALUES (9, NULL, 1, 'CareersInstitution', 'CareersInstitution', 'bi-buildings-fill', 0, 0, '2022-11-09 15:49:18', NULL, '2025-09-19 10:06:15');
INSERT INTO `option` VALUES (10, NULL, 1, 'Categorías', 'Categories', 'bi-book-fill', 1, 5, '2022-11-09 15:49:38', NULL, NULL);
INSERT INTO `option` VALUES (11, NULL, 1, 'Lectores', 'Students', 'bi-person-lines-fill', 1, 3, '2022-11-17 12:02:48', NULL, NULL);
INSERT INTO `option` VALUES (12, NULL, 1, 'Reportes', 'Reports', 'bi-flag-fill', 1, 6, '2022-12-22 17:45:17', NULL, NULL);
INSERT INTO `option` VALUES (13, NULL, 1, 'Settings', 'Settings', 'bi-gear-fill', 1, 7, '2022-11-09 15:50:00', NULL, NULL);
INSERT INTO `option` VALUES (14, NULL, 1, 'ManageStudent', 'ManageStudent', 'bi-person-fill-gear', 0, 0, '2022-11-18 09:20:02', NULL, NULL);

-- ----------------------------
-- Table structure for person
-- ----------------------------
DROP TABLE IF EXISTS `person`;
CREATE TABLE `person`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `name` varchar(255) CHARACTER SET latin1 COLLATE latin1_swedish_ci NOT NULL,
  `lastName` varchar(255) CHARACTER SET latin1 COLLATE latin1_swedish_ci NULL DEFAULT NULL,
  `documentNumber` varchar(10) CHARACTER SET latin1 COLLATE latin1_swedish_ci NULL DEFAULT NULL,
  `phone` varchar(255) CHARACTER SET latin1 COLLATE latin1_swedish_ci NULL DEFAULT NULL,
  `createdAt` datetime NULL DEFAULT NULL,
  `updatedAt` datetime NULL DEFAULT NULL,
  `deletedAt` datetime NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 58 CHARACTER SET = latin1 COLLATE = latin1_swedish_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of person
-- ----------------------------
INSERT INTO `person` VALUES (46, 'Jhon', 'Perez', '12345678', '920648575', '2023-10-17 00:27:40', '2025-09-20 00:09:19', NULL);

-- ----------------------------
-- Table structure for quote
-- ----------------------------
DROP TABLE IF EXISTS `quote`;
CREATE TABLE `quote`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `editionId` bigint NOT NULL,
  `formatId` bigint NOT NULL,
  `quote` varchar(255) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci NOT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `actions_unique`(`id` ASC) USING BTREE,
  INDEX `editionId`(`editionId` ASC) USING BTREE,
  INDEX `formatId`(`formatId` ASC) USING BTREE,
  CONSTRAINT `quote_ibfk_1` FOREIGN KEY (`editionId`) REFERENCES `edition` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `quote_ibfk_2` FOREIGN KEY (`formatId`) REFERENCES `quote_format` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 33 CHARACTER SET = utf8mb3 COLLATE = utf8mb3_general_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of quote
-- ----------------------------
INSERT INTO `quote` VALUES (3, 4, 1, 'Fernández R. José M. & López F. Encarnación. (2023). Introducción al Álgebra. (1 ed.). Desconocida.');
INSERT INTO `quote` VALUES (4, 4, 2, 'Fernández R. José M. y López F. Encarnación. Introducción al Álgebra, 1 ed. Desconocido: Desconocida, 2023.');
INSERT INTO `quote` VALUES (5, 4, 3, 'Fernández R. José M. y López F. Encarnación. Introducción al Álgebra. 1 ed., Desconocida, 2023.');
INSERT INTO `quote` VALUES (6, 4, 4, 'Fernández R. José M. y López F. Encarnación. Introducción al Álgebra. (1 ed.). Desconocido: Desconocida, 2023. ISBN: 0009376721237.');
INSERT INTO `quote` VALUES (7, 4, 5, 'Fernández R. José M. y López F. Encarnación. Introducción al Álgebra. 1 ed. Desconocido: Desconocida; 2023.');
INSERT INTO `quote` VALUES (8, 4, 6, 'Fernández R. José M. y López F. Encarnación. 2023. Introducción al Álgebra. Desconocido: Desconocida.');

-- ----------------------------
-- Table structure for quote_format
-- ----------------------------
DROP TABLE IF EXISTS `quote_format`;
CREATE TABLE `quote_format`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `format` varchar(255) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci NOT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `actions_unique`(`id` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 7 CHARACTER SET = utf8mb3 COLLATE = utf8mb3_general_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of quote_format
-- ----------------------------
INSERT INTO `quote_format` VALUES (1, 'APA 7° ed.');
INSERT INTO `quote_format` VALUES (2, 'IEEE');
INSERT INTO `quote_format` VALUES (3, 'MLA 8° ed.');
INSERT INTO `quote_format` VALUES (4, 'UNE-ISO 690');
INSERT INTO `quote_format` VALUES (5, 'Vancouver');
INSERT INTO `quote_format` VALUES (6, 'Chicago 17° ed.');

-- ----------------------------
-- Table structure for role
-- ----------------------------
DROP TABLE IF EXISTS `role`;
CREATE TABLE `role`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `name` varchar(255) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci NOT NULL,
  `alias` varchar(255) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci NOT NULL,
  `level` varchar(255) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci NULL DEFAULT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NULL DEFAULT NULL,
  `deletedAt` datetime NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `actions_unique`(`id` ASC, `name` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 4 CHARACTER SET = utf8mb3 COLLATE = utf8mb3_general_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of role
-- ----------------------------
INSERT INTO `role` VALUES (1, 'Super Administrador', 'super_admin', '1', '2022-10-25 15:42:47', NULL, NULL);
INSERT INTO `role` VALUES (2, 'Administrador', 'admin', '2', '2022-10-25 15:42:47', NULL, '2022-10-25 15:42:47');
INSERT INTO `role` VALUES (3, 'Usuario del sistema', 'user_system', '3', '2022-10-25 15:42:47', NULL, '2022-10-25 15:42:47');

-- ----------------------------
-- Table structure for role_user
-- ----------------------------
DROP TABLE IF EXISTS `role_user`;
CREATE TABLE `role_user`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `roleId` bigint NOT NULL,
  `userId` bigint NOT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `actions_unique`(`id` ASC) USING BTREE,
  INDEX `roleId`(`roleId` ASC) USING BTREE,
  INDEX `userId`(`userId` ASC) USING BTREE,
  CONSTRAINT `role_user_ibfk_1` FOREIGN KEY (`roleId`) REFERENCES `role` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT,
  CONSTRAINT `role_user_ibfk_2` FOREIGN KEY (`userId`) REFERENCES `user` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 6 CHARACTER SET = utf8mb3 COLLATE = utf8mb3_general_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of role_user
-- ----------------------------
INSERT INTO `role_user` VALUES (1, 1, 1);

-- ----------------------------
-- Table structure for shortcuts
-- ----------------------------
DROP TABLE IF EXISTS `shortcuts`;
CREATE TABLE `shortcuts`  (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NOT NULL,
  `url` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci NULL DEFAULT NULL,
  `createdAt` datetime NULL DEFAULT NULL,
  `updatedAt` datetime NULL DEFAULT NULL,
  `deletedAt` datetime NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 2 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_general_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of shortcuts
-- ----------------------------
INSERT INTO `shortcuts` VALUES (1, 'Educa Latina', 'https://educalatina.pe/', '2025-09-30 22:56:09', '2025-09-30 22:56:09', NULL);

-- ----------------------------
-- Table structure for student
-- ----------------------------
DROP TABLE IF EXISTS `student`;
CREATE TABLE `student`  (
  `id` int NOT NULL AUTO_INCREMENT,
  `email` varchar(255) CHARACTER SET latin1 COLLATE latin1_swedish_ci NOT NULL,
  `password` varchar(255) CHARACTER SET latin1 COLLATE latin1_swedish_ci NOT NULL,
  `avatar` varchar(255) CHARACTER SET latin1 COLLATE latin1_swedish_ci NULL DEFAULT NULL,
  `isActive` tinyint(1) NOT NULL DEFAULT 0,
  `isEmailVerified` tinyint(1) NOT NULL DEFAULT 0,
  `resetPasswordToken` varchar(255) CHARACTER SET latin1 COLLATE latin1_swedish_ci NULL DEFAULT NULL,
  `lastLogin` datetime NULL DEFAULT NULL,
  `createdAt` datetime NULL DEFAULT NULL,
  `updatedAt` datetime NULL DEFAULT NULL,
  `deletedAt` datetime NULL DEFAULT NULL,
  `personId` bigint NOT NULL,
  `careerId` bigint NOT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `personId`(`personId` ASC) USING BTREE,
  INDEX `careerId`(`careerId` ASC) USING BTREE,
  CONSTRAINT `career_id_fk` FOREIGN KEY (`careerId`) REFERENCES `career` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `person_id_fk` FOREIGN KEY (`personId`) REFERENCES `person` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE = InnoDB AUTO_INCREMENT = 61 CHARACTER SET = latin1 COLLATE = latin1_swedish_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of student
-- ----------------------------
INSERT INTO `student` VALUES (46, 'lector@biblioteca.com', '$2b$12$h6IqXy4sTLPhvD42Nx363uo37keOGQX2yCRX5J/gkXnmFvREWWXWa', NULL, 1, 1, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJuYW1lIjoiTWlndWVsIEFuZ2VsIiwiZG9jdW1lbnQiOiIxMjM0NTY3OCIsImVtYWlsIjoibWlndWVsLmVjYUBhbmRoZXVyaXMuY29tIiwiaWF0IjoxNzU4MzI1OTI2LCJleHAiOjE3NTgzMjYyMjZ9.VMKZ0GpkT9uw3q9owggHJmzYfokctCUw3LNOispa8sU', '2025-10-01 14:45:01', '2023-10-17 00:27:40', '2025-10-01 14:45:01', NULL, 46, 5);

-- ----------------------------
-- Table structure for system_configuration
-- ----------------------------
DROP TABLE IF EXISTS `system_configuration`;
CREATE TABLE `system_configuration`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `key` varchar(255) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci NOT NULL,
  `value` varchar(255) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci NULL DEFAULT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NULL DEFAULT NULL,
  `deletedAt` datetime NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `id`(`id` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 11 CHARACTER SET = utf8mb3 COLLATE = utf8mb3_general_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of system_configuration
-- ----------------------------
INSERT INTO `system_configuration` VALUES (1, 'applicationName', 'Biblioteca Latina', '2022-10-25 15:42:47', '2025-10-01 11:40:01', NULL);
INSERT INTO `system_configuration` VALUES (2, 'favicon', 'favicon/1759329784192.png', '2022-10-25 15:42:47', '2025-10-01 14:43:04', NULL);
INSERT INTO `system_configuration` VALUES (3, 'logo', 'logo/1759329775736.png', '2022-10-25 15:42:47', '2025-10-01 14:42:55', NULL);
INSERT INTO `system_configuration` VALUES (4, 'email', 'institucion@biblioteca.com', '2022-11-23 20:46:02', NULL, NULL);
INSERT INTO `system_configuration` VALUES (5, 'tokenReaderBook', '$2a$12$EeXzaBRYmdsyVW0XfXO6Me6P8GxcjxQXofUgBwOGGeZMCCbkF5JL6', '2022-11-28 14:48:05', NULL, NULL);
INSERT INTO `system_configuration` VALUES (6, 'banner', 'banner/1759329788757.png', '2022-11-28 14:48:05', '2025-10-01 14:43:08', NULL);
INSERT INTO `system_configuration` VALUES (7, 'supportEmails', 'example@gmail.com', '2022-11-28 14:48:05', NULL, NULL);
INSERT INTO `system_configuration` VALUES (8, 'showPdfReader', 'false', '2025-06-16 20:48:56', NULL, NULL);

-- ----------------------------
-- Table structure for tenant
-- ----------------------------
DROP TABLE IF EXISTS `tenant`;
CREATE TABLE `tenant`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `createdAt` timestamp NULL DEFAULT NULL,
  `updatedAt` timestamp NULL DEFAULT NULL,
  `data` json NULL,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 269 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of tenant
-- ----------------------------
INSERT INTO `tenant` VALUES (1, '2023-09-30 16:03:24', '2023-09-30 16:03:24', '{\"dbName\": \"latina\"}');

-- ----------------------------
-- Table structure for user
-- ----------------------------
DROP TABLE IF EXISTS `user`;
CREATE TABLE `user`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `isActive` tinyint(1) NOT NULL,
  `isEmailVerified` tinyint(1) NOT NULL,
  `email` varchar(255) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci NOT NULL,
  `name` varchar(255) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci NOT NULL,
  `password` varchar(255) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci NOT NULL,
  `resetPasswordToken` varchar(255) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci NULL DEFAULT NULL,
  `lastLogin` datetime NULL DEFAULT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NULL DEFAULT NULL,
  `deletedAt` datetime NULL DEFAULT NULL,
  `wrongAttemps` int NULL DEFAULT 0,
  `blockedAt` datetime NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `actions_unique`(`id` ASC, `email` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 5 CHARACTER SET = utf8mb3 COLLATE = utf8mb3_general_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of user
-- ----------------------------
INSERT INTO `user` VALUES (1, 1, 1, 'admin@biblioteca.com', 'Administrador', '$2b$12$h6IqXy4sTLPhvD42Nx363uo37keOGQX2yCRX5J/gkXnmFvREWWXWa', NULL, NULL, '2023-09-30 00:00:00', '2025-09-25 23:01:32', NULL, 0, NULL);

-- ----------------------------
-- Table structure for user_profile
-- ----------------------------
DROP TABLE IF EXISTS `user_profile`;
CREATE TABLE `user_profile`  (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `userId` bigint NOT NULL,
  `avatar` varchar(255) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci NULL DEFAULT NULL,
  `phone` varchar(255) CHARACTER SET utf8mb3 COLLATE utf8mb3_general_ci NULL DEFAULT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NULL DEFAULT NULL,
  `deletedAt` datetime NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE INDEX `actions_unique`(`id` ASC) USING BTREE,
  INDEX `userId`(`userId` ASC) USING BTREE,
  CONSTRAINT `user_profile_ibfk_1` FOREIGN KEY (`userId`) REFERENCES `user` (`id`) ON DELETE RESTRICT ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 5 CHARACTER SET = utf8mb3 COLLATE = utf8mb3_general_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of user_profile
-- ----------------------------
INSERT INTO `user_profile` VALUES (1, 1, NULL, NULL, '2023-09-30 00:00:00', NULL, NULL);

-- ----------------------------
-- Table structure for view_bookmark
-- ----------------------------
DROP TABLE IF EXISTS `view_bookmark`;
CREATE TABLE `view_bookmark`  (
  `id` int NOT NULL AUTO_INCREMENT,
  `studentId` bigint NOT NULL,
  `dbSource` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `tableSource` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `idSource` bigint NOT NULL,
  `numberPage` int NOT NULL,
  `createdAt` datetime NULL DEFAULT NULL,
  `updatedAt` datetime NULL DEFAULT NULL,
  `deletedAt` datetime NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 2 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of view_bookmark
-- ----------------------------

-- ----------------------------
-- Table structure for view_comment
-- ----------------------------
DROP TABLE IF EXISTS `view_comment`;
CREATE TABLE `view_comment`  (
  `id` int NOT NULL AUTO_INCREMENT,
  `studentId` bigint NOT NULL,
  `dbSource` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `tableSource` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `idSource` bigint NOT NULL,
  `comment` text CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `numberPage` int NOT NULL,
  `createdAt` datetime NULL DEFAULT NULL,
  `updatedAt` datetime NULL DEFAULT NULL,
  `deletedAt` datetime NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 3 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of view_comment
-- ----------------------------

-- ----------------------------
-- Table structure for visits
-- ----------------------------
DROP TABLE IF EXISTS `visits`;
CREATE TABLE `visits`  (
  `id` int NOT NULL AUTO_INCREMENT,
  `studentId` int NOT NULL,
  `editionId` int NOT NULL,
  `institutionId` int NOT NULL,
  `dbSource` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `readingTime` int NULL DEFAULT 0,
  `createdAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `deletedAt` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`) USING BTREE,
  INDEX `visits_ibfk_1`(`studentId` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 47090 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_0900_ai_ci ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of visits
-- ----------------------------

SET FOREIGN_KEY_CHECKS = 1;
