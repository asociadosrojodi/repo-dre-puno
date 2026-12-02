package book

import (
	"database/sql"
	"fmt"
	"net/http"
	"main.go/pkg/common"
)

type BookFile struct {
	ID           int
	EditionId    int
	RelativePath string
}

func GetBookFilePath(db *sql.DB, editionId string) (*BookFile, *common.ApiFailure) {
	var err error
	var rows *sql.Rows

	query := fmt.Sprintf("SELECT id, editionId, file FROM file WHERE editionId = %s", editionId)
	rows, err = db.Query(query)
	if err != nil {
		return nil, &common.ApiFailure{
			HttpCode:    http.StatusInternalServerError,
			Message:     "Error al ejecutar la consulta del archivo",
			OriginalErr: err,
		}
	}
	defer rows.Close()

	var bookFile *BookFile
	if rows.Next() {
		bookFile = &BookFile{}
		err := rows.Scan(&bookFile.ID, &bookFile.EditionId, &bookFile.RelativePath)
		if err != nil {
			return nil, &common.ApiFailure{
				HttpCode:    http.StatusNotFound,
				Message:     "Error al escanear la fila del archivo al obtener el nombre del archivo",
				OriginalErr: err,
			}
		}
	} else {
		return nil, &common.ApiFailure{
			HttpCode: http.StatusNotFound,
			Message:  "No se encontró el archivo",
		}
	}

	return bookFile, nil
}
