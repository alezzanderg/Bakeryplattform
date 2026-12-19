// Datos de prueba para la comunidad: pasteleras ficticias, recetas de la chef
// con "me gusta" y comentarios, y publicaciones de la comunidad.
//
//   npm run db:seed:community             crea o actualiza los datos de prueba
//   npm run db:seed:community -- --remove borra todo lo que creó este script
//
// Las pasteleras usan correos @example.com y no tienen contraseña: no pueden
// iniciar sesión. Todo lo creado usa ids que empiezan por 00000000-0000-4000-a.

import { config } from "dotenv";
import { neon } from "@neondatabase/serverless";

config({ path: ".env.local" });
if (!process.env.DATABASE_URL) {
  console.error("Falta DATABASE_URL en .env.local");
  process.exit(1);
}
const sql = neon(process.env.DATABASE_URL);
const PREFIX = "00000000-0000-4000-a";
const id = (group, n) => `${PREFIX}${group}00-${String(n).padStart(12, "0")}`;

// Cuenta de la chef: la primera que coincida con CHEF_NAME (por defecto Constanza).
const CHEF_NAME = process.env.SEED_CHEF_NAME ?? "Constanza";

const bakers = [
  ["Valentina Ríos", "Miami, FL", "Cakes de boda", "Hago cakes de boda y aniversario desde mi cocina. Me encantan los acabados con flores naturales."],
  ["Camila Herrera", "Orlando, FL", "Cheesecakes", "Vendo cheesecakes por encargo los fines de semana. Siempre buscando nuevos sabores."],
  ["Daniela Ortiz", "Houston, TX", "Cupcakes y minis", "Empecé hace un año con cupcakes para cumpleaños. Ahora hago mesas de postres."],
  ["Gabriela Méndez", "Los Ángeles, CA", "Tres leches", "La receta de tres leches de mi abuela, ahora con mi propio negocio."],
  ["Lucía Fernández", "Nueva York, NY", "Cakes vintage", "Cakes estilo vintage con mucha manga pastelera. Aprendiendo a llevar mejor mis costos."],
  ["Mariana Castillo", "Chicago, IL", "Sin gluten", "Repostería sin gluten para quienes no pueden comer trigo pero no quieren renunciar al postre."],
  ["Sofía Navarro", "Dallas, TX", "Galletas decoradas", "Galletas decoradas con glasé real y cakes pequeños para eventos."],
  ["Isabella Rojas", "San Antonio, TX", "Red velvet", "Mi especialidad es el red velvet. Vendo por Instagram y entregas en la ciudad."],
].map(([name, city, specialty, bio], i) => ({
  id: id(1, i + 1),
  name,
  // Retratos ilustrados de public/brand/avatars (archivo de Figma «Dolce Oliv – UI assets»).
  image: `/brand/avatars/baker-${[1, 2, 3, 5, 4, 6, 7, 8][i]}.webp`,
  email: `baker${i + 1}@example.com`,
  city,
  specialty,
  bio,
}));
const B = Object.fromEntries(bakers.map((b, i) => [i + 1, b.id]));

