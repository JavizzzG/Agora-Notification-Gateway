# Agora Notification Gateway

Gateway de notificaciones por email para la arquitectura de microservicios de Agora.
Permite que cualquier microservicio del ecosistema envíe emails tipificados a usuarios,
sin necesidad de conocer los detalles de implementación del proveedor de correo.

---

## ¿Qué hace este servicio?

| Problema | Solución |
|---|---|
| Cada microservicio necesitaría su propia lógica de email | Un solo servicio centralizado maneja todos los emails |
| Cambiar de proveedor (Resend → SendGrid) requeriría tocar múltiples servicios | Solo se modifica `services/mailer.ts` |
| Los templates HTML quedan dispersos | Todos los templates viven aquí, versionados |
| Sin autenticación, cualquiera podría enviar emails | El header `X-Internal-Key` protege todas las rutas |

---

## Stack técnico

| Capa | Tecnología | Por qué |
|---|---|---|
| Runtime | [Bun](https://bun.sh) | Más rápido que Node, ejecuta TypeScript sin compilar |
| Framework HTTP | [Hono](https://hono.dev) | Ligero, tipado, compatible con Bun nativamente |
| Templates de email | [React Email](https://react.email) | Componentes React que renderizan a HTML compatible con clientes de correo |
| Proveedor de email | [Resend](https://resend.com) | API simple, excelente deliverability, plan gratuito generoso |
| Validación | [Zod](https://zod.dev) | Validación con tipos TypeScript integrados |
| Contenedores | Docker + Docker Compose | Portabilidad y orquestación |

---

## Estructura del proyecto

```
notification-service/
├── src/
│   ├── index.ts                     # Punto de entrada: crea la app, monta rutas
│   ├── config/
│   │   └── index.ts                 # Lee y valida variables de entorno
│   ├── middleware/
│   │   └── auth.ts                  # Verifica X-Internal-Key en cada request
│   ├── routes/
│   │   └── notifications.ts         # Define todos los endpoints HTTP
│   ├── services/
│   │   └── mailer.ts                # Abstracción sobre Resend
│   ├── emails/
│   │   ├── components/
│   │   │   └── EmailLayout.tsx      # Header + card + footer compartido
│   │   └── templates/
│   │       ├── PasswordRecoveryEmail.tsx
│   │       ├── EmailVerificationEmail.tsx
│   │       ├── WelcomeEmail.tsx
│   │       ├── AccountDeactivatedEmail.tsx
│   │       └── LoginAlertEmail.tsx
│   ├── types/
│   │   └── index.ts                 # Interfaces TypeScript de los payloads
│   └── utils/
│       └── schemas.ts               # Schemas Zod para validar requests
├── .env.example                     # Template de variables de entorno (commitear)
├── .env                             # Variables reales (NO commitear)
├── .gitignore
├── .dockerignore
├── Dockerfile                       # Build multi-stage
├── docker-compose.yml               # Orquestación con red agora-network
├── package.json
└── tsconfig.json
```

---

## Configuración inicial

### 1. Crear la red Docker compartida

Esta red permite que los microservicios se comuniquen entre sí por nombre de servicio:

```bash
docker network create agora-network
```

> Solo necesitas hacer esto una vez. Si la red ya existe, el comando falla sin problema.

### 2. Configurar variables de entorno

```bash
cp .env.example .env
```

Edita `.env` con tus valores reales. Los campos críticos son:

```env
RESEND_API_KEY=re_xxxx          # Obtenida en resend.com → API Keys
INTERNAL_API_KEY=secreto_largo  # Genera con: openssl rand -hex 32
```

### 3. Obtener tu API Key de Resend

1. Regístrate en [resend.com](https://resend.com)
2. Ve a **API Keys** → **Create API Key**
3. Copia la key y pégala en `.env` como `RESEND_API_KEY`
4. Ve a **Domains** y verifica tu dominio (o usa `onboarding@resend.dev` para pruebas)

### 4. Levantar el servicio

```bash
docker compose up --build -d
```

Verifica que está corriendo:
```bash
curl http://localhost:3002/health
# {"status":"ok","service":"agora-notification-gateway",...}
```

---

## Uso desde otros microservicios

### Autenticación

Todos los endpoints requieren el header `X-Internal-Key` con el valor de `INTERNAL_API_KEY` en tu `.env`.

```
X-Internal-Key: tu_clave_interna_aqui
```

### Endpoint genérico (recomendado)

**`POST /notifications/send`**

El campo `type` determina qué template se usa y qué campos son obligatorios.

```bash
# Ejemplo: enviar email de bienvenida
curl -X POST http://localhost:3002/notifications/send \
  -H "Content-Type: application/json" \
  -H "X-Internal-Key: tu_clave_interna" \
  -d '{
    "type": "welcome",
    "to": "usuario@email.com",
    "username": "Juan"
  }'
```

**Respuesta exitosa:**
```json
{
  "success": true,
  "message": "Notificación 'welcome' enviada a usuario@email.com."
}
```

---

## Tipos de notificación disponibles

### `password-recovery` — Recuperación de contraseña

```json
{
  "type": "password-recovery",
  "to": "usuario@email.com",
  "username": "Juan",
  "recovery_token": "token_generado_por_auth_service"
}
```

El gateway construye la URL: `RESET_BASE_URL?token=<recovery_token>`

---

### `email-verification` — Verificación de email

```json
{
  "type": "email-verification",
  "to": "usuario@email.com",
  "username": "Juan",
  "verification_token": "token_de_verificacion",
  "expires_in_minutes": 60
}
```

> `expires_in_minutes` es opcional, por defecto es `60`.

---

### `welcome` — Bienvenida

```json
{
  "type": "welcome",
  "to": "usuario@email.com",
  "username": "Juan"
}
```

---

### `account-deactivated` — Cuenta desactivada

```json
{
  "type": "account-deactivated",
  "to": "usuario@email.com",
  "username": "Juan",
  "reason": "Violación de términos de servicio"
}
```

> `reason` es opcional.

---

### `login-alert` — Alerta de inicio de sesión

```json
{
  "type": "login-alert",
  "to": "usuario@email.com",
  "username": "Juan",
  "ip": "192.168.1.100",
  "device": "Chrome 120 / Windows 11",
  "timestamp": "2025-01-15T14:30:00Z"
}
```

> `timestamp` debe ser formato ISO 8601.

---

## Endpoints específicos

Alternativa al endpoint genérico si prefieres rutas más explícitas:

| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/health` | Estado del servicio (sin auth) |
| POST | `/notifications/send` | Endpoint genérico (con `type`) |
| POST | `/notifications/password-recovery` | Solo recuperación de contraseña |
| POST | `/notifications/email-verification` | Solo verificación de email |
| POST | `/notifications/welcome` | Solo bienvenida |
| POST | `/notifications/account-deactivated` | Solo cuenta desactivada |
| POST | `/notifications/login-alert` | Solo alerta de login |

Los endpoints específicos reciben el mismo body pero **sin el campo `type`**.

---

## Ejemplo: integración desde un microservicio Node.js / TypeScript

```typescript
// En tu auth-service u otro microservicio:

const NOTIFICATION_URL = process.env.NOTIFICATION_SERVICE_URL; 
// En Docker: "http://notification-gateway:3002"
// En local:  "http://localhost:3002"

const NOTIFICATION_KEY = process.env.NOTIFICATION_API_KEY;
// Debe ser el mismo valor que INTERNAL_API_KEY en el .env del gateway

async function sendWelcomeEmail(to: string, username: string) {
  const response = await fetch(`${NOTIFICATION_URL}/notifications/send`, {
    method: "POST",
    headers: {
      "Content-Type":  "application/json",
      "X-Internal-Key": NOTIFICATION_KEY,
    },
    body: JSON.stringify({
      type:     "welcome",
      to,
      username,
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(`Notificación fallida: ${error.error}`);
  }

  return response.json();
}
```

> En Docker, los servicios se comunican por el **nombre del servicio** definido en `docker-compose.yml`.
> El servicio de notificaciones se llama `notification-gateway`, así que la URL interna es
> `http://notification-gateway:3002`.

---

## Desarrollo local (sin Docker)

```bash
# Instalar dependencias
bun install

# Copiar y editar variables de entorno
cp .env.example .env

# Iniciar con hot reload
bun dev
```

---

## Agregar un nuevo tipo de notificación

Sigue estos 4 pasos:

1. **`src/types/index.ts`** — Agrega el tipo al union `NotificationType` y crea su interface de payload.

2. **`src/utils/schemas.ts`** — Crea el schema Zod para el nuevo tipo y agrégalo al `notificationSchema`.

3. **`src/emails/templates/`** — Crea el componente React del nuevo template siguiendo el patrón de los existentes.

4. **`src/routes/notifications.ts`** — Agrega el caso al `switch` del endpoint genérico y crea el endpoint específico opcional.

---

## Manejo de errores

| Código | Causa | Solución |
|--------|-------|----------|
| `400` | Body JSON inválido o campos faltantes | Revisa los campos requeridos para ese `type` |
| `401` | `X-Internal-Key` faltante o incorrecta | Verifica que coincida con `INTERNAL_API_KEY` en `.env` |
| `404` | Ruta no encontrada | Verifica la URL del endpoint |
| `502` | Resend rechazó el envío | Verifica `RESEND_API_KEY` y que el dominio esté verificado |
| `500` | Error interno inesperado | Revisa los logs: `docker compose logs -f` |

---

## Comandos Docker útiles

```bash
# Levantar el servicio
docker compose up --build -d

# Ver logs en tiempo real
docker compose logs -f notification-gateway

# Detener el servicio
docker compose down

# Reconstruir sin cache (útil si hay problemas de build)
docker compose build --no-cache

# Entrar al contenedor para debuggear
docker exec -it agora-notification-gateway sh

# Ver estado del healthcheck
docker inspect agora-notification-gateway | grep -A 5 Health
```
