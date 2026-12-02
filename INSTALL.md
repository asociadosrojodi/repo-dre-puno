# 📦 Instalación en un VPS — REPOSITORIO DRE - PUNO (Biblioteca Latina)

Guía paso a paso para levantar **todo el proyecto desde cero en cualquier VPS** (probado
conceptualmente en Ubuntu 22.04/24.04 LTS; las mismas instrucciones sirven en Debian).

---

## 1. Arquitectura y puertos

| # | Servicio | Tecnología | Puerto (dev) | Puerto (prod ejemplo) | Salida |
|---|----------|-----------|-------------|----------------------|--------|
| 1 | `frontend-institucion` | Vue 3 + Vite | 4001 | — | `dist/` servido por Nginx |
| 2 | `frontend-lector` | Vue 3 + Vite | 4002 | — | `dist/` servido por Nginx |
| 3 | `backend-institucion` | NestJS | 9001 | 3001 | API REST `/api` |
| 4 | `backend-lector` | NestJS | 9002 | 3002 | API REST `/api` |
| 5 | `backend-go` | Go + Gin | 9003 | 3005 | Descarga de libros (PDF) |
| 6 | MariaDB / MySQL | MySQL 8 / MariaDB | 3306 | 3306 | solo `localhost` |

> Los dos backends Node y el backend Go se conectan a la **misma base de datos** (`latina`).
> En producción, lo habitual es exponer solo **80/443** (Nginx) y dejar los APIs escuchando
> en `127.0.0.1`.

---

## 2. Requisitos del servidor

- **SO:** Ubuntu 22.04 / 24.04 LTS (o Debian 12)
- **Recursos mínimos:** 2 vCPU · 4 GB RAM · 25 GB de disco (más espacio para los libros PDF)
- **Software:** Git, Node.js 22.x, npm 10+, Go 1.20+, MySQL 8.0 o MariaDB 10.6+, Nginx, PM2

```bash
sudo apt update && sudo apt upgrade -y
sudo apt install -y git curl build-essential nginx mysql-server unzip
```

### 2.1 Node.js 22 + PM2

```bash
# NVM
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.1/install.sh | bash
source ~/.bashrc
nvm install 22
nvm use 22

sudo npm install -g pm2
```

### 2.2 Go 1.20+

```bash
curl -OL https://go.dev/dl/go1.22.5.linux-amd64.tar.gz
sudo rm -rf /usr/local/go && sudo tar -C /usr/local -xzf go1.22.5.linux-amd64.tar.gz
echo 'export PATH=$PATH:/usr/local/go/bin' >> ~/.bashrc && source ~/.bashrc
go version
```

---

## 3. Clonar el repo

```bash
sudo mkdir -p /var/www/biblioteca && sudo chown $USER:$USER /var/www/biblioteca
cd /var/www/biblioteca
git clone https://github.com/asociadosrojodi/repo-dre-puno.git .
# o: git clone git@github.com:asociadosrojodi/repo-dre-puno.git .
```

Estructura resultante:

```
/var/www/biblioteca/
├── backend-institucion/     # API institución  (NestJS)
├── backend-lector/          # API lector       (NestJS)
├── backend-go/              # API storage/descargas (Gin)
├── frontend-institucion/    # Panel administrativo (Vue)
├── frontend-lector/         # Portal del lector    (Vue)
├── biblioteca_latina.sql    # Dump de la base de datos
└── INSTALL.md               # este archivo
```

---

## 4. Base de datos

```bash
sudo mysql
```

