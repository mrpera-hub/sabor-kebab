/* ─────────────────────────────────────────────────────────────
   /api/create-payment
   Recibe el carrito + datos del cliente, crea un PaymentIntent
   en Stripe y devuelve el client_secret al frontend.
───────────────────────────────────────────────────────────── */
const Stripe = require("stripe");

const stripe = Stripe(process.env.STRIPE_SECRET_KEY);

module.exports = async function handler(req, res) {
  /* Solo POST */
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Método no permitido" });
  }

  try {
    const { cart, customer, delivery } = req.body;

    /* Validación básica */
    if (!cart || !Array.isArray(cart) || cart.length === 0) {
      return res.status(400).json({ error: "El carrito está vacío" });
    }
    if (!customer || !customer.name || !customer.phone) {
      return res.status(400).json({ error: "Faltan datos del cliente" });
    }
    if (!delivery || !delivery.type) {
      return res.status(400).json({ error: "Falta el tipo de entrega" });
    }

    /* Calcular total en céntimos desde el carrito (fuente de verdad) */
    const totalCents = Math.round(
      cart.reduce(function (sum, item) {
        return sum + item.price * item.qty;
      }, 0) * 100
    );

    if (totalCents < 100) {
      return res.status(400).json({ error: "El importe mínimo es 1,00 €" });
    }

    /* Resumen del carrito para los metadatos de Stripe */
    const cartLines = cart
      .map(function (item) {
        var line = item.qty + "x " + item.name;
        if (item.configSummary) line += " (" + item.configSummary + ")";
        if (item.note) line += " [Nota: " + item.note + "]";
        return line;
      })
      .join(" | ");

    /* Crear PaymentIntent */
    const paymentIntent = await stripe.paymentIntents.create({
      amount: totalCents,
      currency: "eur",
      automatic_payment_methods: { enabled: true },
      /* Metadatos — llegan al webhook para generar el ticket */
      metadata: {
        customerName:    customer.name,
        customerPhone:   customer.phone,
        customerEmail:   customer.email || "",
        deliveryType:    delivery.type,       /* "recogida" | "domicilio" */
        deliveryAddress: delivery.address || "",
        deliveryFloor:   delivery.floor   || "",
        orderNote:       delivery.note    || "",
        cartLines:       cartLines.substring(0, 500), /* límite de metadatos Stripe */
        totalEur:        (totalCents / 100).toFixed(2),
      },
    });

    /* Número de pedido legible (últimos 8 chars del PI id) */
    const orderNumber = paymentIntent.id.slice(-8).toUpperCase();

    return res.status(200).json({
      clientSecret: paymentIntent.client_secret,
      orderNumber:  orderNumber,
    });

  } catch (err) {
    console.error("[create-payment]", err.message);
    return res.status(500).json({ error: "Error interno al crear el pago" });
  }
};
