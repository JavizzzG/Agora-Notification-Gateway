/**
 * config.ts
 * ─────────────────────────────────────────────────────────────
 * Centraliza la lectura de variables de entorno.
 *
 * Por qué existe:
 *   Si una variable obligatoria falta, el servidor falla en el
 *   arranque con un mensaje claro, en lugar de fallar en tiempo
 *   de ejecución con un error críptico.
 *
 * Cómo funciona:
 *   `required()` lanza un Error si la variable no existe.
 *   `optional()` devuelve un valor por defecto si no existe.
 *
 * Todos los demás módulos importan de aquí — nunca de process.env directamente.
 */

const required = (key: string): string => {
  const value = process.env[key];
  if (!value) throw new Error(`❌ Variable de entorno requerida no encontrada: ${key}`);
  return value;
};

const optional = (key: string, fallback: string): string =>
  process.env[key] ?? fallback;

export const config = {
  /** Puerto donde escucha el servidor HTTP */
  port: Number(optional("PORT", "3002")),

  /** Clave de API de Resend para enviar emails */
  resendApiKey: required("RESEND_API_KEY"),

  /** Dirección de remitente verificada en Resend */
  fromAddress: optional("FROM_ADDRESS", "Agora <noreply@yourdomain.com>"),

  /** URL pública de este servicio (para assets embebidos en emails) */
  servicePublicUrl: required("SERVICE_PUBLIC_URL"),

  /** URLs de redirección por tipo de notificación */
  urls: {
    resetPassword: required("RESET_BASE_URL"),
    verifyEmail:   required("VERIFY_BASE_URL"),
    app:           required("APP_BASE_URL"),
  },

  /** URL pública del logo de la marca */
  logoUrl: optional("LOGO_URL", "https://i.postimg.cc/2y8S90w1/White-logo.png"),
};
