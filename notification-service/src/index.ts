/**
 * index.ts
 * ─────────────────────────────────────────────────────────────
 * Punto de entrada del Agora Notification Gateway.
 *
 * Responsabilidades:
 *   1. Crear la app Hono y registrar middlewares globales.
 *   2. Montar las rutas de notificaciones en /notifications.
 *   3. Definir rutas de utilidad: /health, 404, error global.
 *   4. Exportar la app para que Bun la levante en el puerto configurado.
 *
 * Estructura de las rutas:
 *   GET  /health                         → Estado del servicio
 *   POST /notifications/send             → Endpoint genérico
 *   POST /notifications/password-recovery
 *   POST /notifications/email-verification
 *   POST /notifications/welcome
 *   POST /notifications/account-deactivated
 *   POST /notifications/login-alert
 */

import { Hono } from "hono";
import { logger } from "hono/logger";
import { notifications } from "./routes/notifications.ts";
import { config } from "./config/index.ts";

const app = new Hono();

// ─── Middlewares globales ──────────────────────────────────────────────────────

// Logger: imprime en consola cada request con método, ruta y tiempo de respuesta
app.use("*", logger());

// ─── Ruta de salud (health check) ─────────────────────────────────────────────
// Usada por Docker, Kubernetes, load balancers, etc.
// No requiere autenticación — solo verifica que el proceso responde.
app.get("/health", (c) =>
  c.json({
    status:    "ok",
    service:   "agora-notification-gateway",
    timestamp: new Date().toISOString(),
    version:   "1.0.0",
  })
);

// ─── Rutas de notificaciones ───────────────────────────────────────────────────
app.route("/notifications", notifications);

// ─── 404 ──────────────────────────────────────────────────────────────────────
app.notFound((c) =>
  c.json(
    {
      success: false,
      error:   `Ruta no encontrada: ${c.req.method} ${c.req.path}`,
    },
    404
  )
);

// ─── Error handler global ──────────────────────────────────────────────────────
// Captura cualquier excepción no manejada en los handlers
app.onError((err, c) => {
  console.error("[app] Error no manejado:", err);
  return c.json({ success: false, error: "Error interno del servidor." }, 500);
});

// ─── Arranque ─────────────────────────────────────────────────────────────────
console.log(`
╔══════════════════════════════════════════════════╗
║        Agora Notification Gateway                ║
║        Escuchando en el puerto ${config.port}           ║
╚══════════════════════════════════════════════════╝
`);

// Bun lee el export default y levanta el servidor con el fetch handler
export default {
  port:  config.port,
  fetch: app.fetch,
};
