package database

import (
	"database/sql"
	"fmt"
	"net/http"
	"os"
	_ "github.com/go-sql-driver/mysql"
	"main.go/pkg/common"
)

func GetAdminDB() (*sql.DB, *common.ApiFailure) {
	adminConnectionString := fmt.Sprintf(
		"%s:%s@tcp(%s:%s)/%s",
		os.Getenv("MYSQL_USER"),
		os.Getenv("MYSQL_PASSWORD"),
		os.Getenv("MYSQL_HOST"),
		os.Getenv("MYSQL_PORT"),
		os.Getenv("MYSQL_DATABASE"),
	)
	db, err := sql.Open("mysql", adminConnectionString)
	if err != nil {
		fmt.Println(err)
		return nil, &common.ApiFailure{
			HttpCode:    http.StatusInternalServerError,
			Message:     "Error al abrir la conexión a la base de datos de administración",
			OriginalErr: err,
		}
	}
	return db, nil
}