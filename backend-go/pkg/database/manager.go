package database

import (
	"database/sql"
	"github.com/gin-gonic/gin"
	"main.go/pkg/common"
)

func ManagerConection(c *gin.Context) *sql.DB {
	var adminDb *sql.DB
	var apiFailure *common.ApiFailure

	adminDb, apiFailure = GetAdminDB()
	if apiFailure != nil {
		c.JSON(apiFailure.HttpCode, gin.H{
			"message": apiFailure.Message,
			"error":   apiFailure.OriginalErr.Error(),
		})
	}

	return adminDb
}