const recipe = (es, en, minutes, servings) => ({ minutes, servings, es, en });
const recipes = [
  {
    image: "/brand/posts/cherry-mirror-glaze.webp",
    daysAgo: 20,
    recipe: recipe(
      {
        title: "Glaseado espejo de cereza",
        summary: "El brillo de vitrina sin trucos raros. La clave es la temperatura: viértelo a 32 °C sobre un cake bien congelado.",
        ingredients: ["150 g de puré de cereza", "150 g de azúcar", "150 g de glucosa", "75 ml de agua", "150 g de chocolate blanco", "100 g de leche condensada", "10 g de grenetina en polvo + 60 ml de agua"],
        steps: ["Hidrata la grenetina en el agua fría y reserva.", "Hierve el agua, el azúcar y la glucosa hasta 103 °C.", "Retira del fuego y añade la leche condensada, el puré y la grenetina.", "Vierte sobre el chocolate blanco y mezcla con túrmix sin meter aire.", "Cuela, cubre con film a contacto y deja bajar a 32 °C.", "Vierte en un solo movimiento sobre el cake congelado y deja escurrir."],
      },
      {
        title: "Cherry mirror glaze",
        summary: "Shop-window shine without strange tricks. The key is temperature: pour it at 32 °C (90 °F) over a fully frozen cake.",
        ingredients: ["150 g cherry purée", "150 g sugar", "150 g glucose", "75 ml water", "150 g white chocolate", "100 g sweetened condensed milk", "10 g powdered gelatin + 60 ml water"],
        steps: ["Bloom the gelatin in the cold water and set aside.", "Boil the water, sugar and glucose to 103 °C (217 °F).", "Remove from the heat and add the condensed milk, purée and gelatin.", "Pour over the white chocolate and blend with a stick blender without adding air.", "Strain, cover with plastic wrap touching the surface and cool to 32 °C (90 °F).", "Pour in one motion over the frozen cake and let it drip."],
      },
      90,
      "1 cake de 20 cm",
    ),
  },
  {
    image: "/brand/posts/red-velvet.webp",
    daysAgo: 14,
    recipe: recipe(
      {
        title: "Red velvet que se vende solo",
        summary: "La miga húmeda que piden mis clientas cada semana. Aguanta tres días en nevera sin secarse.",
        ingredients: ["300 g de harina de repostería", "300 g de azúcar", "20 g de cacao en polvo", "1 cdta de bicarbonato", "2 huevos", "240 ml de suero de leche", "240 ml de aceite neutro", "1 cda de vinagre blanco", "Colorante rojo en gel"],
        steps: ["Precalienta el horno a 175 °C y engrasa dos moldes de 20 cm.", "Mezcla los ingredientes secos.", "Bate huevos, aceite, suero, vinagre y colorante.", "Une todo sin batir de más.", "Hornea 30 a 35 minutos y deja enfriar por completo.", "Rellena y cubre con frosting de queso crema."],
      },
      {
        title: "Red velvet that sells itself",
        summary: "The moist crumb my customers ask for every week. It keeps three days in the fridge without drying out.",
        ingredients: ["300 g cake flour", "300 g sugar", "20 g cocoa powder", "1 tsp baking soda", "2 eggs", "240 ml buttermilk", "240 ml neutral oil", "1 tbsp white vinegar", "Red gel food coloring"],
        steps: ["Preheat the oven to 175 °C (350 °F) and grease two 20 cm (8 in) pans.", "Whisk the dry ingredients.", "Beat the eggs, oil, buttermilk, vinegar and coloring.", "Combine without overmixing.", "Bake 30 to 35 minutes and cool completely.", "Fill and frost with cream cheese frosting."],
      },
      75,
      "12 porciones",
    ),
  },
  {
    image: "/brand/posts/buttercream.webp",
    daysAgo: 9,
    recipe: recipe(
      {
        title: "Crema de mantequilla estable para climas cálidos",
        summary: "Una buttercream de merengue suizo que no se derrite en la entrega, incluso en verano.",
        ingredients: ["150 g de claras", "300 g de azúcar", "450 g de mantequilla sin sal a temperatura ambiente", "1 cdta de vainilla", "Una pizca de sal"],
        steps: ["Calienta claras y azúcar a baño María hasta 70 °C.", "Bate a velocidad alta hasta que el bol esté frío.", "Añade la mantequilla en cubos poco a poco.", "Si se corta, sigue batiendo: vuelve sola.", "Termina con la vainilla y la sal."],
      },
      {
        title: "Stable buttercream for hot weather",
        summary: "A Swiss meringue buttercream that holds up on delivery, even in summer.",
        ingredients: ["150 g egg whites", "300 g sugar", "450 g unsalted butter at room temperature", "1 tsp vanilla", "A pinch of salt"],
        steps: ["Heat the whites and sugar over a water bath to 70 °C (158 °F).", "Whip on high until the bowl is cool.", "Add the butter in cubes, little by little.", "If it curdles, keep whipping: it comes back.", "Finish with the vanilla and salt."],
      },
      40,
      "Para 1 cake de 3 pisos",
    ),
  },
  {
    image: "/brand/posts/tres-leches.webp",
    daysAgo: 5,
    recipe: recipe(
      {
        title: "Tres leches para vender por porción",
        summary: "Bizcocho firme que absorbe sin deshacerse, ideal para vasitos y porciones individuales.",
        ingredients: ["6 huevos", "200 g de azúcar", "200 g de harina", "1 cdta de polvo de hornear", "1 lata de leche evaporada", "1 lata de leche condensada", "250 ml de crema de leche"],
        steps: ["Bate los huevos con el azúcar hasta triplicar su volumen.", "Incorpora la harina tamizada con movimientos envolventes.", "Hornea a 180 °C unos 25 minutos.", "Mezcla las tres leches.", "Pincha el bizcocho tibio y baña poco a poco.", "Refrigera al menos 4 horas antes de cortar."],
      },
      null,
      60,
      "15 porciones",
    ),
  },
  {
    image: "/brand/posts/cake-pricing.webp",
    daysAgo: 1,
    recipe: {
      format: "article",
      minutes: null,
      servings: "",
      es: {
        title: "Cómo calcular el precio de un cake (y dejar de regalar tu trabajo)",
        summary: "Si no sabes cuánto te cuesta cada cake, no sabes si ganas o regalas tu trabajo. Así lo calculo yo, paso a paso, con la app.",
        ingredients: [],
        steps: [],
        body: "## El error que casi todas cometemos\n\nPonemos precio mirando lo que cobra otra pastelera o lo que creemos que la gente va a pagar. Sumamos la harina, los huevos y la mantequilla, y nos olvidamos del resto: la caja, la base, el listón, el colorante y, sobre todo, **nuestras horas**. Así terminamos trabajando un fin de semana entero para ganar casi nada.\n\n> Si no sabes cuánto te cuesta un cake, no sabes si estás ganando dinero o regalando tu trabajo.\n\n## Qué entra en el costo real\n\n- **Ingredientes:** cada gramo, también la vainilla, el colorante y el azúcar glas de la decoración.\n- **Empaque:** caja, base de cartón, listón, etiqueta y bolsa.\n- **Mano de obra:** todas tus horas, desde comprar hasta entregar, por tu tarifa por hora.\n- **Margen:** la ganancia del negocio. Es aparte de tu sueldo, no lo reemplaza.\n\n## Cómo lo hago yo en la app\n\nAquí es donde la plataforma trabaja por ti. Tómate una tarde para cargarlo todo **con detalle**: ese rato se paga solo con el primer pedido.\n\n1. En [Inventario](/dashboard/inventory) registra cada ingrediente y cada material de empaque con lo que pagaste y lo que trae el paquete. La app calcula el costo por gramo o por unidad.\n2. En [Configuración › Unidades y costes](/dashboard/settings?tab=units) pon tu tarifa por hora. Sé honesta: ¿cuánto quieres ganar por cada hora de trabajo?\n3. En [Cakes](/dashboard/products) crea cada cake con todos sus ingredientes, su empaque y el tiempo que te lleva. En cuanto pongas el precio de venta verás el costo total, tu ganancia y el margen.\n4. Registra cada venta en [Pedidos](/dashboard/orders) para saber cuánto entra de verdad cada semana.\n\n> Cuanto más detallado lo cargues, más exacto es el número. Si te saltas el colorante o la caja, ese dinero sale de tu bolsillo en cada pedido.\n\n## Un ejemplo con números\n\nUn cake de 20 cm lleva 12 dólares de ingredientes, 3 de empaque y hora y media de trabajo a 18 dólares la hora, que son 27 dólares. El costo real es de **42 dólares**.\n\nPara quedarte con un 35 % de margen, divide el costo entre 0.65: unos **65 dólares**. Si lo vendías a 45, ganabas 3 dólares por hora y media de trabajo. Puedes probar con tus propios números en la calculadora de la portada.\n\n## Revísalo cada mes\n\nLos precios de los ingredientes suben. Cuando actualizas un precio en el inventario, el costo de todos los cakes que lo usan se recalcula solo. Mira tus márgenes una vez al mes y sube precios sin miedo: tu clienta paga un cake hecho a mano, no solo harina y azúcar.\n\n> Tu trabajo vale. Ponle número y cóbralo.",
      },
      en: {
        title: "How to price a cake (and stop giving your work away)",
        summary: "If you don't know what each cake costs you, you don't know whether you're earning or giving your work away. This is how I work it out, step by step, with the app.",
        ingredients: [],
        steps: [],
        body: "## The mistake almost all of us make\n\nWe set prices by looking at what another baker charges or what we think people will pay. We add up the flour, eggs and butter, and forget the rest: the box, the board, the ribbon, the food coloring and, above all, **our hours**. That's how we end up working a whole weekend to make almost nothing.\n\n> If you don't know what a cake costs you, you don't know whether you're making money or giving your work away.\n\n## What goes into the real cost\n\n- **Ingredients:** every gram, including the vanilla, the coloring and the powdered sugar for decorating.\n- **Packaging:** box, cake board, ribbon, label and bag.\n- **Labor:** all your hours, from shopping to delivery, at your hourly rate.\n- **Margin:** the business's profit. It comes on top of your pay, it doesn't replace it.\n\n## How I do it in the app\n\nThis is where the platform works for you. Take an afternoon to enter everything **in detail**: that time pays for itself with the first order.\n\n1. In [Inventory](/dashboard/inventory), add every ingredient and packaging material with what you paid and how much comes in the package. The app works out the cost per gram or per unit.\n2. In [Settings › Units and costs](/dashboard/settings?tab=units), set your hourly rate. Be honest: how much do you want to earn for each hour of work?\n3. In [Cakes](/dashboard/products), create each cake with all its ingredients, its packaging and the time it takes you. As soon as you add the selling price you'll see the total cost, your profit and the margin.\n4. Record every sale in [Orders](/dashboard/orders) so you know what really comes in each week.\n\n> The more detail you enter, the more accurate the number. If you skip the coloring or the box, that money comes out of your pocket on every order.\n\n## An example with numbers\n\nA 20 cm (8 in) cake takes 12 dollars of ingredients, 3 of packaging and an hour and a half of work at 18 dollars an hour, which is 27 dollars. The real cost is **42 dollars**.\n\nTo keep a 35% margin, divide the cost by 0.65: about **65 dollars**. If you were selling it for 45, you were making 3 dollars for an hour and a half of work. You can try your own numbers in the calculator on the home page.\n\n## Review it every month\n\nIngredient prices go up. When you update a price in the inventory, the cost of every cake that uses it is recalculated automatically. Check your margins once a month and raise prices without fear: your customer is paying for a handmade cake, not just flour and sugar.\n\n> Your work is worth something. Put a number on it and charge for it.",
      },
    },
  },
].map((r, i) => ({ ...r, id: id(2, i + 1) }));

