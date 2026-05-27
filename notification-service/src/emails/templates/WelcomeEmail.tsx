/**
 * emails/templates/WelcomeEmail.tsx
 * ─────────────────────────────────────────────────────────────
 * Email de bienvenida al completar el registro exitosamente.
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
import { config } from "../../config/index.ts";

interface WelcomeEmailProps {
  username: string;
}

export function WelcomeEmail({ username }: WelcomeEmailProps) {
  return (
    <EmailLayout preview={`¡Bienvenido/a a Agora, ${username}! Tu cuenta está lista.`}>
      <Heading style={heading}>¡Bienvenido/a a Agora!</Heading>

      <Text style={paragraph}>
        Hola <strong style={{ color: TEAL }}>{username}</strong>,
      </Text>

      <Text style={paragraph}>
        Tu cuenta ha sido creada y verificada exitosamente. ¡Estamos
        felices de tenerte en Agora!
      </Text>

      <Text style={paragraph}>
        Ya puedes acceder a todas las funcionalidades de la plataforma.
        Si tienes dudas, nuestro equipo está disponible para ayudarte.
      </Text>

      <div style={buttonWrap}>
        <Button style={primaryButton} href={config.urls.app}>
          Ir a la aplicación
        </Button>
      </div>

      <Hr style={divider} />

      <Text style={muted}>
        Si tienes algún problema, responde a este email y te ayudaremos.
      </Text>
    </EmailLayout>
  );
}

export default WelcomeEmail;
