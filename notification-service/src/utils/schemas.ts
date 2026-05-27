/**
 * utils/schemas.ts
 * ─────────────────────────────────────────────────────────────
 * Schemas de validación con Zod para cada tipo de notificación.
 *
 * Por qué Zod:
 *   Valida el body del request en runtime (TypeScript solo compila,
 *   no valida en producción). Si un microservicio manda un campo mal,
 *   el gateway responde 400 con detalles exactos del error.
 *
 * Cómo funciona:
 *   Cada schema define los campos requeridos y opcionales.
 *   `schema.safeParse(body)` devuelve { success, data } o { success, error }.
 *   Nunca lanza excepciones — el manejo de errores es explícito.
 */

import { z } from "zod";

// Reutilizable: validación de email
const emailField = z.string().email("Debe ser un email válido");

// Reutilizable: nombre de usuario
const usernameField = z.string().min(1, "El nombre de usuario no puede estar vacío");

// ─── Schemas individuales ──────────────────────────────────────────────────────

export const passwordRecoverySchema = z.object({
  to:             emailField,
  username:       usernameField,
  recovery_token: z.string().min(1, "El token de recuperación es requerido"),
});

export const emailVerificationSchema = z.object({
  to:                   emailField,
  username:             usernameField,
  verification_token:   z.string().min(1, "El token de verificación es requerido"),
  expires_in_minutes:   z.number().positive().optional().default(60),
});

export const welcomeSchema = z.object({
  to:       emailField,
  username: usernameField,
});

export const accountDeactivatedSchema = z.object({
  to:       emailField,
  username: usernameField,
  reason:   z.string().optional(),
});

export const loginAlertSchema = z.object({
  to:        emailField,
  username:  usernameField,
  ip:        z.string().min(1, "La IP es requerida"),
  device:    z.string().min(1, "El dispositivo es requerido"),
  timestamp: z.string().datetime({ message: "Debe ser una fecha ISO 8601 válida" }),
});

// ─── Schema genérico con discriminador ────────────────────────────────────────
// Permite usar un único endpoint POST /notify con el campo `type`

export const notificationSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("password-recovery") }).merge(passwordRecoverySchema),
  z.object({ type: z.literal("email-verification") }).merge(emailVerificationSchema),
  z.object({ type: z.literal("welcome") }).merge(welcomeSchema),
  z.object({ type: z.literal("account-deactivated") }).merge(accountDeactivatedSchema),
  z.object({ type: z.literal("login-alert") }).merge(loginAlertSchema),
]);