```sql
CREATE DATABASE latina CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'latina'@'localhost' IDENTIFIED BY 'CAMBIA_ESTA_PASSWORD';
GRANT ALL PRIVILEGES ON latina.* TO 'latina'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

Importar el dump (incluye esquema, datos de ejemplo, roles y menús):

```bash
mysql -u latina -p latina < /var/www/biblioteca/biblioteca_latina.sql
```

Verificación:

```bash
mysql -u latina -p -e "SHOW TABLES FROM latina;" | wc -l   # debe ser ~35 (33 tablas + encabezado)
```

> ⚠️ El dump trae un usuario administrador con hash bcrypt. Si no conoces su contraseña,
> crea uno nuevo (ver §11) en lugar de fuerzar el login (hay bloqueo tras 3 intentos fallidos).

---

## 5. Variables de entorno (`.env`)

Los archivos `.env` **no están en el repo** (contienen credenciales). Copia las plantillas:

```bash
# Backends NestJS
cp backend-institucion/environments/.env.example  backend-institucion/environments/.env.dev
cp backend-lector/environments/.env.example       backend-lector/environments/.env.dev

# Backend Go
cp backend-go/.env.example  backend-go/.env

# Frontends
cp frontend-institucion/environments/.env.example  frontend-institucion/environments/.env
cp frontend-lector/environments/.env.example       frontend-lector/environments/.env
```

### 5.1 Cómo el backend elige su archivo `.env`

`src/common/utils/env.ts` resuelve: **`environments/.env.${NODE_ENV}`**, y si no existe cae a
**`environments/.env.dev`**.

| Entorno | Variable | Archivo usado |
|---------|----------|---------------|
| Desarrollo | *(sin `NODE_ENV`)* | `environments/.env.dev` |
| Producción | `NODE_ENV=prod` | `environments/.env.prod` |

Por tanto, en VPS crea también `environments/.env.prod` (copia de `.env.dev`) o exporta
`NODE_ENV=prod` y renombra el archivo según la tabla.

### 5.2 Backend (`.env.dev` / `.env.prod`) — claves principales

```env
APP_TITLE="Biblioteca Application"
APP_DESCRIPTION="Biblioteca API Application"
APP_VERSION="v1"
APP_API_PREFIX=api
APP_PORT=3001                 # institución: 3001 | lector: 3002
APP_PRODUCTION=true

SERVER_INSTITUTION="https://api.tudominio.com"      # a sí mismo (institución)
APP_DOMAIN_INSTITUTION="https://institucion.tudominio.com/"
APP_DOMAIN_LECTOR="https://lector.tudominio.com/"

DATABASE_INSTITUTION="latina"
DATABASE_DIALECT="mysql"
DATABASE_HOST=localhost
DATABASE_PORT=3306
DATABASE_USERNAME="latina"
DATABASE_PASSWORD="CAMBIA_ESTA_PASSWORD"

MAIL_HOST="..."  MAIL_PORT=587  MAIL_USER="..."  MAIL_PASS="..."
MAIL_FROM="no-reply@tudominio.com"  MAIL_SECURE=false

ENABLE_NOTIFICACION=false
ENABLE_RECAPTCHA=false        # true solo si configuras RECAPTCHA_KEY/PROJECT_ID/API_KEY
ENABLE_SECURE_PASSWORD=true
```

### 5.3 Backend Go (`backend-go/.env`)

```env
INSTITUTION_DIR="/var/www/biblioteca/backend-institucion/storage"  # carpeta de PDFs
PORT="3005"
MYSQL_HOST="127.0.0.1"
MYSQL_PORT="3306"
MYSQL_DATABASE="latina"
MYSQL_USER="latina"
MYSQL_PASSWORD="CAMBIA_ESTA_PASSWORD"
```

### 5.4 Frontends (`environments/.env*`)

```env
# frontend-institucion/environments/.env  (base / desarrollo)
VITE_SERVER_URL="http://127.0.0.1:9001/api"

