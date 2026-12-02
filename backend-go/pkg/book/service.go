package book

import (
	"encoding/binary"
	"encoding/json"
	"fmt"
	"net/http"
	"os"
	"github.com/gin-gonic/gin"
	_ "github.com/go-sql-driver/mysql"
	"main.go/pkg/database"
)

func GetBookByEditionId(c *gin.Context) {
	editionId := c.Param("editionId")

	var db = database.ManagerConection(c)

	bookFile, apiFailure := GetBookFilePath(db, editionId)
	if apiFailure != nil {
		c.JSON(apiFailure.HttpCode, gin.H{
			"message": apiFailure.Message,
			"error":   apiFailure.OriginalErr.Error(),
		})
		return
	}

	bookText, apiFailure := GetBookText(db, bookFile.ID)
	if apiFailure != nil {
		c.JSON(apiFailure.HttpCode, gin.H{
			"message": apiFailure.Message,
			"error":   apiFailure.OriginalErr.Error(),
		})
		return
	}

	var bookFileAbsolutePath string = os.Getenv("INSTITUTION_DIR") + "/" + bookFile.RelativePath

	fmt.Println(bookFileAbsolutePath)

	file, err := os.Open(bookFileAbsolutePath)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{
			"message": "No se encontró el archivo",
			"error":   err.Error(),
		})
		return
	}
	defer file.Close()

	fileInfo, err := file.Stat()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"message": "No se pudo obtener la información del archivo",
			"error":   err.Error(),
		})
		return
	}

	jsonData := bookText
	jsonBytes, err := json.Marshal(jsonData)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"message": "Error al codificar los datos JSON",
			"error":   err.Error(),
		})
		return
	}
	jsonSize := len(jsonBytes)

	totalSize := 4 + jsonSize + int(fileInfo.Size())

	responseBuffer := make([]byte, totalSize)

	binary.BigEndian.PutUint32(responseBuffer, uint32(jsonSize))

	copy(responseBuffer[4:], jsonBytes)

	_, err = file.Read(responseBuffer[4+jsonSize:])
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"message": "Error al leer el archivo",
			"error":   err.Error(),
		})
		return
	}

	c.Header("Content-Type", http.DetectContentType(responseBuffer))

	c.Data(http.StatusOK, "application/octet-stream", responseBuffer)
}

type DatabaseConnectionFailure struct {
	Code        int
	Message     string
	OriginalErr error
}
