package book

import (
	"bufio"
	"bytes"
	"encoding/base64"
	"fmt"
	"net/http"
	"os"
	"strconv"
	"strings"

	"github.com/gin-gonic/gin"
	"github.com/pdfcpu/pdfcpu/pkg/api"
	"github.com/pdfcpu/pdfcpu/pkg/pdfcpu"
	"github.com/pdfcpu/pdfcpu/pkg/pdfcpu/model"
	"main.go/pkg/database"
)

func GetEncryptedPartsFile(c *gin.Context) {
	fmt.Println("GetEncryptedPartsFile")
	editionId := c.Param("editionId")

	from, err := strconv.Atoi(c.Query("from"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid 'from' query parameter"})
	}

	to, err := strconv.Atoi(c.Query("to"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid 'to' query parameter"})
		return
	}

	var db = database.ManagerConection(c)

	bookFile, apiFailure := GetBookFilePath(db, editionId)
	if apiFailure != nil {
		c.JSON(apiFailure.HttpCode, gin.H{
			"message": apiFailure.Message,
			"error":   apiFailure.OriginalErr.Error(),
		})
		return
	}

	publicKey := strings.ReplaceAll(bookFile.RelativePath, "migrate/", "")

	publicKey = strings.ReplaceAll(publicKey, "document/", "")

	publicKey = strings.ReplaceAll(publicKey, ".pdf", "")

	var bookFileAbsolutePath string = os.Getenv("INSTITUTION_DIR") + "/" + bookFile.RelativePath

	ctx, err := api.ReadContextFile(bookFileAbsolutePath)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"message": "Error al leer el archivo",
			"error":   err.Error(),
		})
		return
	}

	selectedPages := api.PagesForPageRange(from, to)

	usePgCache := false

	ctxNew, err := pdfcpu.ExtractPages(ctx, selectedPages, usePgCache)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"message": " ExtractPages():",
			"error":   err.Error(),
		})
		return
	}

	var buf bytes.Buffer

	writer := bufio.NewWriter(&buf)

	if err := api.Write(ctxNew, writer, model.NewDefaultConfiguration()); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"message": "Error al escribir el PDF en el buffer",
			"error":   err.Error(),
		})
		return
	}

	if err := writer.Flush(); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"message": "Error al vaciar el buffer",
			"error":   err.Error(),
		})
		return
	}

	base64Data := base64.StdEncoding.EncodeToString(buf.Bytes())

	data := gin.H{
		"publicKey": publicKey,
		"base64":    base64Data,
	}

	c.JSON(http.StatusOK, gin.H{
		"data":    data,
		"success": true,
		"message": "Archivo encriptado",
	})

}