# frontend-institucion/environments/.env.production  (build de producción)
VITE_SERVER_URL="https://institucion-api.tudominio.com/api"
```

```env
# frontend-lector/environments/.env.production
VITE_SERVER_URL="https://lector-api.tudominio.com/api"
VITE_INSTITUTION_SERVER_URL="https://institucion-api.tudominio.com/api"
VITE_GOLANG_API_URL="https://storage-api.tudominio.com"
```

> 🔴 **Importante:** estas URLs se **incrustan en el JavaScript compilado** en `npm run build`.
> Si cambias los dominios, **recompila los frontends**. Modos disponibles:
> `npm run build` (`production`), `npm run qa` (`staging`), `npm run peru` (`peru`).

---

## 6. Compilar y arrancar los backends NestJS

Se repite para `backend-institucion` y `backend-lector`:

```bash
cd /var/www/biblioteca/backend-institucion
npm install
npm run build          # genera dist/
mkdir -p storage        # carpeta para libros/archivos subidos
```

**Nota sobre `canvas`:** el `package.json` incluye un `overrides` de `canvas@^3` para que
instale binarios precompilados (evita compilar con `node-gyp`/Visual Studio). No lo quites.

Arranque en producción con PM2:

```bash
NODE_ENV=prod pm2 start dist/main.js --name api-institucion
NODE_ENV=prod pm2 start dist/main.js --name api-lector      # en backend-lector/
pm2 save
pm2 startup    # y ejecuta el comando que imprime (habilita inicio con el servidor)
```

O con `systemd` (alternativa):

```ini
# /etc/systemd/system/latin-api-institucion.service
[Unit]
Description=Biblioteca Latina API institucion
After=network.target mysql.service

[Service]
User=www-data
WorkingDirectory=/var/www/biblioteca/backend-institucion
Environment=NODE_ENV=prod
ExecStart=/usr/bin/node dist/main.js
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now latin-api-institucion
```

---

## 7. Compilar y arrancar el backend Go

```bash
cd /var/www/biblioteca/backend-go
cp .env.example .env       # y editar credenciales/PUERTO
go mod tidy
go build -o ./tmp/main ./cmd
```

Unidad `systemd` (basada en la que usa el proyecto en producción):

```ini
# /etc/systemd/system/latin_library_storage.service
[Unit]
Description=Biblioteca Latina backend de descargas (Go)
After=network.target mysql.service

[Service]
Type=simple
User=www-data
WorkingDirectory=/var/www/biblioteca/backend-go
ExecStart=/var/www/biblioteca/backend-go/tmp/main
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now latin_library_storage
journalctl -u latin_library_storage -f     # ver logs en vivo
```

---

## 8. Compilar los frontends y servirlos con Nginx

```bash
cd /var/www/biblioteca/frontend-institucion
npm install
npm run build            # genera dist/   (usa vue-tsc + vite build)

