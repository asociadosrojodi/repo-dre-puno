package book

import (
	"database/sql"
	"fmt"
	"net/http"

	"main.go/pkg/common"
)

type BookPageText struct {
	ID     int    `json:"id"`
	FileId int    `json:"fileId"`
	Page   int    `json:"pageIndex"`
	Text   string `json:"formattedContent"`
}

func GetBookText(db *sql.DB, fileId int) (*[]BookPageText, *common.ApiFailure) {
	var err error
	var rows *sql.Rows

	// Execute the query in the selected db
	query := fmt.Sprintf("SELECT id, fileId, page, formattedContent FROM book_content WHERE fileId = %d", fileId)
	fmt.Println(query)
	rows, err = db.Query(query)
	if err != nil {
		return nil, &common.ApiFailure{
			HttpCode:    http.StatusInternalServerError,
			Message:     "Error al ejecutar la consulta del texto del libro",
			OriginalErr: err,
		}
	}
	defer rows.Close()

	// Create a slice to hold the results
	var bookTexts []BookPageText

	// Loop through the rows
	for rows.Next() {
		// Create a new BookPageText instance to hold the data of the current row
		var bookText BookPageText
		// Scan the column values into the struct fields
		err := rows.Scan(&bookText.ID, &bookText.FileId, &bookText.Page, &bookText.Text)
		if err != nil {
			return nil, &common.ApiFailure{
				HttpCode:    http.StatusNotFound,
				Message:     fmt.Sprintf("Error al escanear la fila del archivo con ID %d al obtener el texto de la página", fileId),
				OriginalErr: err,
			}
		}
		// Append the BookPageText instance to the slice
		bookTexts = append(bookTexts, bookText)
	}

	// // Check if any results were found
	// if len(bookTexts) == 0 {
	// 	return nil, &common.ApiFailure{
	// 		HttpCode: http.StatusNotFound,
	// 		Message:  "No se encontró el texto del libro",
	// 	}
	// }

	return &bookTexts, nil
}
