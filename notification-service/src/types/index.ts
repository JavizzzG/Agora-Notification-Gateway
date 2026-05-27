/**
 * types/index.ts
 * ─────────────────────────────────────────────────────────────
 * Define todos los tipos del gateway de notificaciones.
 *
 * Separar los tipos en su propio módulo permite:
 *  - Reutilizarlos en rutas, servicios y templates sin circular imports.
 *  - Servir como contrato entre este servicio y los demás microservicios
 *    que lo consumen (pueden copiar estos tipos o generar un SDK).
 *
 * Estructura de un payload de notificación:
 *   Cada tipo de email tiene su propio interface con exactamente
 *   los campos que necesita ese template — nada más, nada menos.
 */

// ─── Tipos de notificación disponibles ────────────────────────────────────────
// Este enum actúa como el "menú" de notificaciones que ofrece el gateway.
// Cuando quieras agregar un nuevo tipo, empieza aquí.
export type NotificationType =
  | "password-recovery"
  | "email-verification"
  | "welcome"
  | "account-deactivated"
  | "login-alert";

// ─── Payloads por tipo ─────────────────────────────────────────────────────────

/** Recuperación de contraseña: el usuario pidió resetear su clave */
export interface PasswordRecoveryPayload {
  to: string;              // Email del destinatario
  username: string;        // Nombre del usuario (para personalizar el email)
  recovery_token: string;  // Token único generado por el servicio de auth
}

/** Verificación de email al registrarse */
export interface EmailVerificationPayload {
  to: string;
  username: string;
  verification_token: string;
  expires_in_minutes?: number; // Por defecto 60
}

/** Bienvenida al completar el registro */
export interface WelcomePayload {
  to: string;
  username: string;
}

/** Notificación de cuenta desactivada por el administrador */
export interface AccountDeactivatedPayload {
  to: string;
  username: string;
  reason?: string; // Razón opcional que el admin puede proveer
}

/** Alerta de inicio de sesión desde un dispositivo/ubicación nuevo */
export interface LoginAlertPayload {
  to: string;
  username: string;
  ip: string;
  device: string;
  timestamp: string; // ISO 8601
}

// ─── Tipo unión para el cuerpo del endpoint genérico ──────────────────────────
export type NotificationPayload =
  | ({ type: "password-recovery" } & PasswordRecoveryPayload)
  | ({ type: "email-verification" } & EmailVerificationPayload)
  | ({ type: "welcome" } & WelcomePayload)
  | ({ type: "account-deactivated" } & AccountDeactivatedPayload)
  | ({ type: "login-alert" } & LoginAlertPayload);

// ─── Respuesta estándar de la API ──────────────────────────────────────────────
export interface ApiResponse<T = null> {
  success: boolean;
  message: string;
  data?: T;
}

export interface ApiError {
  success: false;
  error: string;
  details?: unknown;
}
