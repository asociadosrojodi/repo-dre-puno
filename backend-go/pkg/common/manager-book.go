package common

import (
	"bufio"
	"bytes"
	"encoding/base64"
	"errors"

	"github.com/pdfcpu/pdfcpu/pkg/api"
	"github.com/pdfcpu/pdfcpu/pkg/pdfcpu"
	"github.com/pdfcpu/pdfcpu/pkg/pdfcpu/model"
)

type Range struct {
	From int `json:"from"`
	To   int `json:"to"`
}

func GetPageRangeWithFourNext(ctx *model.Context, from, to int) ([]string, error) {

	base64List := make([]string, 0)

	ranges := []Range{
		{From: from, To: to},
		{From: from + 2, To: to + 2},
		{From: from + 4, To: to + 4},
		{From: from + 6, To: to + 6},
	}

	for _, item := range ranges {
		base64Data, err := GetPageRange(ctx, item.From, item.To)
		if err != nil {
			continue
		}
		base64List = append(base64List, base64Data)
	}
	return base64List, nil
}

func GetPageRange(ctx *model.Context, from, to int) (string, error) {
	selectedPages := api.PagesForPageRange(from, to)

	usePgCache := true

	ctxNew, err := pdfcpu.ExtractPages(ctx, selectedPages, usePgCache)
	if err != nil {
		return "", errors.New("Error al extraer las páginas" + err.Error())
	}

	var buf bytes.Buffer

	writer := bufio.NewWriter(&buf)

	if err := api.Write(ctxNew, writer, model.NewDefaultConfiguration()); err != nil {
		return "", errors.New("Error al escribir el PDF en el buffer" + err.Error())
	}

	if err := writer.Flush(); err != nil {
		return "", errors.New("Error al vaciar el buffer" + err.Error())
	}

	base64Data := base64.StdEncoding.EncodeToString(buf.Bytes())

	return base64Data, nil
}
