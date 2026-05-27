/**
 * emails/templates/PasswordRecoveryEmail.tsx
 * ─────────────────────────────────────────────────────────────
 * Template de email para recuperación de contraseña.
 *
 * Recibe: resetUrl (con token incluido), nombre del usuario.
 * Muestra: mensaje personalizado + botón + aviso de expiración.
 */

import { Button, Heading, Hr, Text } from "@react-email/components";
import * as React from "react";
import {
  EmailLayout,
  buttonWrap,
  divider,
  heading,
  muted,
  paragraph,
  primaryButton,
  TEAL,
} from "../components/EmailLayout.tsx";

interface PasswordRecoveryEmailProps {
  resetUrl: string;
  username: string;
}

export function PasswordRecoveryEmail({ resetUrl, username }: PasswordRecoveryEmailProps) {
  return (
    <EmailLayout preview={`${username}, restablece tu contraseña de Agora — el enlace expira en 30 minutos.`}>
      <Heading style={heading}>Restablece tu contraseña</Heading>

      <Text style={paragraph}>
        Hola <strong style={{ color: TEAL }}>{username}</strong>,
      </Text>

      <Text style={paragraph}>
        Recibimos una solicitud para restablecer la contraseña de tu cuenta
        de Agora. Haz clic en el botón para elegir una nueva.
      </Text>

      <Text style={paragraph}>
        Este enlace expira en{" "}
        <strong style={{ color: TEAL }}>30 minutos</strong> y solo puede
        usarse una vez.
      </Text>

      <div style={buttonWrap}>
        <Button style={primaryButton} href={resetUrl}>
          Restablecer contraseña
        </Button>
      </div>

      <Hr style={divider} />

      <Text style={muted}>
        Si no solicitaste restablecer tu contraseña, puedes ignorar este
        email de forma segura. Tu contraseña no cambiará.
      </Text>
      <Text style={muted}>
        Por seguridad, nunca compartas este enlace con nadie.
      </Text>
    </EmailLayout>
  );
}

export default PasswordRecoveryEmail;
