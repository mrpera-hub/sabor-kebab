/* ─────────────────────────────────────────────────────────────
   /api/webhook
   Recibe el evento payment_intent.succeeded de Stripe,
   verifica la firma y envía dos emails con Resend.
───────────────────────────────────────────────────────────── */
const Stripe   = require("stripe");
const { Resend } = require("resend");
const getRawBody = require("raw-body");

const stripe = Stripe(process.env.STRIPE_SECRET_KEY);
const resend = new Resend(process.env.RESEND_API_KEY);

/* Vercel: desactiva el body parser para leer el body raw (necesario para la firma) */
module.exports = handler;
module.exports.config = { api: { bodyParser: false } };

async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();

  /* Leer body sin parsear */
  let rawBody;
  try {
    rawBody = await getRawBody(req, { limit: "1mb" });
  } catch (err) {
    return res.status(400).json({ error: "No se pudo leer el body" });
  }

  /* Verificar firma de Stripe */
  const sig = req.headers["stripe-signature"];
  let event;
  try {
    event = stripe.webhooks.constructEvent(
      rawBody,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    console.error("[webhook] Firma inválida:", err.message);
    return res.status(400).json({ error: "Firma de webhook inválida" });
  }

  /* Solo procesamos payment_intent.succeeded */
  if (event.type !== "payment_intent.succeeded") {
    return res.status(200).json({ received: true, skipped: true });
  }

  const pi   = event.data.object;
  const meta = pi.metadata;
  const orderNumber = pi.id.slice(-8).toUpperCase();
  const totalEur    = meta.totalEur || (pi.amount / 100).toFixed(2);

  try {
    await Promise.all([
      sendClientEmail(meta, orderNumber, totalEur),
      sendRestaurantEmail(meta, orderNumber, totalEur),
    ]);
    console.log("[webhook] Emails enviados para pedido", orderNumber);
  } catch (err) {
    /* No devolvemos error — Stripe reintentaría el webhook */
    console.error("[webhook] Error al enviar emails:", err.message);
  }

  return res.status(200).json({ received: true });
}

