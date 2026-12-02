## Windows

1. Descargar e instalar Golang

   - https://go.dev/dl/go1.20.5.windows-386.msi

2. Instalar dependecias

   go mod tidy
   go mod download

3. Configurar .env

   INSTITUTION_DIR="C:\laragon\www\rojodi\biblioteca-latina-instancia-unica\backend-institucion\storage"

   PORT="9003"

   MYSQL_HOST="127.0.0.1"
   MYSQL_PORT="3306"
   MYSQL_DATABASE="latina_admin"
   MYSQL_USER="root"
   MYSQL_PASSWORD=""

4. Ejecutar

   go run .\cmd\main.go
