package common

import (
	"fmt"
	"os"
	"path/filepath"
	"strings"
)

func GetAbsolutePathBook(dirName string, uuid string) (string, error) {
	var filePath string
	uuidExtension := fmt.Sprintf("%s.pdf", uuid)

	err := filepath.Walk(dirName, func(ruta string, info os.FileInfo, err error) error {
		if err != nil {
			return err
		}
		if !info.IsDir() && strings.HasSuffix(info.Name(), uuidExtension) {
			filePath = ruta
			return filepath.SkipDir
		}
		return nil
	})

	if err != nil {
		return "", err
	}
	if filePath == "" {
		return "", fmt.Errorf("archivo %s no encontrado en %s", uuidExtension, dirName)
	}
	return filePath, nil
}
