package main

import (
	"fmt"
	"net/http"
	"os"
	"path/filepath"

	"github.com/gin-gonic/gin"
	_ "github.com/go-sql-driver/mysql"
	"github.com/joho/godotenv"

	"main.go/pkg/book"
	"main.go/pkg/middleware"
)

func main() {
	// Cargar las variables de entorno desde el archivo .env
	absPath, err := filepath.Abs(".env")
	if err != nil {
		fmt.Println("Error al obtener la ruta absoluta del archivo .env:", err)
		return
	}
	err = godotenv.Load(absPath)
	if err != nil {
		fmt.Println("Error al cargar el archivo .env:", err)
		return
	}

	// Inicializar el enrutador de Gin
	router := gin.Default()

	router.Use(CORSMiddleware())
	// Middleware para autenticación con token Bearer
	router.Use(middleware.WithAuth())

	// Ruta protegida
	router.GET("/protected", protectedHandler)

	// Ruta para descargar libro completo
	router.GET("/books/:editionId", book.GetBookByEditionId)

	//ruta para obtener base 64 encriptado de un archivo en partes - version con coneccion a bd
	router.GET("/reader/:editionId", book.GetEncryptedPartsFile)

	router.GET("/reader-tenant/:bookUuid", book.GetBookTenantParts)

	// Iniciar el servidor en el puerto 8080
	router.Run(":" + os.Getenv("PORT"))
}

// Controlador para la ruta protegida
func protectedHandler(c *gin.Context) {
	c.String(http.StatusOK, "¡Ruta protegida con éxito!")
}

func CORSMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {

		c.Header("Access-Control-Allow-Origin", "*")
		c.Header("Access-Control-Allow-Credentials", "true")
		c.Header("Access-Control-Allow-Headers", "Content-Type, Content-Length, Accept-Encoding, X-CSRF-Token, Authorization, accept, origin, Cache-Control, X-Requested-With")
		c.Header("Access-Control-Allow-Methods", "POST,HEAD,PATCH, OPTIONS, GET, PUT")

		if c.Request.Method == "OPTIONS" {
			c.AbortWithStatus(204)
			return
		}

		c.Next()
	}
}
