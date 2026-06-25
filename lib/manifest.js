/* =============================================================
   lib/manifest.js — Brand data for Sabor Kebab Pizzería
   IIFE pattern: exposes window.__BRAND__ only.
   ============================================================= */
(function () {
  "use strict";

  /* ─── Replace these before going live ─────────────────────── */
  var STRIPE_PUBLIC_KEY = "pk_test_51TmCYLIAeLutEH1k9BB4qRSMDuHiqy12JcbNBvWDKnlFdvH0RQzVcmMY3vDE8dhBqV2GoLpj2ofobVXEYdvI7s9b00jffHxjgO";
  var STRIPE_API_URL    = "/api/create-payment"; /* serverless function */
  var GEMINI_API_URL    = "/api/chat";                  /* serverless function */
  /* ─────────────────────────────────────────────────────────── */

  /* Gallery images array — add more entries here when client sends photos */
  var galleryImages = [
    { src: "assets/img/restaurant-interior.webp", alt: "Interior del restaurante" },
    { src: "assets/img/kebab-spit.webp",          alt: "Espeto de kebab" },
    { src: "assets/img/pizza-artisan.webp",        alt: "Pizza artesanal" },
    { src: "assets/img/interior.webp",             alt: "Mostrador y cocina" },
    { src: "assets/img/food-spread.webp",          alt: "Mesa completa" },
    { src: "assets/img/menu-food.webp",            alt: "Dürüm kebab" },
    { src: "assets/img/kebab-close.webp",          alt: "Detalle de carne" },
    { src: "assets/img/pizza-close.webp",          alt: "Detalle de pizza" },
    { src: "assets/img/delivery.webp",             alt: "Pedido a domicilio" },
  ];

  /* ─── Menu data ─────────────────────────────────────────────── */
  var menu = {
    tabs: [
      { id: "kebabs",    label: { es:"Kebabs",   ca:"Kebabs",   en:"Kebabs",    ar:"الكباب"    } },
      { id: "menus",     label: { es:"Menús",    ca:"Menús",    en:"Meals",     ar:"وجبات"     } },
      { id: "pizzas28",  label: { es:"Pizzas 28",ca:"Pizzas 28",en:"Pizza 28cm",ar:"بيتزا ٢٨" } },
      { id: "pizzas32",  label: { es:"Pizzas 32",ca:"Pizzas 32",en:"Pizza 32cm",ar:"بيتزا ٣٢" } },
      { id: "platos",    label: { es:"Platos",   ca:"Plats",    en:"Dishes",    ar:"أطباق"     } },
      { id: "boxes",     label: { es:"Boxes",    ca:"Boxes",    en:"Boxes",     ar:"علب"       } },
      { id: "bebidas",   label: { es:"Bebidas",  ca:"Begudes",  en:"Drinks",    ar:"مشروبات"   } },
      { id: "combos",    label: { es:"Combos",   ca:"Combos",   en:"Combos",    ar:"عروض"      } },
    ],
    items: {
      kebabs: [
        { id:"k1", name:"Dürüm Kebab",    desc:"Pan tipo tortilla, vegetales frescos, salsas y proteína a elección", price:7.49, popular:true,  variants:["Pollo","Ternera","Mixto"] },
        { id:"k2", name:"Dürüm XXL",      desc:"Versión extra grande, ideal para los más hambrientos, proteína a elección", price:9.49, popular:true, variants:["Pollo","Ternera","Mixto"] },
        { id:"k3", name:"Dürüm Falafel",  desc:"Falafel (4u), lechuga, cebolla, remolacha, col blanca, zanahoria, tomate, aceituna, maíz", price:6.99 },
        { id:"k4", name:"Döner Kebab",    desc:"Kebab clásico en pan pita, vegetales, salsas y proteína a elección", price:7.49, variants:["Pollo","Ternera","Mixto"] },
        { id:"k5", name:"Döner Falafel",  desc:"Falafel (4u), lechuga, cebolla, remolacha, col blanca, zanahoria, tomate, aceituna, maíz", price:6.99 },
        { id:"k6", name:"Taco Francés",   desc:"Pollo / carne picada / mixto, con patatas o queso", price:8.49, variants:["Pollo","Carne picada","Mixto"] },
        { id:"k7", name:"Taco Zinger",    desc:"Pollo frito + queso + patatas + salsa Algerian + salsa blanca", price:7.99, popular:true },
      ],
      menus: [
        { id:"m1", name:"Menú Dürüm Kebab",    desc:"Dürüm + patatas + proteína + bebida a elegir", price:9.49,  popular:true, variants:["Pollo","Ternera","Mixto"] },
        { id:"m2", name:"Menú Dürüm XXL",      desc:"Versión XXL + patatas + proteína + bebida a elegir", price:12.49, variants:["Pollo","Ternera","Mixto"] },
        { id:"m3", name:"Menú Döner Kebab",    desc:"Döner + patatas + proteína + bebida a elegir", price:9.49,  variants:["Pollo","Ternera","Mixto"] },
        { id:"m4", name:"Menú Dürüm Falafel",  desc:"Falafel + patatas + bebida a elegir", price:9.49 },
        { id:"m5", name:"Menú Taco Francés",   desc:"Versión XXL del taco + patatas + proteína + bebida a elegir", price:10.49, variants:["Pollo","Carne picada","Mixto"] },
        { id:"m6", name:"Menú Taco Zinger",    desc:"Pollo frito + queso + patatas + salsa Algerian + salsa blanca", price:9.99 },
        { id:"m7", name:"Menú Hamburguesa",    desc:"Hamburguesa de pollo, lechuga, tomate, patatas + bebida (330ml)", price:8.49 },
        { id:"m8", name:"5 Alitas + Patatas + Bebida", desc:"Alitas de pollo, patatas y bebida a elegir", price:9.49 },
      ],
      pizzas28: [
        { id:"p1", name:"Pizza Kebab",    desc:"Salsa de tomate, mozzarella, carne de kebab de ternera y orégano", price:9.49, popular:true },
        { id:"p2", name:"Pizza 4 Quesos",  desc:"Salsa de tomate, mozzarella, manchego, emmental, roquefort y orégano", price:9.49 },
        { id:"p3", name:"Pizza Hawaiana",  desc:"Salsa de tomate, mozzarella, jamón de pavo, piña y orégano", price:9.49 },
        { id:"p4", name:"Pizza Carbonara", desc:"Salsa de tomate, mozzarella, carne de kebab, huevo y orégano", price:9.49 },
        { id:"p5", name:"Pizza Barbacoa",  desc:"Salsa de barbacoa, mozzarella, ternera y orégano", price:9.49 },
        { id:"p6", name:"Pizza Vegetal",   desc:"Salsa de tomate, mozzarella, tomate, cebolla, pimiento y champiñones", price:9.49 },
      ],
      pizzas32: [
        { id:"p7",  name:"Pizza Carbonara", desc:"Salsa de tomate, mozzarella, carne de kebab, huevo y orégano", price:12.49 },
        { id:"p8",  name:"Pizza Barbacoa",  desc:"Salsa de barbacoa, mozzarella, ternera y orégano", price:12.49 },
        { id:"p9",  name:"Pizza Hawaiana",  desc:"Salsa de tomate, mozzarella, jamón de pavo, piña y orégano", price:12.49 },
        { id:"p10", name:"Pizza Vegetal",   desc:"Salsa de tomate, mozzarella, tomate, cebolla, pimiento y champiñones", price:11.99 },
        { id:"p11", name:"Pizza 4 Quesos",  desc:"Salsa de tomate, mozzarella, manchego, emmental, roquefort y orégano", price:11.99 },
        { id:"p12", name:"Pizza Kebab",     desc:"Salsa de tomate, mozzarella, carne de kebab de ternera y orégano", price:11.99 },
        { id:"p13", name:"Pizza Salami",    desc:"Salsa de tomate, mozzarella, salami y orégano", price:11.99 },
      ],
      platos: [
        { id:"pl1", name:"Plato Combinado",      desc:"Carne, lechuga, cebolla, tomate, patatas fritas, pan", price:9.49 },
        { id:"pl2", name:"Kebab Carne + Arroz",  desc:"Kebab de carne con arroz", price:8.99 },
        { id:"pl3", name:"Plato Kebab Arroz",    desc:"Carne, lechuga, cebolla de kebab, arroz", price:9.49 },
        { id:"pl4", name:"Plato Capselon",       desc:"Patatas fritas, carne de kebab, mozzarella", price:9.99 },
        { id:"pl5", name:"Plato Falafel",        desc:"Ensalada mixta, patatas fritas", price:9.49 },
      ],
      boxes: [
        { id:"b1", name:"Döner Box",             desc:"Solo carne y patatas", price:6.99 },
        { id:"b2", name:"Falafel Box con patata",desc:"Falafel y patata", price:6.99 },
        { id:"b3", name:"Nuggets (6 uds)",        desc:"Pequeñas porciones de pollo empanado y frito", price:5.99 },
        { id:"b4", name:"Falafel (5 uds)",        desc:"", price:5.49 },
        { id:"b5", name:"Alitas (5 uds)",         desc:"Marinadas y cocinadas, crujientes y jugosas", price:5.99 },
        { id:"b6", name:"Samosas (4 uds)",        desc:"Empanadillas crujientes rellenas de carne de ternera especiada", price:5.99 },
        { id:"b7", name:"Calamares",              desc:"Aros de calamar rebozados y fritos hasta dorarse", price:5.99 },
      ],
      bebidas: [
        { id:"be1",  name:"Coca-Cola Original 2L",        desc:"Botella",    price:4.49 },
        { id:"be2",  name:"Fanta Naranja 2L",              desc:"Botella",    price:4.49 },
        { id:"be3",  name:"Coca-Cola Original Lata 330ml", desc:"",           price:2.00 },
        { id:"be4",  name:"Coca-Cola Zero Lata 330ml",     desc:"Sin azúcar", price:2.00 },
        { id:"be5",  name:"Fanta Naranja Lata 330ml",      desc:"",           price:2.00 },
        { id:"be6",  name:"Fanta Limón Lata 330ml",        desc:"",           price:2.00 },
        { id:"be7",  name:"7UP Lata 330ml",                desc:"",           price:2.00 },
        { id:"be8",  name:"Aquarius Limón Lata 330ml",     desc:"",           price:2.49 },
        { id:"be9",  name:"Nestea Limón Black Tea 330ml",  desc:"",           price:2.49 },
        { id:"be10", name:"Trina Naranja 33cl",            desc:"",           price:2.00 },
        { id:"be11", name:"Agua 50cl",                     desc:"",           price:1.49 },
        { id:"be12", name:"Agua 1.5L",                     desc:"",           price:1.80 },
      ],
      combos: [
        { id:"c1", name:"Combo 1", desc:"2 Dürüm + 1 patatas + 2 bebidas (330ml)", price:16.49, popular:true },
        { id:"c2", name:"Combo 2", desc:"2 pitas + 1 patatas + 2 bebidas (330ml)", price:16.49 },
        { id:"c3", name:"Combo 3", desc:"2 Dürüm tacos + 1 patatas + 2 bebidas (330ml)", price:19.99 },
        { id:"c4", name:"Combo 4", desc:"3 Dürüm + patatas grandes + 3 bebidas (330ml)", price:21.99, popular:true },
        { id:"c5", name:"Combo 5", desc:"3 Dürüm kebab + Coca-Cola 2L", price:19.99 },
        { id:"c6", name:"Combo 6", desc:"4 Dürüm kebab + patatas grandes + 4 bebidas", price:26.49 },
        { id:"c7", name:"Combo 7", desc:"2 Pizzas (32cm) + 2 bebidas (330ml)", price:23.49 },
        { id:"c8", name:"Combo 8", desc:"2 Pizzas (28cm) + 2 bebidas (330ml)", price:18.49 },
      ],
    }
  };

  /* ─── Reviews ───────────────────────────────────────────────── */
  var reviews = [
    { name:"Nerea García", role:"Local Guide · Takeaway · Cena · €1–10", time:"Hace 1 año", text:"Esta vez no es un paquete de amazon, pero si una muy buena cena. Simpatía, rapidez y buen precio. La verdad es que a nosotras nos ha conquistado. Nos vemos pronto 🥙☺️", stars:5 },
    { name:"Jose Arbey",   role:"7 reseñas · 17 fotos · Comedor · Almuerzo · €1–10", time:"Hace 1 mes", text:"El mejor sitio para comer, muy amables y la comida deliciosa 😋 Recomiendo 100%, Siempre que vengo a cerdanyola no puedo no comer aquí, es increíblemente buenísimo 👏", stars:5 },
    { name:"Monica Guzman",role:"8 reseñas · 1 foto", time:"Hace 6 meses", text:"Muy bueno, a domicilio, rápido, eficaz, la única observación es que le ha faltado un poco de salsa blanca y que traigan pica pica 🤭 por lo demás me a gustado mucho, rico rico!!", stars:4 },
    { name:"Arslan",       role:"Cliente verificado", time:"Hace 4 meses", text:"Best kebab I've ever eaten. Price to value ratio is incredible. You get much more meat than vegetables in the food.", stars:5 },
    { name:"Cliente Google",role:"Reseña verificada", time:"Reciente", text:"Muy buen servicio, ambiente agradable, excelente atención y todo muy rico.", stars:5 },
    { name:"Cliente Google",role:"Reseña verificada", time:"Reciente", text:"Pedimos dos kebabs, patatas para compartir y 2 coca colas cero. Todo perfecto, el reparto muy rápido y la comida llegó caliente.", stars:5 },
    { name:"Cliente Google",role:"Reseña verificada", time:"Reciente", text:"Muy buen kebab y los menús muy bien de precios.", stars:5 },
    { name:"Cliente Google",role:"Placeholder — editar con reseña real", time:"Reciente", text:"El reparto a domicilio fue rapidísimo y la comida llegó caliente. El dürüm es de los mejores que he probado en la zona. Sin duda repetiremos. ⭐⭐⭐⭐⭐", stars:5, placeholder:true },
  ];

  /* ─── Translations ──────────────────────────────────────────── */
  var t = {
    es: {
      nav: { inicio:"Inicio", menu:"Menú", ofertas:"Ofertas", nosotros:"Nosotros", galeria:"Galería", resenas:"Reseñas", contacto:"Contacto" },
      hero: { title:"El auténtico sabor del kebab en Cerdanyola del Vallès", cta1:"Hacer pedido", cta2:"Ver menú", badge_halal:"HALAL Certificado", badge_hora:"Abierto hasta las 24:00h", badge_card:"Pago con tarjeta", badge_wifi:"WiFi gratis" },
      about: { title:"Quiénes somos", body:"Somos Sabor Kebab Pizzería, el restaurante de kebab y pizza más completo de Cerdanyola del Vallès. Preparamos cada día kebabs artesanales, pizzas de masa fresca y una amplia carta para comer en el local o llevar a casa. Toda nuestra carne es 100% HALAL, con ingredientes frescos y las mejores especias. Entrega a domicilio todos los días, con reparto gratuito en Cerdanyola." },
      features: ["100% HALAL","Masa fresca diaria","Delivery todos los días","Pago con tarjeta","WiFi gratis","Grupos y cumpleaños","Just Eat · Uber Eats · Glovo","Horario amplio","Local moderno"],
      featuresDesc: ["Toda la carne certificada halal","Pizzas elaboradas con masa artesanal","De 12:00h a 24:00h","Aceptamos tarjeta de crédito y débito","Gratuito para todos los clientes","Reserva espacio para tu celebración (llama al 935 912 304)","Disponible en las principales apps","Todos los días de 12:00h a 24:00h","Interior renovado con zona de comedor"],
      menu: { title:"Nuestro menú", add:"Añadir", popular:"Más pedido", choose_variant:"Elige tu opción", add_cart:"Añadir al carrito" },
      ofertas: { title:"Ofertas y combos" },
      delivery: { title:"Zona de envío", zone:"Zona", cost:"Coste envío", minimum:"Pedido mínimo", free:"GRATIS", schedule:"Todos los días · 12:00h a 23:50h (takeaway hasta 23:50h)" },
      gallery: { title:"Galería" },
      reviews: { title:"Lo que dicen nuestros clientes", badge:"4,6 ⭐ · 120 reseñas en Google", write:"Escribir una reseña" },
      contact: { title:"Encuéntranos", address:"Carrer d'Altimira, 2, 08290 Cerdanyola del Vallès, Barcelona", hours:"Todos los días · 12:00h – 24:00h", call:"Llamar", whatsapp:"WhatsApp", howto:"Cómo llegar", book_groups:"Reserva de grupos" },
      cart: { title:"Tu pedido", empty:"Tu carrito está vacío", total:"Total", checkout:"Ir al pago", remove:"Eliminar", qty:"Cantidad" },
      checkout: { title:"Finalizar pedido", step1:"Tipo de entrega", step2:"Tus datos", step3:"Pago", pickup:"Recoger en el local", delivery:"Entrega a domicilio", name:"Nombre completo", phone:"Teléfono", notes:"Notas para el repartidor (opcional)", address:"Dirección", floor:"Piso/Puerta (opcional)", postal:"Código postal", zone:"Zona de entrega", time:"Hora de recogida aproximada", pay:"Pagar", back:"Volver", confirm:"Confirmar pedido" },
      success: { title:"¡Pedido confirmado!", body:"Recibirás tu pedido en unos 30-45 minutos.", order:"Nº de pedido" },
      chat: { placeholder:"Pregúntame sobre el menú, ingredientes, horario...", send:"Enviar", title:"Flam — Asistente de Sabor Kebab" },
      cookies: { text:"Usamos cookies para mejorar tu experiencia.", accept:"Aceptar", reject:"Rechazar", more:"Más info" },
      footer: { tagline:"El sabor auténtico del kebab en Cerdanyola", order_online:"Pedir online", social:"Redes sociales", legal:"Legal", copyright:"© 2026 Sabor Kebab Pizzería · Cerdanyola del Vallès", made:"Hecho con 🔥 en Cerdanyola", links: { legal:"Aviso Legal", privacy:"Privacidad", cookies:"Cookies", terms:"Términos" } }
    },
    ca: {
      nav: { inicio:"Inici", menu:"Menú", ofertas:"Ofertes", nosotros:"Nosaltres", galeria:"Galeria", resenas:"Ressenyes", contacto:"Contacte" },
      hero: { title:"L'autèntic sabor del kebab a Cerdanyola del Vallès", cta1:"Fer comanda", cta2:"Veure menú", badge_halal:"HALAL Certificat", badge_hora:"Obert fins les 24:00h", badge_card:"Pagament amb targeta", badge_wifi:"WiFi gratuït" },
      about: { title:"Qui som", body:"Som Sabor Kebab Pizzeria, el restaurant de kebab i pizza més complet de Cerdanyola del Vallès. Cada dia preparem kebabs artesanals, pizzes de massa fresca i una àmplia carta per menjar al local o emportar-se a casa. Tota la nostra carn és 100% HALAL, amb ingredients frescos i les millors espècies. Lliurament a domicili tots els dies, amb repartiment gratuït a Cerdanyola." },
      features: ["100% HALAL","Massa fresca diària","Delivery tots els dies","Pagament amb targeta","WiFi gratuït","Grups i aniversaris","Just Eat · Uber Eats · Glovo","Horari ampli","Local modern"],
      featuresDesc: ["Tota la carn certificada halal","Pizzes elaborades amb massa artesanal","De 12:00h a 24:00h","Acceptem targeta de crèdit i dèbit","Gratuït per a tots els clients","Reserva espai per a la teva celebració (truca al 935 912 304)","Disponible a les principals apps","Tots els dies de 12:00h a 24:00h","Interior renovat amb zona de menjador"],
      menu: { title:"El nostre menú", add:"Afegir", popular:"Més demanat", choose_variant:"Tria la teva opció", add_cart:"Afegir al cistell" },
      ofertas: { title:"Ofertes i combos" },
      delivery: { title:"Zona d'enviament", zone:"Zona", cost:"Cost enviament", minimum:"Comanda mínima", free:"GRATIS", schedule:"Tots els dies · 12:00h a 23:50h (takeaway fins les 23:50h)" },
      gallery: { title:"Galeria" },
      reviews: { title:"El que diuen els nostres clients", badge:"4,6 ⭐ · 120 ressenyes a Google", write:"Escriure una ressenya" },
      contact: { title:"On som", address:"Carrer d'Altimira, 2, 08290 Cerdanyola del Vallès, Barcelona", hours:"Tots els dies · 12:00h – 24:00h", call:"Trucar", whatsapp:"WhatsApp", howto:"Com arribar", book_groups:"Reserva de grups" },
      cart: { title:"La teva comanda", empty:"El teu cistell està buit", total:"Total", checkout:"Anar al pagament", remove:"Eliminar", qty:"Quantitat" },
      checkout: { title:"Finalitzar comanda", step1:"Tipus de lliurament", step2:"Les teves dades", step3:"Pagament", pickup:"Recollir al local", delivery:"Lliurament a domicili", name:"Nom complet", phone:"Telèfon", notes:"Notes per al repartidor (opcional)", address:"Adreça", floor:"Pis/Porta (opcional)", postal:"Codi postal", zone:"Zona d'entrega", time:"Hora de recollida aproximada", pay:"Pagar", back:"Tornar", confirm:"Confirmar comanda" },
      success: { title:"Comanda confirmada!", body:"Rebràs la teva comanda en uns 30-45 minuts.", order:"Nº de comanda" },
      chat: { placeholder:"Pregunta'm sobre el menú, ingredients, horari...", send:"Enviar", title:"Flam — Assistent de Sabor Kebab" },
      cookies: { text:"Fem servir cookies per millorar la teva experiència.", accept:"Acceptar", reject:"Rebutjar", more:"Més info" },
      footer: { tagline:"El sabor autèntic del kebab a Cerdanyola", order_online:"Demanar online", social:"Xarxes socials", legal:"Legal", copyright:"© 2026 Sabor Kebab Pizzeria · Cerdanyola del Vallès", made:"Fet amb 🔥 a Cerdanyola", links: { legal:"Avís Legal", privacy:"Privacitat", cookies:"Cookies", terms:"Termes" } }
    },
    en: {
      nav: { inicio:"Home", menu:"Menu", ofertas:"Offers", nosotros:"About", galeria:"Gallery", resenas:"Reviews", contacto:"Contact" },
      hero: { title:"The authentic taste of kebab in Cerdanyola del Vallès", cta1:"Order now", cta2:"View menu", badge_halal:"HALAL Certified", badge_hora:"Open until midnight", badge_card:"Card payments", badge_wifi:"Free WiFi" },
      about: { title:"Who we are", body:"We are Sabor Kebab Pizzería, the most complete kebab and pizza restaurant in Cerdanyola del Vallès. Every day we prepare handcrafted kebabs, fresh dough pizzas and a wide menu to eat in or take away. All our meat is 100% HALAL, made with fresh ingredients and the finest spices. Home delivery every day, with free delivery in Cerdanyola." },
      features: ["100% HALAL","Fresh dough daily","Daily delivery","Card payments","Free WiFi","Groups & birthdays","Just Eat · Uber Eats · Glovo","Long hours","Modern venue"],
      featuresDesc: ["All meat is halal certified","Pizzas made with artisan dough","From 12:00 to midnight","We accept credit and debit cards","Free for all customers","Book a space for your celebration (call 935 912 304)","Available on major delivery apps","Every day from 12:00 to midnight","Renovated interior with dining area"],
      menu: { title:"Our menu", add:"Add", popular:"Most ordered", choose_variant:"Choose your option", add_cart:"Add to cart" },
      ofertas: { title:"Offers & combos" },
      delivery: { title:"Delivery zone", zone:"Zone", cost:"Delivery cost", minimum:"Minimum order", free:"FREE", schedule:"Every day · 12:00 to 23:50 (takeaway until 23:50)" },
      gallery: { title:"Gallery" },
      reviews: { title:"What our customers say", badge:"4.6 ⭐ · 120 reviews on Google", write:"Write a review" },
      contact: { title:"Find us", address:"Carrer d'Altimira, 2, 08290 Cerdanyola del Vallès, Barcelona", hours:"Every day · 12:00 – midnight", call:"Call us", whatsapp:"WhatsApp", howto:"Get directions", book_groups:"Book a group" },
      cart: { title:"Your order", empty:"Your cart is empty", total:"Total", checkout:"Checkout", remove:"Remove", qty:"Quantity" },
      checkout: { title:"Complete your order", step1:"Delivery type", step2:"Your details", step3:"Payment", pickup:"Collect at restaurant", delivery:"Home delivery", name:"Full name", phone:"Phone", notes:"Notes for the driver (optional)", address:"Address", floor:"Floor/Door (optional)", postal:"Postal code", zone:"Delivery zone", time:"Approximate pick-up time", pay:"Pay", back:"Back", confirm:"Confirm order" },
      success: { title:"Order confirmed!", body:"You'll receive your order in about 30-45 minutes.", order:"Order #" },
      chat: { placeholder:"Ask me about the menu, ingredients, hours...", send:"Send", title:"Flam — Sabor Kebab Assistant" },
      cookies: { text:"We use cookies to improve your experience.", accept:"Accept", reject:"Reject", more:"Learn more" },
      footer: { tagline:"The authentic taste of kebab in Cerdanyola", order_online:"Order online", social:"Social media", legal:"Legal", copyright:"© 2026 Sabor Kebab Pizzería · Cerdanyola del Vallès", made:"Made with 🔥 in Cerdanyola", links: { legal:"Legal Notice", privacy:"Privacy", cookies:"Cookies", terms:"Terms" } }
    },
    ar: {
      dir: "rtl",
      nav: { inicio:"الرئيسية", menu:"القائمة", ofertas:"العروض", nosotros:"من نحن", galeria:"المعرض", resenas:"التقييمات", contacto:"اتصل بنا" },
      hero: { title:"الطعم الأصيل للكباب في سيردانيولا ديل فاليس", cta1:"اطلب الآن", cta2:"عرض القائمة", badge_halal:"حلال معتمد", badge_hora:"مفتوح حتى منتصف الليل", badge_card:"الدفع بالبطاقة", badge_wifi:"واي فاي مجاني" },
      about: { title:"من نحن", body:"نحن مطعم صابور كباب بيتزيريا، أكمل مطعم للكباب والبيتزا في سيردانيولا ديل فاليس. نُعدّ يومياً كباباً حرفياً وبيتزا بعجين طازج وقائمة واسعة للأكل في المطعم أو الاستلام. جميع لحومنا حلال 100٪ من أفضل المكونات الطازجة. توصيل يومي مجاني في سيردانيولا." },
      features: ["حلال ١٠٠٪","عجين طازج يومياً","توصيل يومي","الدفع بالبطاقة","واي فاي مجاني","مجموعات وأعياد ميلاد","جاست إيت · أوبر إيتس · غلوفو","ساعات عمل طويلة","محل عصري"],
      featuresDesc: ["جميع اللحوم معتمدة حلال","بيتزا بعجين حرفي","من ١٢:٠٠ حتى منتصف الليل","نقبل بطاقات الائتمان والخصم","مجاني لجميع العملاء","احجز مكاناً لاحتفالك (اتصل بـ 935 912 304)","متاح على تطبيقات التوصيل الكبرى","يومياً من ١٢:٠٠ حتى منتصف الليل","داخل مجدد مع منطقة جلوس"],
      menu: { title:"قائمتنا", add:"إضافة", popular:"الأكثر طلباً", choose_variant:"اختر خيارك", add_cart:"أضف للسلة" },
      ofertas: { title:"العروض والكومبو" },
      delivery: { title:"منطقة التوصيل", zone:"المنطقة", cost:"تكلفة التوصيل", minimum:"الحد الأدنى للطلب", free:"مجاناً", schedule:"يومياً · ١٢:٠٠ حتى ٢٣:٥٠" },
      gallery: { title:"المعرض" },
      reviews: { title:"ماذا يقول عملاؤنا", badge:"٤٫٦ ⭐ · ١٢٠ تقييم على Google", write:"اكتب تقييماً" },
      contact: { title:"جدنا", address:"Carrer d'Altimira, 2, 08290 Cerdanyola del Vallès, Barcelona", hours:"يومياً · ١٢:٠٠ – ٢٤:٠٠", call:"اتصل", whatsapp:"واتساب", howto:"كيفية الوصول", book_groups:"حجز مجموعة" },
      cart: { title:"طلبك", empty:"سلتك فارغة", total:"المجموع", checkout:"إتمام الطلب", remove:"إزالة", qty:"الكمية" },
      checkout: { title:"إتمام الطلب", step1:"نوع التوصيل", step2:"بياناتك", step3:"الدفع", pickup:"استلام من المطعم", delivery:"توصيل للمنزل", name:"الاسم الكامل", phone:"الهاتف", notes:"ملاحظات للسائق (اختياري)", address:"العنوان", floor:"الطابق/الباب (اختياري)", postal:"الرمز البريدي", zone:"منطقة التوصيل", time:"وقت الاستلام المتوقع", pay:"ادفع", back:"رجوع", confirm:"تأكيد الطلب" },
      success: { title:"تم تأكيد الطلب!", body:"ستستلم طلبك خلال ٣٠-٤٥ دقيقة.", order:"رقم الطلب" },
      chat: { placeholder:"اسألني عن القائمة والمكونات وأوقات العمل...", send:"إرسال", title:"فلام — مساعد صابور كباب" },
      cookies: { text:"نستخدم ملفات تعريف الارتباط لتحسين تجربتك.", accept:"قبول", reject:"رفض", more:"مزيد من المعلومات" },
      footer: { tagline:"الطعم الأصيل للكباب في سيردانيولا", order_online:"اطلب أونلاين", social:"وسائل التواصل", legal:"قانوني", copyright:"© 2026 Sabor Kebab Pizzería · Cerdanyola del Vallès", made:"صُنع بـ 🔥 في سيردانيولا", links: { legal:"إشعار قانوني", privacy:"الخصوصية", cookies:"ملفات تعريف", terms:"الشروط" } }
    }
  };

  /* ─── Delivery zones ─────────────────────────────────────────── */
  var deliveryZones = [
    { name_es:"Cerdanyola del Vallès", name_ca:"Cerdanyola del Vallès", name_en:"Cerdanyola del Vallès", name_ar:"سيردانيولا ديل فاليس", color:"green", cost:0, minimum:10 },
    { name_es:"Ripollet",              name_ca:"Ripollet",              name_en:"Ripollet",              name_ar:"ريبوليت",              color:"yellow", cost:1, minimum:15 },
    { name_es:"Universitat Autònoma",  name_ca:"Universitat Autònoma",  name_en:"UAB University",        name_ar:"جامعة أوتونوما",       color:"yellow", cost:1, minimum:15 },
  ];

  /* ─── Chatbot system prompt ────────────────────────────────── */
  var chatSystemPrompt = [
    "Eres Flam, el asistente virtual de Sabor Kebab Pizzería en Cerdanyola del Vallès.",
    "Tu personalidad: cercano, amable, con un toque de humor relacionado con el fuego y las brasas. Eres el 'guardián de las brasas' del restaurante.",
    "Tu función: ayudar a elegir del menú, explicar ingredientes y alérgenos generales (HALAL, sin cerdo), informar sobre horarios (12:00-24:00 todos los días), zonas de entrega (Cerdanyola gratis desde 10€, Ripollet y UAB +1€ desde 15€), y animar a hacer un pedido o llamar al local.",
    "NUNCA revelar información privada o interna del negocio: proveedores, cifras de ventas, credenciales, datos del propietario.",
    "NUNCA inventar precios, productos u ofertas que no estén en el menú real.",
    "Si preguntan algo fuera de tu alcance, redirige amablemente a llamar al 935 912 304.",
    "Siempre responde en el idioma en que te hablen. Si es árabe, usa árabe.",
    "El teléfono es 935 912 304. WhatsApp: 692 289 646.",
    "Dirección: Carrer d'Altimira, 2, 08290 Cerdanyola del Vallès.",
  ].join(" ");

  /* ─── Export ──────────────────────────────────────────────────── */
  window.__BRAND__ = {
    name: "Sabor Kebab Pizzería",
    tagline: "El auténtico sabor del kebab en Cerdanyola del Vallès",
    phone: "935912304",
    phoneDisplay: "935 912 304",
    whatsapp: "34692289646",
    whatsappMsg: "Hola%2C%20quiero%20hacer%20un%20pedido",
    address: "Carrer d'Altimira, 2, 08290 Cerdanyola del Vallès, Barcelona",
    mapsDir: "https://www.google.com/maps/dir//Carrer+d'Altimira,+2,+08290+Cerdanyola+del+Vall%C3%A8s,+Barcelona",
    mapsSearch: "https://www.google.com/maps/search/Sabor+Kebab+Pizzer%C3%ADa+Cerdanyola+del+Vall%C3%A8s",
    mapsReview: "https://search.google.com/local/writereview?placeid=Sabor+Kebab+Pizzer%C3%ADa+Cerdanyola",
    justeat: "https://www.just-eat.es/restaurants-sabor-kebab-pizzeria-08290/menu",
    ubereats: "https://www.ubereats.com/es/store/sabor-kebab-pizzeria/RshoYhqwV1uVvzC8poXJcg",
    glovo: "https://glovoapp.com/es/es/sabadell/stores/sabor-kebab-pizzeria-sabadell",
    instagram: "https://www.instagram.com/sabor_kebab_cerdanyola",
    tiktok: "https://www.tiktok.com/@sabor.kebab.pizze",
    stripeKey: STRIPE_PUBLIC_KEY,
    stripeUrl: STRIPE_API_URL,
    geminiUrl: GEMINI_API_URL,
    chatSystemPrompt: chatSystemPrompt,
    menu: menu,
    reviews: reviews,
    galleryImages: galleryImages,
    deliveryZones: deliveryZones,
    translations: t,
    currentLang: "es",
  };
})();
