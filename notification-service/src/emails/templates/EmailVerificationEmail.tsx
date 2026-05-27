/**
 * emails/templates/EmailVerificationEmail.tsx
 * ─────────────────────────────────────────────────────────────
 * Template para verificar el email al completar el registro.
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

interface EmailVerificationEmailProps {
  verifyUrl:          string;
  username:           string;
  expiresInMinutes:   number;
}

export function EmailVerificationEmail({
  verifyUrl,
  username,
  expiresInMinutes,
}: EmailVerificationEmailProps) {
  return (
    <EmailLayout preview={`${username}, confirma tu dirección de email en Agora.`}>
      <Heading style={heading}>Confirma tu email</Heading>

      <Text style={paragraph}>
        Hola <strong style={{ color: TEAL }}>{username}</strong>, ¡bienvenido/a!
      </Text>

      <Text style={paragraph}>
        Para activar tu cuenta y empezar a usar Agora, confirma tu
        dirección de email haciendo clic en el botón.
      </Text>

      <Text style={paragraph}>
        El enlace expira en{" "}
        <strong style={{ color: TEAL }}>{expiresInMinutes} minutos</strong>.
      </Text>

      <div style={buttonWrap}>
        <Button style={primaryButton} href={verifyUrl}>
          Confirmar email
        </Button>
      </div>

      <Hr style={divider} />

      <Text style={muted}>
        Si no creaste una cuenta en Agora, ignora este email.
      </Text>
    </EmailLayout>
  );
}

export default EmailVerificationEmail;
