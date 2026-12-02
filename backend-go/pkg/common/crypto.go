package common

import (
	"crypto/aes"
	"crypto/cipher"
	"crypto/rand"
	"crypto/sha256"
	"encoding/base64"

	"golang.org/x/crypto/pbkdf2"
)

func EncryptBase64(binary []byte, password string) (string, error) {
	// base64data := base64.StdEncoding.EncodeToString(binary)

	encryptedData, err := AesEncrypt(binary, password)
	if err != nil {
		return "", err
	}

	encryptedBase64 := base64.StdEncoding.EncodeToString(encryptedData)

	return encryptedBase64, nil
}

func AesEncrypt(data []byte, password string) ([]byte, error) {

	salt := make([]byte, 16)
	if _, err := rand.Read(salt); err != nil {
		return nil, err
	}

	iv := make([]byte, 16)
	if _, err := rand.Read(iv); err != nil {
		return nil, err
	}

	// Derive key from password and salt
	key := pbkdf2.Key([]byte(password), salt, 10000, 32, sha256.New)

	// Create AES cipher
	block, err := aes.NewCipher(key)
	if err != nil {
		return nil, err
	}

	// Encrypt data
	cipherText := make([]byte, len(data))
	mode := cipher.NewCFBEncrypter(block, iv)
	mode.XORKeyStream(cipherText, data)

	// Concatenate salt, iv, and encrypted data
	result := append(salt, iv...)
	result = append(result, cipherText...)

	// Encode to base64 for easier handling
	return result, nil

	// salt := make([]byte, 16)
	// if _, err := io.ReadFull(rand.Reader, salt); err != nil {
	// 	return nil, err
	// }

	// iv := make([]byte, aes.BlockSize)
	// if _, err := io.ReadFull(rand.Reader, iv); err != nil {
	// 	return nil, err
	// }

	// key := pbkdf2.Key([]byte(password), salt, 10000, 32, sha256.New)

	// block, err := aes.NewCipher(key)
	// if err != nil {
	// 	return nil, err
	// }

	// ciphertext := make([]byte, len(data))
	// stream := cipher.NewCFBEncrypter(block, iv)
	// stream.XORKeyStream(ciphertext, data)

	// result := append(salt, iv...)
	// result = append(result, ciphertext...)

	// return result, nil
}
