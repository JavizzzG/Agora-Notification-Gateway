/**
 * routes/notifications.ts
 * ─────────────────────────────────────────────────────────────
 * Define todos los endpoints del gateway de notificaciones.
 *
 * Hay DOS formas de usar el gateway:
 *
 *   1. Endpoint genérico (recomendado para la mayoría de casos):
 *      POST /notifications/send
 *      Body: { type: "welcome", to: "...", username: "..." }
 *      → El gateway enruta al template correcto según `type`.
 *
 *   2. Endpoints específicos (más explícitos, útiles para pruebas):
 *      POST /notifications/password-recovery
 *      POST /notifications/email-verification
 *      POST /notifications/welcome
 *      POST /notifications/account-deactivated
 *      POST /notifications/login-alert
 *
 * Todos los endpoints:
 *   - Validan el body con Zod (ver utils/schemas.ts)
 *   - Renderizan el template con react-email
 *   - Envían el email via Resend (ver services/mailer.ts)
 *   - Responden con JSON estándar { success, message }
 */

import { Hono } from "hono";
import { render } from "@react-email/render";
import * as React from "react";

import { sendEmail } from "../services/mailer.ts";
import { config } from "../config/index.ts";

import {
  notificationSchema,
  passwordRecoverySchema,
  emailVerificationSchema,
  welcomeSchema,
  accountDeactivatedSchema,
  loginAlertSchema,
} from "../utils/schemas.ts";

import { PasswordRecoveryEmail }   from "../emails/templates/PasswordRecoveryEmail.tsx";
import { EmailVerificationEmail }  from "../emails/templates/EmailVerificationEmail.tsx";
import { WelcomeEmail }            from "../emails/templates/WelcomeEmail.tsx";
import { AccountDeactivatedEmail } from "../emails/templates/AccountDeactivatedEmail.tsx";
import { LoginAlertEmail }         from "../emails/templates/LoginAlertEmail.tsx";

// ─── Router ───────────────────────────────────────────────────────────────────

export const notifications = new Hono();

// ─── Helper: parsear body con manejo de error ──────────────────────────────────

