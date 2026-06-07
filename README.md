# Wallet Segura — Métodos de Pago

Aplicación web fullstack que permite a los usuarios registrar y administrar sus métodos de pago de forma segura. Los identificadores sensibles (números de tarjeta, CLABE, cuentas bancarias) se almacenan **cifrados con AES-128 (Fernet)** en la base de datos.

---

## Arquitectura

```
┌──────────────────────────────────────────────────────┐
│            BROWSER  —  React + Vite  (5173)           │
│   Login · Register · Profile · Payment CRUD           │
└──────────────────────┬───────────────────────────────┘
                       │  HTTP/JSON  ·  JWT Bearer token
                       ▼
┌──────────────────────────────────────────────────────┐
│          DJANGO REST API  (8000)                      │
│  /api/v1/auth/*          /api/v1/payment-methods/*   │
│  ┌──────────────┐   ┌──────────────────────────────┐ │
│  │ users app    │   │ payments app                 │ │
│  │ register     │   │ CRUD · filters · pagination  │ │
│  │ login/logout │   │ soft-delete · deactivate     │ │
│  │ JWT tokens   │   │ duplicate prevention         │ │
│  └──────────────┘   └──────────────────────────────┘ │
│  ┌───────────────────────────────────────────────┐   │
│  │ audit app  —  log de trazabilidad             │   │
│  └───────────────────────────────────────────────┘   │
│  ┌───────────────────────────────────────────────┐   │
│  │ Fernet encryption layer (campo a campo)       │   │
│  └───────────────────────────────────────────────┘   │
└──────────────────────┬───────────────────────────────┘
                       ▼
┌──────────────────────────────────────────────────────┐
│   SQLite (dev)  /  PostgreSQL (prod)                  │
│   users  ·  payment_methods  ·  audit_logs            │
│   outstanding_token  (JWT blacklist)                  │
└──────────────────────────────────────────────────────┘
```

---

## Stack

| Capa        | Tecnología |
|-------------|------------|
| Backend     | Python 3.11 · Django 4.2 · Django REST Framework 3.14 |
| Auth        | djangorestframework-simplejwt 5.3 (JWT + blacklist) |
| Cifrado     | cryptography 41 — Fernet (AES-128-CBC + HMAC-SHA256) |
| Base de datos | SQLite (dev) / PostgreSQL (prod) |
| Frontend    | React 18 · Vite 5 · Tailwind CSS 3 · Axios 1.6 |
| Enrutamiento | React Router v6 |
| Notificaciones | react-hot-toast |

---

## Requisitos

- Python 3.11+
- Node.js 18+
- npm 9+

---

## Levantar el proyecto

### Backend

```bash
cd backend

# 1. Crear y activar entorno virtual
python -m venv .venv
# Windows:
.venv\Scripts\activate
# Linux/macOS:
source .venv/bin/activate

# 2. Instalar dependencias
pip install -r requirements.txt

# 3. Crear archivo .env
cp .env.example .env

# 4. Generar ENCRYPTION_KEY y agregarla a .env
python -c "from cryptography.fernet import Fernet; print(Fernet.generate_key().decode())"
# Copia el resultado y pégalo en .env como ENCRYPTION_KEY=<resultado>

# 5. Aplicar migraciones
python manage.py migrate

# 6. (Opcional) Crear superusuario para el admin
python manage.py createsuperuser

# 7. Iniciar servidor
python manage.py runserver
```

El API queda disponible en `http://localhost:8000`

### Frontend

```bash
cd frontend

# 1. Instalar dependencias
npm install

# 2. Crear archivo .env
cp .env.example .env
# VITE_API_URL=http://localhost:8000/api/v1  (ya configurado por defecto)

# 3. Iniciar servidor de desarrollo
npm run dev
```

La app queda disponible en `http://localhost:5173`

---

## Variables de entorno

### Backend (`backend/.env`)

| Variable | Descripción | Requerido |
|----------|-------------|-----------|
| `SECRET_KEY` | Clave secreta de Django | Sí |
| `DEBUG` | `True` en desarrollo, `False` en producción | Sí |
| `ENCRYPTION_KEY` | Clave Fernet para cifrar identificadores | **Sí** |
| `ALLOWED_HOSTS` | Hosts permitidos (coma separados) | Sí |
| `CORS_ALLOWED_ORIGINS` | Orígenes CORS (URL del frontend) | Sí |
| `JWT_ACCESS_TOKEN_LIFETIME_MINUTES` | Duración del access token (default: 15) | No |
| `JWT_REFRESH_TOKEN_LIFETIME_DAYS` | Duración del refresh token (default: 7) | No |
| `DATABASE_URL` | URL de PostgreSQL para producción | No |
| `DJANGO_SETTINGS_MODULE` | Módulo de settings (default: development) | No |

### Frontend (`frontend/.env`)

| Variable | Descripción |
|----------|-------------|
| `VITE_API_URL` | URL base del API (default: `http://localhost:8000/api/v1`) |