const community = [
  { author: 1, daysAgo: 12, image: null, body: "¡Hola a todas! Soy Valentina, de Miami. Este mes tengo tres bodas y estoy organizando todo con el calendario de entregas. ¿Cómo manejan ustedes los anticipos?" },
  { author: 4, daysAgo: 8, image: null, body: "Pregunta para las que entregan a domicilio: ¿cuánto cobran por la entrega? Yo sumo 10 dólares dentro de la ciudad y por distancia fuera." },
  { author: 8, daysAgo: 6, image: "/brand/glaze.webp", body: "Probé el glaseado espejo de Constanza y salió brillante a la primera. El truco de los 32 °C funciona de verdad." },
  { author: 3, daysAgo: 3, image: null, body: "Por fin calculé bien mis costos y me di cuenta de que estaba regalando mi trabajo en los cupcakes. Subí precios esta semana y nadie se quejó." },
  { author: 6, daysAgo: 1, image: "/brand/table.webp", body: "Mesa de postres sin gluten para un cumpleaños de 40 personas. ¡Nadie notó la diferencia!" },
].map((p, i) => ({ ...p, id: id(3, i + 1) }));

// [receta (1-5) o comunidad (c1-c5), autora (pastelera 1-8 o "chef"), texto, horas después]
const comments = [
  [1, 8, "Me salió brillante a la primera. ¿Se puede hacer con puré de frambuesa?", 30],
  [1, "chef", "Sí, Isabella: con frambuesa cuela bien las semillas y sale igual de bonito.", 34],
  [1, 2, "Lo usé en un cheesecake y quedó precioso.", 60],
  [1, 5, "¿Cuánto tiempo aguanta el cake glaseado en la nevera?", 80],
  [1, "chef", "Hasta tres días bien tapado, Lucía. Glaséalo el día antes de la entrega.", 86],
  [2, 8, "Es casi igual a la mía, pero con más cacao. La pruebo esta semana.", 20],
  [2, 3, "La hice en cupcakes: 18 minutos a 175 °C.", 40],
  [2, 7, "Mis clientas dicen que es el mejor red velvet que han probado.", 70],
  [3, 1, "Por fin una buttercream que aguanta el calor de Miami.", 10],
  [3, 4, "Se me cortó y casi la tiro, menos mal que leí el paso 4.", 25],
  [3, 6, "Funciona perfecto con mantequilla sin lactosa.", 50],
  [4, 4, "La mía lleva un toque de canela en la leche. Recomendado.", 8],
  [4, 2, "Los vasitos se venden muy bien en el trabajo de mi esposo.", 30],
  [5, 3, "Esto me hacía mucha falta. Estaba cobrando muy poco.", 2],
  [5, 5, "¿El 35 % es antes o después de pagar mi trabajo?", 5],
  [5, "chef", "Después, Lucía: tu trabajo ya está dentro del costo. El margen es la ganancia del negocio.", 7],
  [5, 1, "Hice la cuenta con mis cakes de boda y tenía que subirlos 20 dólares.", 12],
  [5, 6, "Ayer cargué todo mi inventario con los precios del recibo. Me tomó dos horas y ya sé cuánto me cuesta cada cake.", 20],
  ["c1", 4, "Yo pido el 50 % para reservar la fecha y el resto al entregar.", 3],
  ["c1", 7, "Igual que Gabriela. Sin anticipo no aparto fecha.", 6],
  ["c2", 1, "Cobro por zonas: 10, 15 y 20 dólares.", 4],
  ["c2", 6, "Yo solo hago recogida; me ahorra mucho tiempo.", 9],
  ["c3", "chef", "¡Qué alegría, Isabella! Se ve espectacular.", 2],
  ["c4", 5, "Me pasó lo mismo. Calcular el costo real cambia todo.", 1],
  ["c5", 2, "¡Qué bonita! ¿Qué harina usas?", 2],
  ["c5", 6, "Una mezcla de arroz, almidón de papa y tapioca.", 4],
];

