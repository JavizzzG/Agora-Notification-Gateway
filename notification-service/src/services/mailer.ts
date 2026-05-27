/**
 * services/mailer.ts
 * ─────────────────────────────────────────────────────────────
 * Capa de abstracción sobre Resend (el proveedor de emails).
 *
 * Por qué una capa de abstracción:
 *   Si en el futuro cambias de Resend a SendGrid, Mailgun, etc.,
 *   solo modificas este archivo. El resto del código no cambia.
 *
 * Cómo funciona:
 *   `sendEmail()` recibe el HTML renderizado y los metadatos,
 *   delega a Resend y lanza un Error si la entrega falla.
 *   Los errores se propagan hacia arriba para que el route handler
 *   los capture y responda con 502.
 */

import { Resend } from "resend";
import { config } from "../config/index.ts";

// Inicializamos el cliente de Resend una sola vez (singleton).
// La API key se lee desde config, que ya validó que exista.
const resend = new Resend(config.resendApiKey);

// ─── Interface del método principal ───────────────────────────────────────────

export interface SendEmailOptions {
  to:      string;   // Destinatario
  subject: string;   // Asunto
  html:    string;   // HTML del email (generado por react-email)
}

// ─── Función principal ─────────────────────────────────────────────────────────

/**
 * Envía un email usando Resend.
 * Lanza un Error si Resend reporta un problema de entrega.
 */
export async function sendEmail(options: SendEmailOptions): Promise<void> {
  const { error } = await resend.emails.send({
    from:    config.fromAddress,
    to:      options.to,
    subject: options.subject,
    html:    options.html,
  });

  if (error) {
    // Resend devuelve errores como objetos, no excepciones.
    // Los convertimos a Error para que el stack trace sea útil.
    throw new Error(`Fallo de entrega Resend: ${error.message}`);
  }
}