---

## Endpoints del API

### Autenticación

| Método | Endpoint | Descripción | Auth |
|--------|----------|-------------|------|
| `POST` | `/api/v1/auth/register/` | Registro de usuario | No |
| `POST` | `/api/v1/auth/login/` | Inicio de sesión, devuelve tokens | No |
| `POST` | `/api/v1/auth/logout/` | Cierre de sesión (blacklist del refresh token) | Sí |
| `POST` | `/api/v1/auth/token/refresh/` | Renovar access token | No |
| `GET`  | `/api/v1/auth/profile/` | Perfil del usuario autenticado | Sí |
| `PATCH` | `/api/v1/auth/profile/` | Actualizar perfil | Sí |

### Métodos de pago

| Método | Endpoint | Descripción | Auth |
|--------|----------|-------------|------|
| `GET`  | `/api/v1/payment-methods/` | Listar métodos (con paginación y filtros) | Sí |
| `POST` | `/api/v1/payment-methods/` | Registrar nuevo método | Sí |
| `GET`  | `/api/v1/payment-methods/{id}/` | Detalle de un método | Sí |
| `PATCH` | `/api/v1/payment-methods/{id}/` | Actualizar alias/institución/moneda | Sí |
| `DELETE` | `/api/v1/payment-methods/{id}/` | Eliminar (soft delete) | Sí |
| `PATCH` | `/api/v1/payment-methods/{id}/deactivate/` | Desactivar | Sí |

**Filtros disponibles en GET `/payment-methods/`:**
- `?type=CARD|BANK_ACCOUNT|CLABE|OTHER`
- `?status=ACTIVE|INACTIVE`
- `?search=<texto>` — busca en alias e institución
- `?page=<n>` — paginación (10 por página)

---

## Seguridad

| Mecanismo | Detalle |
|-----------|---------|
| **Cifrado de identificadores** | Fernet (AES-128-CBC + HMAC-SHA256). La clave vive en `.env`, nunca en código |
| **Hash para deduplicación** | SHA-256 del identificador. Nunca reversible. Se usa solo para detectar duplicados |
| **Identificador en respuestas** | Solo se exponen los últimos 4 caracteres (`****1234`). El CVV jamás se devuelve |
| **Validación de tarjetas** | Algoritmo de Luhn para números de tarjeta |
| **Validación de CLABE** | Exactamente 18 dígitos numéricos |
| **JWT con blacklist** | Los refresh tokens se invalidan al hacer logout |
| **Rate limiting** | 20 req/min para anónimos, 200 req/min para usuarios autenticados |
| **Soft delete** | Los registros nunca se borran físicamente. Se marcan como `is_deleted=True` |
| **Aislamiento de datos** | Cada usuario solo puede ver y operar sobre sus propios métodos |
| **CORS** | Configurado para aceptar solo el origen del frontend |

---

## Trazabilidad

Todas las operaciones relevantes quedan registradas en la tabla `audit_logs`:

| Acción | Cuándo |
|--------|--------|
| `REGISTER` | Registro de nuevo usuario |
| `LOGIN` | Inicio de sesión exitoso |
| `LOGOUT` | Cierre de sesión |
| `CREATE` | Alta de método de pago |
| `READ` | Consulta de lista o detalle |
| `UPDATE` | Modificación de método de pago |
| `DELETE` | Eliminación (soft delete) |
| `DEACTIVATE` | Desactivación |

Cada log incluye: usuario, acción, tipo de recurso, ID del recurso, IP, user-agent y timestamp.

---

## Ejecutar pruebas

```bash
cd backend
python manage.py test users payments --verbosity=2
```

Las pruebas cubren:
- Registro e inicio de sesión
- Validación de campos (contraseñas, formatos)
- CRUD completo de métodos de pago
- Validación de Luhn para tarjetas
- Validación de CLABE
- Prevención de duplicados
- Aislamiento entre usuarios
- Soft delete y verificación de que el registro persiste
- Desactivación
- Filtros por tipo
- Autenticación requerida

---

## Estructura del proyecto

```
payment-wallet/
├── backend/
│   ├── config/
│   │   ├── settings/
│   │   │   ├── base.py          # Configuración común
│   │   │   ├── development.py   # SQLite + auto-key
│   │   │   └── production.py    # PostgreSQL + validaciones
│   │   ├── urls.py
│   │   └── wsgi.py
│   ├── users/                   # Modelo User, auth endpoints
│   ├── payments/                # Modelos, cifrado, CRUD
│   │   └── encryption.py        # Fernet + Luhn + hash
│   ├── audit/                   # AuditLog model + utils
│   ├── requirements.txt
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── api/                 # Axios client + interceptors
    │   ├── contexts/            # AuthContext
    │   ├── components/          # Navbar, PaymentCard, ProtectedRoute
    │   └── pages/               # Login, Register, Profile, PaymentList, etc.
    ├── package.json
    └── .env.example
```
