package middleware

import (
	"fmt"
	"net/http"
	"strings"

	"github.com/dgrijalva/jwt-go"
	"github.com/gin-gonic/gin"
	_ "github.com/go-sql-driver/mysql"
)

// Middleware para autenticación con token Bearer
func WithAuth() gin.HandlerFunc {
	return func(c *gin.Context) {
		// Verificar la presencia del encabezado Authorization
		tokenString := c.GetHeader("Authorization")
		if tokenString == "" {
			c.AbortWithStatus(http.StatusUnauthorized)
			return
		}

		// Verificar el formato del token Bearer
		if !strings.HasPrefix(tokenString, "Bearer ") {
			c.AbortWithStatus(http.StatusUnauthorized)
			return
		}

		// Extraer el token de la cadena
		tokenString = strings.TrimPrefix(tokenString, "Bearer ")

		// Validar token
		token, err := jwt.Parse(tokenString, func(token *jwt.Token) (interface{}, error) {
			// Verificar el algoritmo de firma
			if _, ok := token.Method.(*jwt.SigningMethodHMAC); !ok {
				return nil, fmt.Errorf("signing method invalid")
			}

			// Give the same secret key used while signing the token in NestJS
			secretKey := []byte("APP_STUDENT_TOKEN_SESSION")

			return secretKey, nil
		})

		// Manejar errores de verificación del token
		if err != nil {
			c.AbortWithStatus(http.StatusUnauthorized)
			return
		}

		// Verificar si el token es válido
		if !token.Valid {
			c.AbortWithStatus(http.StatusUnauthorized)
			return
		}

		// Autenticación exitosa, continuar con la siguiente ruta
		c.Next()
	}
}
