import type { Ticket } from '../types';

/** Modèle HTML à transmettre au service de notification du backend. */
export function buildTicketEmail(ticket: Ticket, action: string, ticketUrl: string) {
  return `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"></head>
<body style="margin:0;background:#F8FAFC;font-family:Inter,Arial,sans-serif;color:#0F172A">
  <table width="100%" role="presentation" cellspacing="0" cellpadding="0" style="padding:28px">
    <tr><td align="center">
      <table width="600" role="presentation" cellspacing="0" cellpadding="0" style="background:#FFFFFF;border:1px solid #E2E8F0;border-radius:12px;overflow:hidden">
        <tr><td style="background:#1E40AF;color:#FFFFFF;padding:18px 24px;font-size:20px;font-weight:700;letter-spacing:0.16em">MADOQ</td></tr>
        <tr><td style="padding:28px 24px">
          <p style="margin:0 0 14px;font-size:15px">Bonjour,</p>
          <p style="margin:0 0 18px;font-size:15px;line-height:1.55">${action}</p>
          <p style="margin:0 0 24px;padding:12px;background:#F8FAFC;border-radius:7px;font-family:monospace;font-size:14px">Réf. ticket : ${ticket.reference}</p>
          <a href="${ticketUrl}" style="display:inline-block;background:#1E40AF;color:#FFFFFF;text-decoration:none;font-weight:600;padding:12px 18px;border-radius:7px">Voir le ticket →</a>
        </td></tr>
        <tr><td style="padding:16px 24px;border-top:1px solid #E2E8F0;font-size:12px;color:#64748B">MADOQ · Management des Opérations Quotidiennes</td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;
}
