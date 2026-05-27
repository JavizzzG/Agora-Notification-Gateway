/**
 * emails/templates/LoginAlertEmail.tsx
 * ─────────────────────────────────────────────────────────────
 * Alerta de seguridad cuando se detecta un inicio de sesión
 * desde un dispositivo o ubicación nueva.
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
  TEAL,
} from "../components/EmailLayout.tsx";
import { config } from "../../config/index.ts";

interface LoginAlertEmailProps {
  username:  string;
  ip:        string;
  device:    string;
  timestamp: string; // ISO 8601
}

export function LoginAlertEmail({ username, ip, device, timestamp }: LoginAlertEmailProps) {
  // Formateamos la fecha para mostrarla de forma legible
  const formattedDate = new Date(timestamp).toLocaleString("es-CO", {
    dateStyle: "full",
    timeStyle: "short",
    timeZone:  "America/Bogota",
  });

  return (
    <EmailLayout preview={`Alerta de seguridad: nuevo inicio de sesión en tu cuenta de Agora.`}>
      <Heading style={heading}>⚠️ Nuevo inicio de sesión detectado</Heading>

      <Text style={paragraph}>
        Hola <strong style={{ color: TEAL }}>{username}</strong>,
      </Text>

      <Text style={paragraph}>
        Detectamos un inicio de sesión en tu cuenta desde los siguientes datos:
      </Text>

      {/* Cuadro de detalles del login */}
      <div style={detailBox}>
        <Text style={detailRow}>
          <span style={detailLabel}>📍 Dirección IP</span>
          <span style={detailValue}>{ip}</span>
        </Text>
        <Text style={detailRow}>
          <span style={detailLabel}>💻 Dispositivo</span>
          <span style={detailValue}>{device}</span>
        </Text>
        <Text style={detailRow}>
          <span style={detailLabel}>🕐 Fecha y hora</span>
          <span style={detailValue}>{formattedDate}</span>
        </Text>
      </div>

      <Text style={paragraph}>
        Si fuiste tú, no necesitas hacer nada. Si no reconoces esta
        actividad, cambia tu contraseña inmediatamente.
      </Text>

      <div style={buttonWrap}>
        <Button style={warningButton} href={`${config.urls.app}/settings/security`}>
          Proteger mi cuenta
        </Button>
      </div>

      <Hr style={divider} />

      <Text style={muted}>
        Si tienes dudas sobre la seguridad de tu cuenta, contacta a nuestro
        equipo de soporte.
      </Text>
    </EmailLayout>
  );
}

export default LoginAlertEmail;

// ─── Estilos específicos de este template ─────────────────────────────────────

const detailBox: React.CSSProperties = {
  backgroundColor: "#f4f7f9",
  borderRadius:    "8px",
  border:          "1px solid #e2eaed",
  padding:         "14px 18px",
  margin:          "16px 0",
};

const detailRow: React.CSSProperties = {
  display:        "flex",
  justifyContent: "space-between",
  margin:         "0 0 8px",
  fontSize:       "13px",
  color:          "#4a6572",
  fontFamily:     "'Inter', Helvetica, sans-serif",
};

const detailLabel: React.CSSProperties = {
  fontWeight: 600,
  color:      "#275D79",
};

const detailValue: React.CSSProperties = {
  color: "#4a6572",
};

const primaryButton: React.CSSProperties = {
  backgroundColor: "#275D79",
  borderRadius:    "7px",
  color:           "#ffffff",
  fontFamily:      "'Inter', Helvetica, sans-serif",
  fontSize:        "14px",
  fontWeight:      600,
  letterSpacing:   "0.2px",
  padding:         "12px 28px",
  textDecoration:  "none",
};

const warningButton: React.CSSProperties = {
  ...primaryButton,
  backgroundColor: "#c0392b",
};