cd /var/www/biblioteca/frontend-lector
npm install
npm run build
```

> ⚠️ **No borres `node_modules` entre builds a ciegas**: si una instalación queda incompleta
> (disco lleno, interrupción), faltan assets como las fuentes de `bootstrap-icons` y los
> iconos se ven como cuadritos. Si pasa, elimina la carpeta del paquete y reinstala.

Ubicación sugerida:

```bash
sudo cp -r frontend-institucion/dist /var/www/html/institucion
sudo cp -r frontend-lector/dist       /var/www/html/lector
sudo chown -R www-data:www-data /var/www/html
```

### 8.1 Nginx — sitio administrativo (443)

```nginx
# /etc/nginx/sites-available/institucion
server {
    listen 80;
    server_name institucion.tudominio.com;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl http2;
    server_name institucion.tudominio.com;

    ssl_certificate     /etc/letsencrypt/live/institucion.tudominio.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/institucion.tudominio.com/privkey.pem;

    root /var/www/html/institucion;
    index index.html;

    client_max_body_size 200M;          # subida de libros / imágenes

    # API institución -> NestJS (9001 o 3001)
    location /api/ {
        proxy_pass http://127.0.0.1:3001/api/;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 300s;
        proxy_send_timeout 300s;
    }

    # Archivos estáticos del backend (favicon, logos, storage)
    location /public/ {
        proxy_pass http://127.0.0.1:3001/public/;
        proxy_set_header Host $host;
    }

    # SPA
    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

### 8.2 Nginx — sitio lector (443)

Misma plantilla, cambiando:

- `server_name lector.tudominio.com;`
- `root /var/www/html/lector;`
- `proxy_pass http://127.0.0.1:3002/api/;` (y `/public/` → `:3002`)
- bloque adicional para la API Go si el frontend la llama por ruta:

```nginx
    location /storage/ {
        proxy_pass http://127.0.0.1:3005/;
        proxy_set_header Host $host;
    }
```

> Si prefieres **un solo dominio**, en vez de `proxy_pass` puedes apuntar `root` a cada
> `dist/` usando rutas (`/admin`, `/lector`) y ajustar `VITE_SERVER_URL` en consecuencia.

### 8.3 Habilitar y SSL

```bash
sudo ln -s /etc/nginx/sites-available/institucion /etc/nginx/sites-enabled/
sudo ln -s /etc/nginx/sites-available/lector      /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx

# Certificados (requiere los DNS apuntando al VPS)
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d institucion.tudominio.com -d lector.tudominio.com
```

---

## 9. Cortafuegos y seguridad

```bash
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw enable

# Los APIs NO deben quedar expuestos al público si Nginx ya los proxya:
sudo ufw deny 3001/tcp
sudo ufw deny 3002/tcp
sudo ufw deny 3005/tcp
sudo ufw deny 3306/tcp     # MySQL solo localhost
```

Checklist de seguridad:

- [ ] Contraseñas fuertes en todos los `.env` (BD, SMTP)
- [ ] Usuario MySQL con privilegios **solo** sobre `latina`
- [ ] `.env` con permisos `chmod 600` y dueño del usuario del servicio
- [ ] `npm audit` / actualizaciones de seguridad periódicas
- [ ] SSL activo en todos los dominios (certbot auto-renueva)
- [ ] Backups automátizados (ver §12)

---

## 10. Verificación posterior

```bash
# 1. APIs arriba
curl -s http://127.0.0.1:3001/api/public/getConfig | head -c 300
curl -s http://127.0.0.1:3002/api/public/getConfig | head -c 300
curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1:3005/protected   # 401 = OK

# 2. Nginx / HTTPS
curl -I https://institucion.tudominio.com
curl -I https://lector.tudominio.com

# 3. Procesos
pm2 list
systemctl status latin_library_storage
sudo systemctl status nginx mysql
```

Prueba funcional:

1. Abre `https://institucion.tudominio.com` → debe verse el login con el nombre
   **REPOSITORIO DRE - PUNO** y los **iconos correctamente renderizados** (no cuadritos).
2. Inicia sesión y verifica que el Sidebar/Header muestren el nombre de la aplicación.
3. Sube un libro pequeño y confirma que se puede abrir desde el lector (usa la API Go).

```bash
# Logs útiles cuando algo falla
pm2 logs --lines 100
journalctl -u latin_library_storage -n 100
sudo tail -f /var/log/nginx/error.log
```

---

## 11. Crear un usuario administrador (opcional)

Si necesitas una cuenta nueva con todos los roles, en lugar de adivinar contraseñas:

```bash
cd /var/www/biblioteca/backend-institucion
node -e "require('bcrypt').hash('TuPasswordSegura1!',10,(e,h)=>console.log(h))"
```

```sql
INSERT INTO user (isActive,isEmailVerified,email,name,password,wrongAttemps,createdAt,updatedAt)
VALUES (1,1,'admin@tudominio.com','Administrador','<HASH>',0,NOW(),NOW());
SET @uid = LAST_INSERT_ID();
INSERT INTO user_profile (userId, createdAt) VALUES (@uid, NOW());
INSERT INTO role_user (roleId, userId) VALUES (1,@uid),(2,@uid),(3,@uid);   -- Super Admin, Admin, Usuario
```

- **Obligatorio:** la fila en `user_profile`; sin ella el login devuelve 404.
- Si un usuario queda bloqueado (3 contraseñas incorrectas):

```sql
UPDATE user SET wrongAttemps=0, blockedAt=NULL WHERE email='admin@tudominio.com';
```

---

## 12. Respaldos

```bash
# Base de datos (cron diario)
mysqldump -u latina -p --single-transaction latina | gzip > /backup/latina_$(date +%F).sql.gz

# Archivos subidos (PDFs e imágenes)
tar czf /backup/storage_$(date +%F).tar.gz /var/www/biblioteca/backend-institucion/storage
```

Ejemplo de cron (`sudo crontab -e`):

```cron
0 3 * * * mysqldump -u latina -p'SEGRETO' --single-transaction latina | gzip > /backup/latina_$(date +\%F).sql.gz
0 4 * * * tar czf /backup/storage_$(date +\%F).tar.gz /var/www/biblioteca/backend-institucion/storage
```

---

## 13. Problemas conocidos

| Síntoma | Causa probable | Solución |
|---------|----------------|----------|
| `Cannot find module 'canvas'` o fallo en `node-gyp` al instalar | Compilación nativa sin toolchain | El repo ya incluye `"overrides": {"canvas": "^3..."}` con binarios precompilados; reinstala con `npm install` |
| Iconos como cuadritos vacíos en la UI | Falta `node_modules/bootstrap-icons/font/fonts/*.woff2` | `rm -rf node_modules/bootstrap-icons && npm install` en el frontend afectado |
| `403 ¡Contraseña incorrecta!, le quedan N` | Intentos fallidos acumulados | §11 → `UPDATE user SET wrongAttemps=0, blockedAt=NULL ...` (bloqueo a los 3) |
| `404` en el login de un usuario nuevo | Falta el `user_profile` | Insertar la fila en `user_profile` |
| El frontend no conecta con el API | `VITE_SERVER_URL` desactualizada | Editar `environments/.env.production` y **re-ejecutar `npm run build`** |
| Cambios en `.env` sin efecto | Mal archivo por `NODE_ENV` | Recuerda: `NODE_ENV=prod` usa `.env.prod`; sin `NODE_ENV` usa `.env.dev` |
| `EMFILE` / archivos abiertos | Límites del sistema | `sudo nano /etc/security/limits.conf` → `* soft nofile 65535` y reinicia |
| 502 Bad Gateway en Nginx | El API está caído | `pm2 list` / `systemctl status ...` y revisar logs |

---

## 14. Orden rápido de instalación (resumen)

```bash
# 0. Dependencias (§2)
sudo apt install -y git curl build-essential nginx mysql-server
nvm install 22 && sudo npm i -g pm2 && curl -OL https://go.dev/dl/go1.22.5.linux-amd64.tar.gz

# 1. Repo (§3)
git clone https://github.com/asociadosrojodi/repo-dre-puno.git /var/www/biblioteca

# 2. BD (§4)
mysql -e "CREATE DATABASE latina CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
mysql latina < /var/www/biblioteca/biblioteca_latina.sql

# 3. .env (§5) — copiar plantillas y editar credenciales

# 4. Backends (§6, §7)
cd backend-institucion && npm install && npm run build && mkdir -p storage
cd ../backend-lector    && npm install && npm run build
cd ../backend-go        && go mod tidy && go build -o ./tmp/main ./cmd

# 5. Frontends (§8)
cd ../frontend-institucion && npm install && npm run build
cd ../frontend-lector      && npm install && npm run build

# 6. Nginx + SSL (§8.1-8.3), Firewall (§9)

# 7. Verificar (§10)
```

---

**Repositorio:** https://github.com/asociadosrojodi/repo-dre-puno
