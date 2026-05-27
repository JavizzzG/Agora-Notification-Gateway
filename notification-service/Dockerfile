# ─────────────────────────────────────────────────────────────
# Dockerfile — Agora Notification Gateway
# ─────────────────────────────────────────────────────────────
#
# Build multi-stage: por qué se usan dos etapas (FROM ... AS ...):
#
#   STAGE 1 (deps):
#     Solo instala las dependencias de producción.
#     Separarlo del código fuente permite que Docker reutilice
#     esta capa en cache si package.json no cambia — la instalación
#     de dependencias es la operación más lenta del build.
#
#   STAGE 2 (runner):
#     Parte de una imagen limpia, copia las dependencias ya instaladas
#     y el código fuente. La imagen final NO contiene herramientas de
#     build innecesarias, lo que reduce su tamaño y superficie de ataque.
#
# Uso:
#   docker build -t agora-notification-gateway .
#   docker run -p 3002:3002 --env-file .env agora-notification-gateway
# ─────────────────────────────────────────────────────────────

# syntax=docker/dockerfile:1

# ── Stage 1: instalación de dependencias ──────────────────────
FROM oven/bun:1.2-alpine AS deps

WORKDIR /app

# Copiamos solo los archivos de dependencias primero.
# Docker cachea esta capa: si package.json no cambia,
# no re-instala nada en el siguiente build.
COPY package.json bun.lock* ./

# --frozen-lockfile garantiza reproducibilidad:
# falla si bun.lock no coincide con package.json
RUN bun install --frozen-lockfile --production

# ── Stage 2: imagen de producción ─────────────────────────────
FROM oven/bun:1.2-alpine AS runner

# Metadatos de la imagen (buena práctica, aparecen en docker inspect)
LABEL maintainer="Agora Team"
LABEL description="Gateway de notificaciones por email para microservicios Agora"
LABEL version="1.0.0"

WORKDIR /app

# Crear usuario no-root para mayor seguridad.
# Nunca corras contenedores de producción como root.
RUN addgroup --system agora && adduser --system --ingroup agora agora

# Copiar dependencias desde la etapa anterior
COPY --from=deps --chown=agora:agora /app/node_modules ./node_modules

# Copiar el código fuente
COPY --chown=agora:agora . .

# Cambiar al usuario no-root
USER agora

# El puerto se define también en .env como PORT.
# EXPOSE es documentativo — no abre el puerto, solo lo documenta.
EXPOSE 3002

# Healthcheck: Docker verifica este endpoint cada 30s.
# Si falla 3 veces seguidas, marca el contenedor como "unhealthy".
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://localhost:3002/health || exit 1

# Comando de inicio: Bun ejecuta directamente TypeScript sin compilar
CMD ["bun", "src/index.ts"]