async function parseBody(c: any): Promise<[any, null] | [null, Response]> {
  try {
    const body = await c.req.json();
    return [body, null];
  } catch {
    return [null, c.json({ success: false, error: "Body JSON inválido." }, 400)];
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
// ENDPOINT GENÉRICO — POST /notifications/send
// ═══════════════════════════════════════════════════════════════════════════════
/**
 * El endpoint principal del gateway. El campo `type` determina
 * qué template se usa y qué campos son requeridos.
 *
 * Ejemplo de body para cada tipo:
 *
 * { "type": "password-recovery", "to": "user@email.com", "username": "Juan", "recovery_token": "abc123" }
 * { "type": "email-verification", "to": "user@email.com", "username": "Juan", "verification_token": "xyz" }
 * { "type": "welcome", "to": "user@email.com", "username": "Juan" }
 * { "type": "account-deactivated", "to": "user@email.com", "username": "Juan", "reason": "Violación de TOS" }
 * { "type": "login-alert", "to": "user@email.com", "username": "Juan", "ip": "1.2.3.4", "device": "Chrome/Windows", "timestamp": "2025-01-01T12:00:00Z" }
 */
notifications.post("/send", async (c) => {
  const [rawBody, errResponse] = await parseBody(c);
  if (errResponse) return errResponse;

  // Validar el body con el schema discriminado por `type`
  const result = notificationSchema.safeParse(rawBody);
  if (!result.success) {
    return c.json(
      { success: false, error: "Datos inválidos.", details: result.error.flatten() },
      400
    );
  }

  const payload = result.data;

  try {
    // Enrutar al handler correcto según el tipo
    switch (payload.type) {
      case "password-recovery":
        await handlePasswordRecovery(payload);
        break;
      case "email-verification":
        await handleEmailVerification(payload);
        break;
      case "welcome":
        await handleWelcome(payload);
        break;
      case "account-deactivated":
        await handleAccountDeactivated(payload);
        break;
      case "login-alert":
        await handleLoginAlert(payload);
        break;
    }

    return c.json({ success: true, message: `Notificación '${payload.type}' enviada a ${payload.to}.` }, 200);
  } catch (err) {
    console.error(`[notifications/send] Error enviando '${payload.type}':`, err);
    return c.json({ success: false, error: "Error al entregar el email. Intenta más tarde." }, 502);
  }
});

// ═══════════════════════════════════════════════════════════════════════════════
// ENDPOINTS ESPECÍFICOS (uno por tipo)
// ═══════════════════════════════════════════════════════════════════════════════

// POST /notifications/password-recovery
notifications.post("/password-recovery", async (c) => {
  const [rawBody, err] = await parseBody(c);
  if (err) return err;

  const result = passwordRecoverySchema.safeParse(rawBody);
  if (!result.success) {
    return c.json({ success: false, error: "Datos inválidos.", details: result.error.flatten() }, 400);
  }

  try {
    await handlePasswordRecovery(result.data);
    return c.json({ success: true, message: `Email de recuperación enviado a ${result.data.to}.` }, 200);
  } catch (err) {
    console.error("[notifications/password-recovery]", err);
    return c.json({ success: false, error: "Fallo al entregar el email." }, 502);
  }
});

// POST /notifications/email-verification
notifications.post("/email-verification", async (c) => {
  const [rawBody, err] = await parseBody(c);
  if (err) return err;

  const result = emailVerificationSchema.safeParse(rawBody);
  if (!result.success) {
    return c.json({ success: false, error: "Datos inválidos.", details: result.error.flatten() }, 400);
  }

  try {
    await handleEmailVerification(result.data);
    return c.json({ success: true, message: `Email de verificación enviado a ${result.data.to}.` }, 200);
  } catch (err) {
    console.error("[notifications/email-verification]", err);
    return c.json({ success: false, error: "Fallo al entregar el email." }, 502);
  }
});

// POST /notifications/welcome
notifications.post("/welcome", async (c) => {
  const [rawBody, err] = await parseBody(c);
  if (err) return err;

  const result = welcomeSchema.safeParse(rawBody);
  if (!result.success) {
    return c.json({ success: false, error: "Datos inválidos.", details: result.error.flatten() }, 400);
  }

  try {
    await handleWelcome(result.data);
    return c.json({ success: true, message: `Email de bienvenida enviado a ${result.data.to}.` }, 200);
  } catch (err) {
    console.error("[notifications/welcome]", err);
    return c.json({ success: false, error: "Fallo al entregar el email." }, 502);
  }
});

// POST /notifications/account-deactivated
notifications.post("/account-deactivated", async (c) => {
  const [rawBody, err] = await parseBody(c);
  if (err) return err;

  const result = accountDeactivatedSchema.safeParse(rawBody);
  if (!result.success) {
    return c.json({ success: false, error: "Datos inválidos.", details: result.error.flatten() }, 400);
  }

  try {
    await handleAccountDeactivated(result.data);
    return c.json({ success: true, message: `Notificación de desactivación enviada a ${result.data.to}.` }, 200);
  } catch (err) {
    console.error("[notifications/account-deactivated]", err);
    return c.json({ success: false, error: "Fallo al entregar el email." }, 502);
  }
});

// POST /notifications/login-alert
notifications.post("/login-alert", async (c) => {
  const [rawBody, err] = await parseBody(c);
  if (err) return err;

  const result = loginAlertSchema.safeParse(rawBody);
  if (!result.success) {
    return c.json({ success: false, error: "Datos inválidos.", details: result.error.flatten() }, 400);
  }

  try {
    await handleLoginAlert(result.data);
    return c.json({ success: true, message: `Alerta de login enviada a ${result.data.to}.` }, 200);
  } catch (err) {
    console.error("[notifications/login-alert]", err);
    return c.json({ success: false, error: "Fallo al entregar el email." }, 502);
  }
});

// ═══════════════════════════════════════════════════════════════════════════════
// HANDLERS INTERNOS — renderizan el template y llaman a sendEmail
// ═══════════════════════════════════════════════════════════════════════════════

async function handlePasswordRecovery(data: {
  to: string; username: string; recovery_token: string;
}) {
  const resetUrl = `${config.urls.resetPassword}?token=${data.recovery_token}`;
  const html = await render(React.createElement(PasswordRecoveryEmail, { resetUrl, username: data.username }));
  await sendEmail({ to: data.to, subject: "Restablece tu contraseña de Agora", html });
}

async function handleEmailVerification(data: {
  to: string; username: string; verification_token: string; expires_in_minutes: number;
}) {
  const verifyUrl = `${config.urls.verifyEmail}?token=${data.verification_token}`;
  const html = await render(React.createElement(EmailVerificationEmail, {
    verifyUrl,
    username:          data.username,
    expiresInMinutes:  data.expires_in_minutes,
  }));
  await sendEmail({ to: data.to, subject: "Confirma tu email en Agora", html });
}

async function handleWelcome(data: { to: string; username: string }) {
  const html = await render(React.createElement(WelcomeEmail, { username: data.username }));
  await sendEmail({ to: data.to, subject: "¡Bienvenido/a a Agora!", html });
}

async function handleAccountDeactivated(data: {
  to: string; username: string; reason?: string;
}) {
  const html = await render(React.createElement(AccountDeactivatedEmail, {
    username: data.username,
    reason:   data.reason,
  }));
  await sendEmail({ to: data.to, subject: "Aviso: tu cuenta de Agora ha sido desactivada", html });
}

async function handleLoginAlert(data: {
  to: string; username: string; ip: string; device: string; timestamp: string;
}) {
  const html = await render(React.createElement(LoginAlertEmail, {
    username:  data.username,
    ip:        data.ip,
    device:    data.device,
    timestamp: data.timestamp,
  }));
  await sendEmail({ to: data.to, subject: "⚠️ Alerta de seguridad: nuevo inicio de sesión", html });
}