/* ─── Email 1: confirmación al cliente ─────────────────────── */
async function sendClientEmail(meta, orderNumber, totalEur) {
  if (!meta.customerEmail) return; /* sin email no enviamos */

  const deliveryText = meta.deliveryType === "domicilio"
    ? "Entrega a domicilio en " + meta.deliveryAddress + (meta.deliveryFloor ? ", " + meta.deliveryFloor : "")
    : "Recogida en local";

  const estimatedTime = meta.deliveryType === "domicilio" ? "40–55 minutos" : "20–30 minutos";

  const html = `
<!DOCTYPE html>
<html lang="es">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f5f5f5;font-family:Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f5f5f5;padding:32px 16px;">
    <tr><td align="center">
      <table width="100%" style="max-width:520px;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 2px 12px rgba(0,0,0,.08);">
        <!-- Header -->
        <tr><td style="background:#8B1A2F;padding:28px 32px;text-align:center;">
          <p style="margin:0;color:#fff;font-size:28px;">✅</p>
          <h1 style="margin:8px 0 4px;color:#fff;font-size:22px;font-weight:700;">Pedido confirmado</h1>
          <p style="margin:0;color:rgba(255,255,255,.8);font-size:14px;">Sabor Kebab Pizzería · Cerdanyola del Vallès</p>
        </td></tr>
        <!-- Cuerpo -->
        <tr><td style="padding:28px 32px;">
          <p style="margin:0 0 8px;font-size:15px;color:#374151;">Hola, <strong>${esc(meta.customerName)}</strong> 👋</p>
          <p style="margin:0 0 24px;font-size:14px;color:#6B7280;">Hemos recibido tu pedido y ya lo estamos preparando.</p>

          <!-- Número de pedido -->
          <div style="background:#FEF3C7;border-radius:8px;padding:16px;text-align:center;margin-bottom:24px;">
            <p style="margin:0 0 4px;font-size:12px;color:#92400E;text-transform:uppercase;letter-spacing:.05em;font-weight:700;">Número de pedido</p>
            <p style="margin:0;font-size:28px;font-weight:900;color:#92400E;letter-spacing:.08em;">#${orderNumber}</p>
          </div>

          <!-- Entrega y tiempo -->
          <table width="100%" style="margin-bottom:24px;">
            <tr>
              <td style="background:#F9FAFB;border-radius:8px;padding:14px 16px;width:50%;vertical-align:top;">
                <p style="margin:0 0 4px;font-size:11px;color:#6B7280;text-transform:uppercase;letter-spacing:.05em;">Entrega</p>
                <p style="margin:0;font-size:14px;font-weight:600;color:#111;">${meta.deliveryType === "domicilio" ? "🛵 Domicilio" : "🏠 Recogida en local"}</p>
              </td>
              <td style="width:8px;"></td>
              <td style="background:#F9FAFB;border-radius:8px;padding:14px 16px;width:50%;vertical-align:top;">
                <p style="margin:0 0 4px;font-size:11px;color:#6B7280;text-transform:uppercase;letter-spacing:.05em;">Tiempo estimado</p>
                <p style="margin:0;font-size:14px;font-weight:600;color:#111;">⏱ ${estimatedTime}</p>
              </td>
            </tr>
          </table>

          ${meta.deliveryAddress ? `
          <div style="background:#F9FAFB;border-radius:8px;padding:14px 16px;margin-bottom:24px;">
            <p style="margin:0 0 4px;font-size:11px;color:#6B7280;text-transform:uppercase;letter-spacing:.05em;">Dirección</p>
            <p style="margin:0;font-size:14px;color:#374151;">${esc(meta.deliveryAddress)}${meta.deliveryFloor ? ", " + esc(meta.deliveryFloor) : ""}</p>
          </div>` : ""}

          <!-- Resumen del pedido -->
          <div style="border:1px solid #E5E7EB;border-radius:8px;overflow:hidden;margin-bottom:24px;">
            <div style="background:#F9FAFB;padding:12px 16px;border-bottom:1px solid #E5E7EB;">
              <p style="margin:0;font-size:13px;font-weight:700;color:#374151;">Resumen del pedido</p>
            </div>
            <div style="padding:16px;">
              ${buildCartHtmlClient(meta.cartLines)}
              <div style="border-top:2px solid #E5E7EB;margin-top:12px;padding-top:12px;display:flex;justify-content:space-between;">
                <span style="font-weight:700;font-size:15px;color:#111;">Total pagado</span>
                <span style="font-weight:900;font-size:18px;color:#8B1A2F;">${totalEur.replace(".", ",")} €</span>
              </div>
            </div>
          </div>

          ${meta.orderNote ? `
          <div style="background:#FFF7ED;border-radius:8px;padding:14px 16px;margin-bottom:24px;">
            <p style="margin:0 0 4px;font-size:11px;color:#C2410C;text-transform:uppercase;letter-spacing:.05em;">Nota del pedido</p>
            <p style="margin:0;font-size:14px;color:#374151;">${esc(meta.orderNote)}</p>
          </div>` : ""}

          <p style="margin:0;font-size:13px;color:#6B7280;text-align:center;">
            ¿Alguna pregunta? Llámanos al <a href="tel:+34935912304" style="color:#8B1A2F;font-weight:700;">935 912 304</a>
          </p>
        </td></tr>
        <!-- Footer -->
        <tr><td style="background:#F9FAFB;padding:20px 32px;text-align:center;border-top:1px solid #E5E7EB;">
          <p style="margin:0;font-size:12px;color:#9CA3AF;">Sabor Kebab Pizzería · Cerdanyola del Vallès · 100% Halal</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;

  await resend.emails.send({
    from: process.env.FROM_EMAIL,
    to:   meta.customerEmail,
    subject: `✅ Pedido confirmado #${orderNumber} — Sabor Kebab Pizzería`,
    html,
  });
}

