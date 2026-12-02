package book

import (
	"net/http"
	"os"
	"strconv"

	"github.com/gin-gonic/gin"
	"github.com/pdfcpu/pdfcpu/pkg/api"
	"main.go/pkg/common"
)

func GetBookTenantParts(c *gin.Context) {

	bookUuid := c.Param("bookUuid")

	from, err := strconv.Atoi(c.Query("from"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid 'from' query parameter"})
	}

	to, err := strconv.Atoi(c.Query("to"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid 'to' query parameter"})
		return
	}

	tenantDir := os.Getenv("INSTITUTION_DIR")

	bookFileAbsolutePath, err := common.GetAbsolutePathBook(tenantDir, bookUuid)

	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": err.Error()})
		return
	}

	ctx, err := api.ReadContextFile(bookFileAbsolutePath)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"message": "Error al leer el archivo",
			"error":   err.Error(),
		})
		return
	}

	result, err := common.GetPageRangeWithFourNext(ctx, from, to)

	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"message": "Error al obtener las partes del libro",
			"error":   err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"data":    result,
		"success": true,
		"message": "Partes del libro obtenidas con éxito",
	})
}
