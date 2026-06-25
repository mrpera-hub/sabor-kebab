/*
  Sabor Kebab Pizzería — Serverless Payment Function
  ═══════════════════════════════════════════════════
  DEPLOYMENT: This file is NOT served statically.
  Deploy to one of:
    • Vercel Functions  → /api/create-payment-intent.js  (works as-is)
    • Netlify Functions → /netlify/functions/create-payment-intent.js
    • Cloudflare Workers → adapt to fetch event syntax

  ENVIRONMENT VARIABLES (set in Vercel/Netlify dashboard, NEVER in client code):
    STRIPE_SECRET_KEY   → sk_live_...  (from Stripe Dashboard)
    ALLOWED_ORIGIN      → https://www.saborkebabpizzeria.com

  STRIPE DASHBOARD SETUP:
    1. Create account at stripe.com
    2. Get publishable key (pk_live_...) → paste into lib/manifest.js STRIPE_PUBLIC_KEY
    3. Get secret key (sk_live_...)      → add as env var STRIPE_SECRET_KEY (never client-side)
    4. Enable "Stripe Checkout" or "Payment Intents" in your dashboard
    5. Set success_url and cancel_url to your domain
*/

const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);

const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || "https://www.saborkebabpizzeria.com";

const corsHeaders = {
  "Access-Control-Allow-Origin":  ALLOWED_ORIGIN,
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

module.exports = async function handler(req, res) {
  /* Preflight */
  if (req.method === "OPTIONS") {
    return res.status(200).set(corsHeaders).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  Object.entries(corsHeaders).forEach(([k, v]) => res.setHeader(k, v));

  try {
    const { amount, currency = "eur", items, customer, delivery } = req.body;

    if (!amount || amount < 100) {
      return res.status(400).json({ error: "Importe inválido" });
    }

    /* Build line items for Stripe Checkout */
    const lineItems = (items || []).map(function (item) {
      return {
        price_data: {
          currency: currency,
          product_data: {
            name: item.name + (item.variant ? " (" + item.variant + ")" : ""),
          },
          unit_amount: Math.round(item.price * 100),
        },
        quantity: item.qty,
      };
    });

    /* Create Stripe Checkout Session */
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: lineItems,
      mode: "payment",
      success_url: ALLOWED_ORIGIN + "/?success=1&session_id={CHECKOUT_SESSION_ID}",
      cancel_url:  ALLOWED_ORIGIN + "/?cancelled=1",
      locale: "es",
      metadata: {
        customer_name:  customer?.name  || "",
        customer_phone: customer?.phone || "",
        delivery_type:  delivery?.type  || "pickup",
        delivery_addr:  delivery?.address || "",
        delivery_zone:  delivery?.zone  || "",
        notes:          customer?.notes || "",
      },
    });

    return res.status(200).json({ url: session.url, sessionId: session.id });

  } catch (err) {
    console.error("[create-payment-intent]", err.message);
    return res.status(500).json({ error: err.message || "Error interno del servidor" });
  }
};