// Cuántas pasteleras dan "me gusta" a cada receta (las primeras N) y guardan.
const recipeLikes = [8, 7, 6, 5, 6];
const recipeSaves = [5, 4, 3, 2, 6];
const communityLikes = [4, 5, 7, 6, 5];

async function remove() {
  await sql.transaction([
    sql`delete from public.posts where id::text like ${PREFIX + "%"}`,
    sql`delete from public.post_comments where id::text like ${PREFIX + "%"} or author_id::text like ${PREFIX + "%"}`,
    sql`delete from public.profiles where user_id::text like ${PREFIX + "%"}`,
    sql`delete from neon_auth."user" where id::text like ${PREFIX + "%"} and email like '%@example.com'`,
  ]);
  console.log("Datos de prueba de la comunidad borrados.");
}

async function seed() {
  const chefs = await sql`
    select id, name from neon_auth."user"
    where name ilike ${CHEF_NAME + "%"} and id::text not like ${PREFIX + "%"}
    order by "createdAt" desc`;
  if (chefs.length === 0) {
    console.error(`No hay ninguna cuenta llamada "${CHEF_NAME}…". Usa SEED_CHEF_NAME para indicarla.`);
    process.exit(1);
  }
  if (chefs.length > 1) {
    console.error(`Hay ${chefs.length} cuentas llamadas "${CHEF_NAME}…"; indica cuál con SEED_CHEF_NAME.`);
    process.exit(1);
  }
  const chef = chefs[0];
  const ago = (days, hours = 0) => new Date(Date.now() - days * 864e5 + hours * 36e5).toISOString();
  const who = (author) => (author === "chef" ? chef.id : B[author]);

  const queries = [
    // Empieza de cero para que el script se pueda repetir.
    sql`delete from public.posts where id::text like ${PREFIX + "%"}`,
    sql`delete from public.post_comments where id::text like ${PREFIX + "%"} or author_id::text like ${PREFIX + "%"}`,
  ];
  for (const b of bakers) {
    queries.push(sql`
      insert into neon_auth."user" (id, name, email, "emailVerified", image)
      values (${b.id}, ${b.name}, ${b.email}, false, ${b.image})
      on conflict (id) do update set name = excluded.name, image = excluded.image`);
    queries.push(sql`
      insert into public.profiles (user_id, bio, city, specialty, instagram, listed)
      values (${b.id}, ${b.bio}, ${b.city}, ${b.specialty}, '', true)
      on conflict (user_id) do update set bio = excluded.bio, city = excluded.city,
        specialty = excluded.specialty, listed = true`);
  }
  for (const r of recipes) {
    queries.push(sql`
      insert into public.posts (id, kind, author_id, body, image_url, recipe, created_at)
      values (${r.id}, 'recipe', ${chef.id}, '', ${r.image}, ${JSON.stringify(r.recipe)}::jsonb, ${ago(r.daysAgo)})`);
  }
  for (const p of community) {
    queries.push(sql`
      insert into public.posts (id, kind, author_id, body, image_url, created_at)
      values (${p.id}, 'community', ${B[p.author]}, ${p.body}, ${p.image}, ${ago(p.daysAgo)})`);
  }
  const like = (post, n, table) =>
    bakers.slice(0, n).map((b) =>
      table === "likes"
        ? sql`insert into public.post_likes (post_id, user_id) values (${post}, ${b.id}) on conflict do nothing`
        : sql`insert into public.post_saves (post_id, user_id) values (${post}, ${b.id}) on conflict do nothing`,
    );
  recipes.forEach((r, i) => queries.push(...like(r.id, recipeLikes[i], "likes"), ...like(r.id, recipeSaves[i], "saves")));
  // Que no siempre sean las mismas quienes dan "me gusta" a la comunidad.
  community.forEach((p, i) =>
    queries.push(
      ...bakers
        .filter((b) => b.id !== B[p.author])
        .slice(i % 3, (i % 3) + communityLikes[i])
        .map((b) => sql`insert into public.post_likes (post_id, user_id) values (${p.id}, ${b.id}) on conflict do nothing`),
    ),
  );
  comments.forEach(([target, author, body, hours], i) => {
    const post = typeof target === "number" ? recipes[target - 1] : community[Number(target.slice(1)) - 1];
    queries.push(sql`
      insert into public.post_comments (id, post_id, author_id, body, created_at)
      values (${id(4, i + 1)}, ${post.id}, ${who(author)}, ${body}, ${ago(post.daysAgo, hours)})`);
  });

  await sql.transaction(queries);
  console.log(
    `Listo: ${bakers.length} pasteleras de prueba, ${recipes.length} recetas de ${chef.name}, ` +
      `${community.length} publicaciones y ${comments.length} comentarios.`,
  );
}

await (process.argv.includes("--remove") ? remove() : seed());