/* ─── Email 2: ticket al restaurante ───────────────────────── */
async function sendRestaurantEmail(meta, orderNumber, totalEur) {
  const now = new Date().toLocaleString("es-ES", { timeZone: "Europe/Madrid" });
  const deliveryLabel = meta.deliveryType === "domicilio" ? "🛵 DOMICILIO" : "🏠 RECOGIDA";

  const html = `
<!DOCTYPE html>
<html lang="es">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:16px;background:#111;font-family:'Courier New',monospace;">
  <table width="100%" style="max-width:420px;margin:0 auto;">
    <!-- Header ticket -->
    <tr><td style="background:#8B1A2F;border-radius:8px 8px 0 0;padding:20px;text-align:center;">
      <p style="margin:0;color:#fff;font-size:12px;letter-spacing:.1em;">SABOR KEBAB PIZZERÍA</p>
      <p style="margin:4px 0 0;color:#FFD700;font-size:28px;font-weight:900;letter-spacing:.1em;">#${orderNumber}</p>
      <p style="margin:8px 0 0;color:rgba(255,255,255,.8);font-size:18px;font-weight:700;">${deliveryLabel}</p>
      <p style="margin:6px 0 0;color:rgba(255,255,255,.6);font-size:11px;">${now}</p>
    </td></tr>

    <!-- Cliente -->
    <tr><td style="background:#1F1F1F;padding:16px 20px;border-bottom:2px dashed #333;">
      <p style="margin:0 0 6px;color:#FFD700;font-size:11px;letter-spacing:.1em;text-transform:uppercase;">Cliente</p>
      <p style="margin:0;color:#fff;font-size:16px;font-weight:700;">${esc(meta.customerName)}</p>
      <p style="margin:4px 0 0;color:#9CA3AF;font-size:14px;">📞 ${esc(meta.customerPhone)}</p>
      ${meta.customerEmail ? `<p style="margin:2px 0 0;color:#6B7280;font-size:12px;">✉️ ${esc(meta.customerEmail)}</p>` : ""}
    </td></tr>

    ${meta.deliveryType === "domicilio" ? `
    <!-- Dirección -->
    <tr><td style="background:#1F1F1F;padding:16px 20px;border-bottom:2px dashed #333;">
      <p style="margin:0 0 6px;color:#FFD700;font-size:11px;letter-spacing:.1em;text-transform:uppercase;">Dirección de entrega</p>
      <p style="margin:0;color:#fff;font-size:15px;font-weight:700;">${esc(meta.deliveryAddress)}</p>
      ${meta.deliveryFloor ? `<p style="margin:4px 0 0;color:#9CA3AF;font-size:13px;">${esc(meta.deliveryFloor)}</p>` : ""}
    </td></tr>` : ""}

    <!-- Productos -->
    <tr><td style="background:#1F1F1F;padding:16px 20px;border-bottom:2px dashed #333;">
      <p style="margin:0 0 12px;color:#FFD700;font-size:11px;letter-spacing:.1em;text-transform:uppercase;">Productos</p>
      ${buildCartHtmlRestaurant(meta.cartLines)}
    </td></tr>

    ${meta.orderNote ? `
    <!-- Nota -->
    <tr><td style="background:#2D1F00;padding:14px 20px;border-bottom:2px dashed #333;">
      <p style="margin:0 0 4px;color:#FFD700;font-size:11px;letter-spacing:.1em;text-transform:uppercase;">⚠️ Nota del cliente</p>
      <p style="margin:0;color:#FFF7ED;font-size:14px;">${esc(meta.orderNote)}</p>
    </td></tr>` : ""}

    <!-- Total -->
    <tr><td style="background:#8B1A2F;padding:20px;text-align:center;border-radius:0 0 8px 8px;">
      <p style="margin:0;color:rgba(255,255,255,.7);font-size:12px;text-transform:uppercase;letter-spacing:.08em;">Total cobrado</p>
      <p style="margin:4px 0 0;color:#FFD700;font-size:36px;font-weight:900;">${totalEur.replace(".", ",")} €</p>
    </td></tr>
  </table>
</body>
</html>`;

  await resend.emails.send({
    from:    process.env.FROM_EMAIL,
    to:      process.env.RESTAURANT_EMAIL,
    subject: `🔔 NUEVO PEDIDO #${orderNumber} — ${meta.deliveryType === "domicilio" ? "Domicilio" : "Recogida"} · ${totalEur.replace(".", ",")} €`,
    html,
  });
}

/* ─── Helpers ───────────────────────────────────────────────── */
function esc(str) {
  if (!str) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/* cartLines viene como "2x Dürüm Kebab (Pollo · Picante) | 1x Pizza Kebab" */
function buildCartHtmlClient(cartLines) {
  if (!cartLines) return "<p style='color:#6B7280;font-size:13px;'>Sin detalle disponible</p>";
  return cartLines.split(" | ").map(function (line) {
    var parts = line.match(/^(\d+x .+?)(?:\s*\((.+?)\))?(?:\s*\[Nota: (.+?)\])?$/);
    if (!parts) return `<p style="margin:0 0 8px;font-size:14px;color:#374151;">${esc(line)}</p>`;
    return `
      <div style="margin-bottom:10px;">
        <p style="margin:0;font-size:14px;font-weight:600;color:#111;">${esc(parts[1])}</p>
        ${parts[2] ? `<p style="margin:2px 0 0;font-size:12px;color:#6B7280;">${esc(parts[2])}</p>` : ""}
        ${parts[3] ? `<p style="margin:2px 0 0;font-size:12px;color:#C2410C;font-style:italic;">📝 ${esc(parts[3])}</p>` : ""}
      </div>`;
  }).join("");
}

function buildCartHtmlRestaurant(cartLines) {
  if (!cartLines) return "<p style='color:#6B7280;font-size:13px;'>Sin detalle</p>";
  return cartLines.split(" | ").map(function (line) {
    var parts = line.match(/^(\d+x .+?)(?:\s*\((.+?)\))?(?:\s*\[Nota: (.+?)\])?$/);
    if (!parts) return `<p style="margin:0 0 10px;color:#fff;font-size:15px;">${esc(line)}</p>`;
    return `
      <div style="margin-bottom:14px;border-left:3px solid #8B1A2F;padding-left:12px;">
        <p style="margin:0;color:#fff;font-size:16px;font-weight:700;">${esc(parts[1])}</p>
        ${parts[2] ? `<p style="margin:4px 0 0;color:#9CA3AF;font-size:13px;">→ ${esc(parts[2])}</p>` : ""}
        ${parts[3] ? `<p style="margin:4px 0 0;color:#FFD700;font-size:13px;">⚠️ ${esc(parts[3])}</p>` : ""}
      </div>`;
  }).join("");
}
