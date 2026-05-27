/**
 * emails/templates/AccountDeactivatedEmail.tsx
 * ─────────────────────────────────────────────────────────────
 * Notificación cuando un administrador desactiva una cuenta.
 */

import { Heading, Hr, Text } from "@react-email/components";
import * as React from "react";
import {
  EmailLayout,
  divider,
  heading,
  muted,
  paragraph,
  TEAL,
} from "../components/EmailLayout.tsx";

interface AccountDeactivatedEmailProps {
  username: string;
  reason?:  string;
}

export function AccountDeactivatedEmail({ username, reason }: AccountDeactivatedEmailProps) {
  return (
    <EmailLayout preview={`Aviso importante sobre tu cuenta de Agora, ${username}.`}>
      <Heading style={heading}>Tu cuenta ha sido desactivada</Heading>

      <Text style={paragraph}>
        Hola <strong style={{ color: TEAL }}>{username}</strong>,
      </Text>

      <Text style={paragraph}>
        Te informamos que tu cuenta de Agora ha sido desactivada por un
        administrador de la plataforma.
      </Text>

      {reason && (
        <Text style={paragraph}>
          <strong style={{ color: TEAL }}>Motivo:</strong> {reason}
        </Text>
      )}

      <Text style={paragraph}>
        Si crees que esto es un error o deseas más información, por favor
        contacta a nuestro equipo de soporte.
      </Text>

      <Hr style={divider} />

      <Text style={muted}>
        Este email fue generado automáticamente por el sistema de Agora.
      </Text>
    </EmailLayout>
  );
}

export default AccountDeactivatedEmail;
