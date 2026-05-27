/**
 * emails/components/EmailLayout.tsx
 * ─────────────────────────────────────────────────────────────
 * Layout compartido para todos los templates de email.
 *
 * Por qué existe:
 *   Todos los emails tienen el mismo header (logo + fondo teal),
 *   el mismo card blanco y el mismo footer. Centralizar eso aquí
 *   asegura consistencia visual y facilita cambiar la marca.
 *
 * Cómo usarlo:
 *   <EmailLayout preview="Texto de preview para el inbox">
 *     <Heading>Título</Heading>
 *     <Text>Cuerpo del email...</Text>
 *   </EmailLayout>
 */

import {
  Body,
  Container,
  Font,
  Head,
  Html,
  Img,
  Section,
  Text,
} from "@react-email/components";
import * as React from "react";
import { config } from "../../config/index.ts";

interface EmailLayoutProps {
  /** Texto corto que aparece en la vista previa del cliente de correo */
  preview: string;
  children: React.ReactNode;
}

export function EmailLayout({ preview, children }: EmailLayoutProps) {
  return (
    <Html>
      <Head>
        {/* Fuente Inter desde Google Fonts — con fallback a Helvetica */}
        <Font
          fontFamily="Inter"
          fallbackFontFamily="Helvetica"
          webFont={{
            url: "https://fonts.gstatic.com/s/inter/v13/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuLyfAZ9hiJ-Ek-_EeA.woff2",
            format: "woff2",
          }}
          fontWeight={400}
          fontStyle="normal"
        />
        <Font
          fontFamily="Inter"
          fallbackFontFamily="Helvetica"
          webFont={{
            url: "https://fonts.gstatic.com/s/inter/v13/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuI6fAZ9hiJ-Ek-_EeA.woff2",
            format: "woff2",
          }}
          fontWeight={600}
          fontStyle="normal"
        />
      </Head>

      <Body style={body}>
        {/* Preview text — oculto visualmente, visible en la bandeja de entrada */}
        <span style={previewTextStyle}>{preview}</span>

        <Container style={container}>
          {/* Header con logo */}
          <Section style={header}>
            <Img
              src={config.logoUrl}
              alt="Agora"
              width={128}
              style={logoImg}
            />
          </Section>

          {/* Card con el contenido del email */}
          <Section style={card}>{children}</Section>

          {/* Footer */}
          <Section style={footer}>
            <Text style={footerText}>
              © {new Date().getFullYear()} Agora. Todos los derechos reservados.
            </Text>
            <Text style={footerText}>
              Este es un email automático, por favor no respondas a este mensaje.
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}

// ─── Estilos compartidos ───────────────────────────────────────────────────────
// Exportamos las constantes de color y fuente para que los templates
// puedan usarlas y mantener consistencia sin duplicar valores.

export const TEAL = "#275D79";
export const FONT  = "'Inter', Helvetica, sans-serif";

export const heading: React.CSSProperties = {
  color:          TEAL,
  fontFamily:     FONT,
  fontSize:       "20px",
  fontWeight:     600,
  letterSpacing:  "-0.3px",
  margin:         "0 0 12px",
};

export const paragraph: React.CSSProperties = {
  color:       "#4a6572",
  fontFamily:  FONT,
  fontSize:    "14px",
  lineHeight:  "1.7",
  margin:      "0 0 14px",
};

export const muted: React.CSSProperties = {
  color:       "#92aab5",
  fontFamily:  FONT,
  fontSize:    "12px",
  lineHeight:  "1.6",
  margin:      "0 0 6px",
};

export const divider: React.CSSProperties = {
  borderColor: "#e2eaed",
  margin:      "20px 0",
};

export const buttonWrap: React.CSSProperties = {
  textAlign: "center",
  margin:    "24px 0",
};

export const primaryButton: React.CSSProperties = {
  backgroundColor: TEAL,
  borderRadius:    "7px",
  color:           "#ffffff",
  fontFamily:      FONT,
  fontSize:        "14px",
  fontWeight:      600,
  letterSpacing:   "0.2px",
  padding:         "12px 28px",
  textDecoration:  "none",
};

// ─── Estilos privados del layout ───────────────────────────────────────────────

const previewTextStyle: React.CSSProperties = {
  display:    "none",
  overflow:   "hidden",
  maxHeight:  0,
  opacity:    0,
};

const body: React.CSSProperties = {
  backgroundColor: "#eef2f4",
  margin:          0,
  padding:         "40px 0",
  fontFamily:      FONT,
};

const container: React.CSSProperties = {
  maxWidth: "440px",
  margin:   "0 auto",
};

const header: React.CSSProperties = {
  backgroundColor: TEAL,
  borderRadius:    "10px 10px 0 0",
  padding:         "18px 0",
  textAlign:       "center",
};

const logoImg: React.CSSProperties = {
  display: "block",
  margin:  "0 auto",
};

const card: React.CSSProperties = {
  backgroundColor: "#ffffff",
  padding:         "32px 36px 28px",
};

const footer: React.CSSProperties = {
  borderRadius: "0 0 10px 10px",
  padding:      "14px 0 0",
  textAlign:    "center",
};

const footerText: React.CSSProperties = {
  color:       "#a0b8c1",
  fontFamily:  FONT,
  fontSize:    "11px",
  margin:      "0 0 4px",
};
