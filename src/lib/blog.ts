import { desc, eq, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { blogPosts, type BlogPost, type BlogTranslations } from "@/db/schema";

export type PublicPost = Pick<
  BlogPost,
  "slug" | "author" | "coverEmoji" | "coverImage" | "publishedAt" | "translations"
>;

function byPublishedAtDesc(a: PublicPost, b: PublicPost): number {
  return b.publishedAt.localeCompare(a.publishedAt);
}

export const SEED_POSTS: PublicPost[] = [
  {
    slug: "lobot-2026-recap",
    author: "LoBot LLC Team",
    coverEmoji: "🎬",
    coverImage: "/images/blog/lobot 2026 recap.png",
    publishedAt: "2026-12-26",
    translations: {
      en: {
        title: "LoBot 2026 Recap",
        excerpt:
          "A look back at LoBot LLC in 2026: TecnoIndicator is born, the company is founded, more than 500 commits and 100 pull requests, the v1.0 launch, the restore after the Vercel accident, and what comes next in 2027.",
        body: [
          "2026 was the year LoBot LLC went from an idea to a company with a shipped product. We built TecnoIndicator, opened it to everyone under the MIT license, put our work in public, survived an infrastructure accident, and learned a lot about what it takes to build useful software with AI at full speed.",
          "This is our year in review: the timeline, the product, the numbers, the technology, the people and the mistakes. If you only have a minute, the recap video is right below. If you have a little more, keep reading — we tried to tell the whole story honestly.",
          "__VIDEO__:/video/blog/lobot 2026 recap.mp4|LoBot 2026 Recap video|Watch the LoBot 2026 Recap",
          "__SUBTITLE__:From zero to open source in three months",
          "The product came before the company. In September 2026, TecnoIndicator was born: a browser-based studio that turns publicly sourced data into ten-year forecasts for oil, electricity and water prices. We released it as open source from day one because the numbers a business plans around should be inspectable, not hidden behind an enterprise contract.",
          "In October 2026, LoBot LLC was founded to give that work a home, a legal identity and a long-term mission. In November 2026 we crossed a milestone that made the pace visible: more than 500 commits and more than 100 pull requests across our repositories. For a small team, that is a lot of mornings, and a lot of review notes.",
          "December 2026 gave us both the best day and the hardest week of the year. TecnoIndicator v1.0 was released officially — and then, shortly after, an accident in our Vercel infrastructure brought the whole service down. More than a week later, it was fully restored. We wrote about it in the post LoBot TecnoIndicator is back, and we would rather explain it in public than pretend it never happened.",
          "__SUBTITLE__:The 2026 timeline",
          "September 2026 — TecnoIndicator is born. Our flagship energy price forecasting app is released as open source, with three scenario bands, key drivers, regional views and AI-curated strategies, all computed in the browser.",
          "October 2026 — LoBot LLC is founded. The mission is written down plainly: empower businesses and put control back in their hands, innovate creatively with AI, keep open source at the centre, and expand the capabilities available to enterprises of every type and size.",
          "November 2026 — more than 500 commits and more than 100 pull requests across repositories. Nothing is hidden: the commit history, the pull requests and the code are public, and we want them to stay that way.",
          "December 2026 — LoBot TecnoIndicator v1.0 is released officially. Shortly afterwards, the Vercel infrastructure accident takes the service offline; after more than a week of work, the Technology department restores it completely and we publish the explanation.",
          "December 2026 to today — continuous improvement. We are refining TecnoIndicator and building similar tools for business and logistics managers, the people who have to lock budgets, routes and contracts years before the invoice arrives.",
          "__SUBTITLE__:TecnoIndicator: our flagship",
          "TecnoIndicator exists to answer one practical question: what might energy and water cost over the next decade, and what should my business do about it? It covers five regions — the Americas, Europe, Asia, Africa and Oceania — and shows low, average and high scenario bands instead of a single line of false precision.",
          "v1.0 includes twelve key drivers and an eight-factor correlation matrix, so the forecast explains what moves market prices instead of just printing a number. AI-curated strategies turn the output into options, price-threshold alerts arrive in-app, and results export as PNG, CSV or Markdown.",
          "We built it for business owners, logistics managers, procurement leads, finance teams and operations managers. The point is not to replace an analyst. The point is to give a manager a defensible starting point in seconds, in their own currency, without a sales call.",
          "The product is MIT licensed and runs on public data. In 2026 we also published a comparison of why we think TecnoIndicator outperforms most of the market, and we invite anyone to check the claims against the code.",
          "__SUBTITLE__:The Vercel accident and the restore",
          "Shortly after LoBot launched, an accident in our Vercel infrastructure took the entire service down. There is no elegant way to say it: the site and the product were offline, and a small team had to fix infrastructure instead of building features.",
          "For more than a week, members of our Technology department used everything at their disposal to repair the infrastructure and bring the whole service back. We are sincerely grateful to them for sticking with it until TecnoIndicator was fully restored.",
          "We published the restore on December 22, 2026 in the post LoBot TecnoIndicator is back, with the same plain tone we try to use everywhere: this happened, this is what we did, this is who fixed it. Trust is built when the lights are off, not only when the demo works.",
          "The lesson we took into 2027 is simple: open source is not only about publishing code. It is also about owning your operations well enough that a bad day does not become a bad month.",
          "__SUBTITLE__:Open source in numbers",
          "Our About page keeps a snapshot of the open-source community around LoBot. As of December 26, 2026 it shows: 11+ developers estimated, 8 human contributors, 3 AI agents and bots, 952+ contributions, 219 pull requests and 12 forks.",
          "The most active project is TecnoIndicator, with 556 commits. Those numbers include our AI agents and bots, and we say so on purpose: being AI-native means naming the tools and the collaborators, human or otherwise, that do the work.",
          "We are also proud of the shape of the community: a large, international group of users and contributors, not a single-country audience. Our products are written for managers anywhere, and the people who test and discuss them come from all over.",
          "Open source at the centre is not a slogan for us. It is the reason a logistics manager in one country can audit the same forecast model as a CFO in another, and the reason the community can tell us when we get something wrong.",
          "__SUBTITLE__:The technology we bet on",
          "The LoBot website and TecnoIndicator run on Next.js 16 with the App Router and React 19, written in TypeScript and styled with Tailwind CSS 4. The site is deployed on Vercel, with Cloudflare and OpenNext support in the stack, and GitHub Actions for automation.",
          "The visual layer is deliberately ambitious: Three.js with React Three Fiber and drei for 3D scenes, GSAP with ScrollTrigger for motion, and Lenis for smooth scrolling. We want a technical product to feel crafted, not like a default template.",
          "The data layer uses PostgreSQL with Drizzle ORM and Supabase. Blog posts, translations and product content are structured data, and the same content ships in English, Spanish and Vietnamese so far, with the goal of reaching more languages.",
          "We also rely on AI in the way we build, not only in what we build: agents and bots are part of our contribution count, and they are part of how a small team keeps the pace of a larger one.",
          "__SUBTITLE__:How we work",
          "LoBot LLC is agile, AI-native and human-centric. Agile means we ship small, review publicly and change course when the evidence changes. AI-native means we treat AI as a colleague in the workflow, with the same responsibility for the result.",
          "Human-centric means the person using the tool decides. Our products exist to put control in the hands of businesses, not to hide the assumptions in a black box. Transparency runs from the code to the marketing page.",
          "We try to stay close and friendly to our users. A product for logistics and finance managers should be understandable in a few minutes, and the team behind it should be reachable when it is not. That is also why the blog explains our failures, not just our launches.",
          "Innovation first is the last value and the first instinct. In 2026 that meant building 3D scenes and scenario bands into a forecasting tool. In 2027 it means finding more problems worth solving for the people who run real operations.",
          "__SUBTITLE__:Stories from the 2026 blog",
          "We started writing in October 2026 with Introducing LoBot LLC: building future-ready decision tools, our public introduction to the company, its mission and the products we planned to make.",
          "Some posts came from the world around us. How Operation Epic Fury inspired LoBot TecnoIndicator explained how geopolitical volatility made the case for transparent, fast energy forecasts. How Cathay Cargo Terminal powers HKIA daily logistics looked at one of the busiest cargo operations on earth and what it taught us about logistics software.",
          "Others came from principle. Lobot's stance on user privacy and security set out where we stand on data and trust. LoBot's first milestone: over 500 commits and 100 pull requests across every repository marked the November pace. LoBot TecnoIndicator version 1.0 is here announced the official launch, and LoBot TecnoIndicator is back documented the restore after the Vercel accident.",
          "We are not a publishing house, but writing forces clarity. Every post is trilingual, every claim can be checked against the code, and every mistake stays online once it is corrected.",
          "__SUBTITLE__:Mission and values",
          "Our mission has four parts: empower businesses and give them control back, innovate creatively with AI, keep open source at the centre, and expand the capabilities available to all enterprises. Everything else — the stack, the design, the blog, the 3D scenes — is in service of those four sentences.",
          "In 2026 we learned that this mission is mostly about trust: trust in the numbers, trust in the code, and trust that the company will still answer when something goes wrong. We intend to keep earning all three.",
          "__SUBTITLE__:Join us in 2027",
          "2027 is the year we want to grow the company on purpose. We are going to keep improving TecnoIndicator, build similar useful tools for business and logistics managers, and open the door wider for people who want to build them with us.",
          "If you care about open source, AI applied to real decisions, and well-crafted software that respects the person using it, there is a place for you at LoBot. Whether you are an engineer, a designer, a data person, an analyst or someone who simply wants to try our tools and tell us what is wrong, we would love to hear from you.",
          "We are a small, agile, AI-native team that works in the open and stays close to its users. Come help us make the next year of LoBot better than the last one — open a pull request, share feedback, or apply directly.",
          "Thank you to every contributor, every bot, every user and every reader who followed us through 2026. See you in 2027.",
          "__CAREERS_CTA__",
        ],
      },
      es: {
        title: "LoBot 2026 en resumen",
        excerpt:
          "Un repaso del 2026 de LoBot LLC: el nacimiento de TecnoIndicator, la fundación de la empresa, más de 500 commits y 100 pull requests, el lanzamiento de la v1.0, la restauración tras el accidente en Vercel y lo que viene en 2027.",
        body: [
          "2026 fue el año en que LoBot LLC pasó de ser una idea a una empresa con un producto publicado. Construimos TecnoIndicator, lo abrimos a todo el mundo bajo licencia MIT, pusimos nuestro trabajo en público, sobrevivimos a un accidente de infraestructura y aprendimos mucho sobre lo que significa hacer software útil con IA a toda velocidad.",
          "Este es nuestro repaso del año: la cronología, el producto, los números, la tecnología, las personas y los errores. Si solo tienes un minuto, el vídeo resumen está justo abajo. Si tienes algo más de tiempo, sigue leyendo: intentamos contar la historia completa con honestidad.",
          "__VIDEO__:/video/blog/lobot 2026 recap.mp4|Vídeo resumen de LoBot 2026|Mira el vídeo resumen de LoBot 2026",
          "__SUBTITLE__:De cero a código abierto en tres meses",
          "El producto llegó antes que la empresa. En septiembre de 2026 nació TecnoIndicator: un estudio que funciona en el navegador y convierte datos públicos en pronósticos a diez años de precios del petróleo, la electricidad y el agua. Lo publicamos como código abierto desde el primer día porque las cifras con las que un negocio planifica deben poder inspeccionarse, no esconderse detrás de un contrato empresarial.",
          "En octubre de 2026 se fundó LoBot LLC para darle un hogar, una identidad legal y una misión de largo plazo a ese trabajo. En noviembre de 2026 superamos un hito que hizo visible el ritmo: más de 500 commits y más de 100 pull requests en nuestros repositorios. Para un equipo pequeño son muchas mañanas y muchas notas de revisión.",
          "Diciembre de 2026 nos dio el mejor día y la semana más dura del año. LoBot TecnoIndicator v1.0 se lanzó oficialmente y, poco después, un accidente en nuestra infraestructura de Vercel dejó todo el servicio fuera de línea. Más de una semana después quedó completamente restaurado. Lo contamos en la entrada LoBot TecnoIndicator vuelve a estar operativo, y preferimos explicarlo en público antes que fingir que no ocurrió.",
          "__SUBTITLE__:La cronología de 2026",
          "Septiembre de 2026 — nace TecnoIndicator. Nuestra aplicación insignia de pronóstico de precios de la energía se publica como código abierto, con tres bandas de escenario, factores clave, vistas regionales y estrategias curadas por IA, todo calculado en el navegador.",
          "Octubre de 2026 — se funda LoBot LLC. La misión queda escrita con claridad: empoderar a las empresas y devolverles el control, innovar con creatividad usando IA, mantener el código abierto en el centro y ampliar las capacidades disponibles para empresas de todos los tipos y tamaños.",
          "Noviembre de 2026 — más de 500 commits y más de 100 pull requests en los repositorios. Nada se oculta: el historial de cambios, las solicitudes de fusión y el código son públicos, y queremos que sigan siéndolo.",
          "Diciembre de 2026 — se lanza oficialmente LoBot TecnoIndicator v1.0. Poco después, el accidente en la infraestructura de Vercel deja el servicio sin conexión; tras más de una semana de trabajo, el departamento de Tecnología lo restaura por completo y publicamos la explicación.",
          "Diciembre de 2026 hasta hoy — mejora continua. Estamos afinando TecnoIndicator y construyendo herramientas similares y útiles para gerentes de negocio y de logística, personas que tienen que fijar presupuestos, rutas y contratos años antes de que llegue la factura.",
          "__SUBTITLE__:TecnoIndicator: nuestro producto insignia",
          "TecnoIndicator existe para responder una pregunta práctica: ¿cuánto pueden costar la energía y el agua en la próxima década y qué debería hacer mi negocio al respecto? Cubre cinco regiones —Américas, Europa, Asia, África y Oceanía— y muestra bandas de escenario baja, media y alta en lugar de una sola línea de falsa precisión.",
          "La versión 1.0 incluye doce factores clave y una matriz de correlación de ocho factores, para que el pronóstico explique qué mueve los precios del mercado en lugar de imprimir solo un número. Las estrategias curadas por IA convierten el resultado en opciones, las alertas por umbral de precio llegan dentro de la aplicación y los resultados se exportan en PNG, CSV o Markdown.",
          "Lo construimos para propietarios de negocios, gerentes de logística, responsables de compras, equipos financieros y de operaciones. No se trata de sustituir a un analista: se trata de dar a un gerente un punto de partida defendible en segundos, en su propia moneda y sin una llamada comercial.",
          "El producto tiene licencia MIT y funciona con datos públicos. En 2026 también publicamos una comparación de por qué creemos que TecnoIndicator supera a la mayoría del mercado, e invitamos a cualquiera a contrastar esas afirmaciones con el código.",
          "__SUBTITLE__:El accidente de Vercel y la restauración",
          "Poco después del lanzamiento de LoBot, un accidente en nuestra infraestructura de Vercel dejó caído todo el servicio. No hay forma elegante de decirlo: el sitio y el producto estaban fuera de línea, y un equipo pequeño tuvo que arreglar infraestructura en lugar de construir funciones.",
          "Durante más de una semana, los miembros de nuestro departamento de Tecnología emplearon todo lo que tenían a su alcance para reparar la infraestructura y traer de vuelta el servicio completo. Les estamos sinceramente agradecidos por su constancia hasta que TecnoIndicator quedó completamente restaurado.",
          "Publicamos la restauración el 22 de diciembre de 2026 en la entrada LoBot TecnoIndicator vuelve a estar operativo, con el mismo tono llano que intentamos usar en todas partes: esto pasó, esto hicimos, esto lo arregló. La confianza se construye cuando se apaga la luz, no solo cuando la demostración funciona.",
          "La lección que llevamos a 2027 es sencilla: el código abierto no consiste solo en publicar código. También consiste en operar con suficiente cuidado para que un mal día no se convierta en un mal mes.",
          "__SUBTITLE__:Código abierto en cifras",
          "Nuestra página Sobre nosotros mantiene una instantánea de la comunidad de código abierto alrededor de LoBot. A 26 de diciembre de 2026 muestra: más de 11 desarrolladores estimados, 8 contribuyentes humanos, 3 agentes de IA y bots, más de 952 contribuciones, 219 pull requests y 12 forks.",
          "El proyecto más activo es TecnoIndicator, con 556 commits. Esas cifras incluyen a nuestros agentes de IA y bots, y lo decimos a propósito: ser nativos en IA significa nombrar las herramientas y a los colaboradores, humanos o no, que hacen el trabajo.",
          "También estamos orgullosos de la forma de la comunidad: un grupo grande e internacional de usuarios y contribuyentes, no una audiencia de un solo país. Nuestros productos están escritos para gerentes de cualquier lugar, y quienes los prueban y comentan vienen de todo el mundo.",
          "El código abierto en el centro no es un eslogan para nosotros. Es la razón por la que un gerente de logística de un país puede auditar el mismo modelo de pronóstico que un director financiero de otro, y la razón por la que la comunidad nos puede decir cuando nos equivocamos.",
          "__SUBTITLE__:La tecnología con la que apostamos",
          "El sitio de LoBot y TecnoIndicator funcionan con Next.js 16 y App Router, React 19, TypeScript y Tailwind CSS 4. El sitio se despliega en Vercel, con soporte de Cloudflare y OpenNext en la pila, y GitHub Actions para la automatización.",
          "La capa visual es deliberadamente ambiciosa: Three.js con React Three Fiber y drei para escenas 3D, GSAP con ScrollTrigger para el movimiento y Lenis para el desplazamiento suave. Queremos que un producto técnico se sienta cuidado, no como una plantilla por defecto.",
          "La capa de datos usa PostgreSQL con Drizzle ORM y Supabase. Las entradas del blog, las traducciones y el contenido del producto son datos estructurados, y el mismo contenido se publica por ahora en inglés, español y vietnamita, con el objetivo de llegar a más idiomas.",
          "También usamos IA en la forma en que construimos, no solo en lo que construimos: agentes y bots forman parte de nuestro conteo de contribuciones y de cómo un equipo pequeño mantiene el ritmo de uno más grande.",
          "__SUBTITLE__:Cómo trabajamos",
          "LoBot LLC es ágil, nativa en IA y centrada en las personas. Ágil significa publicar en pequeño, revisar en público y cambiar de rumbo cuando cambia la evidencia. Nativa en IA significa tratar a la IA como un colega en el flujo de trabajo, con la misma responsabilidad por el resultado.",
          "Centrada en las personas significa que decide quien usa la herramienta. Nuestros productos existen para poner el control en manos de las empresas, no para esconder los supuestos en una caja negra. La transparencia va del código a la página de presentación.",
          "Intentamos mantenernos cerca de nuestros usuarios y ser amigables con ellos. Un producto para gerentes de logística y finanzas debería entenderse en pocos minutos, y el equipo detrás debería dejarse contactar cuando eso no ocurre. Por eso el blog explica también nuestros fallos, no solo nuestros lanzamientos.",
          "La innovación primero es el último valor y el primer instinto. En 2026 eso significó llevar escenas 3D y bandas de escenario a una herramienta de pronóstico. En 2027 significa encontrar más problemas que valga la pena resolver para quienes dirigen operaciones reales.",
          "__SUBTITLE__:Historias del blog de 2026",
          "Empezamos a escribir en octubre de 2026 con Introducing LoBot LLC: building future-ready decision tools, nuestra presentación pública de la empresa, su misión y los productos que planeábamos hacer.",
          "Algunas entradas nacieron del mundo que nos rodea. How Operation Epic Fury inspired LoBot TecnoIndicator explicó cómo la volatilidad geopolítica justifica pronósticos energéticos transparentes y rápidos. How Cathay Cargo Terminal powers HKIA daily logistics miró una de las operaciones de carga más intensas del planeta y lo que nos enseñó sobre software logístico.",
          "Otras nacieron de principios. Lobot's stance on user privacy and security expuso nuestra posición sobre datos y confianza. LoBot's first milestone: over 500 commits and 100 pull requests across every repository marcó el ritmo de noviembre. LoBot TecnoIndicator version 1.0 is here anunció el lanzamiento oficial, y LoBot TecnoIndicator is back documentó la restauración tras el accidente de Vercel.",
          "No somos una editorial, pero escribir obliga a ser claros. Cada entrada está en tres idiomas, cada afirmación se puede contrastar con el código y cada error permanece publicado cuando se corrige.",
          "__SUBTITLE__:Misión y valores",
          "Nuestra misión tiene cuatro partes: empoderar a las empresas y devolverles el control, innovar con creatividad usando IA, mantener el código abierto en el centro y ampliar las capacidades disponibles para todos los negocios. Todo lo demás —la arquitectura, el diseño, el blog, las escenas 3D— está al servicio de esas cuatro frases.",
          "En 2026 aprendimos que esta misión se trata sobre todo de confianza: confianza en las cifras, confianza en el código y confianza en que la empresa seguirá respondiendo cuando algo salga mal. Queremos seguir ganándonos las tres.",
          "__SUBTITLE__:Únete a nosotros en 2027",
          "2027 es el año en que queremos hacer crecer la empresa con intención. Seguiremos mejorando TecnoIndicator, construiremos herramientas similares y útiles para gerentes de negocio y logística, y abriremos más la puerta a quienes quieran construirlas con nosotros.",
          "Si te importa el código abierto, la IA aplicada a decisiones reales y el software bien hecho que respeta a quien lo usa, hay un lugar para ti en LoBot. Seas ingeniero, diseñador, analista de datos, consultor o simplemente alguien que quiere probar nuestras herramientas y decirnos qué está mal, nos encantará escucharte.",
          "Somos un equipo pequeño, ágil y nativo en IA que trabaja en abierto y permanece cerca de sus usuarios. Ayúdanos a que el próximo año de LoBot sea mejor que el anterior: abre un pull request, comparte tu opinión o postúlate directamente.",
          "Gracias a cada contribuyente, a cada bot, a cada usuario y a cada lector que nos siguió en 2026. Nos vemos en 2027.",
          "__CAREERS_CTA__",
        ],
      },
      vi: {
        title: "Tổng kết LoBot 2026",
        excerpt:
          "Nhìn lại năm 2026 của LoBot LLC: TecnoIndicator ra đời, công ty được thành lập, hơn 500 commit và 100 pull request, ra mắt phiên bản v1.0, khôi phục sau sự cố Vercel và những gì sắp tới trong năm 2027.",
        body: [
          "2026 là năm LoBot LLC từ một ý tưởng trở thành công ty có sản phẩm thực sự được phát hành. Chúng tôi xây dựng TecnoIndicator, mở nó cho tất cả mọi người theo giấy phép MIT, đưa toàn bộ công việc ra công khai, vượt qua một sự cố hạ tầng và học được rất nhiều về cách làm phần mềm hữu ích bằng AI với tốc độ tối đa.",
          "Đây là bài tổng kết năm của chúng tôi: dòng thời gian, sản phẩm, những con số, công nghệ, con người và cả sai sót. Nếu bạn chỉ có một phút, video tổng kết nằm ngay bên dưới. Nếu bạn có thêm thời gian, hãy đọc tiếp — chúng tôi cố gắng kể trọn câu chuyện một cách trung thực.",
          "__VIDEO__:/video/blog/lobot 2026 recap.mp4|Video tổng kết LoBot 2026|Xem video tổng kết LoBot 2026",
          "__SUBTITLE__:Từ con số không đến mã nguồn mở trong ba tháng",
          "Sản phẩm có trước công ty. Tháng 9 năm 2026, TecnoIndicator chào đời: một studio chạy trên trình duyệt, biến dữ liệu công khai thành dự báo giá dầu, điện và nước trong mười năm tới. Chúng tôi phát hành nó dưới dạng mã nguồn mở ngay từ ngày đầu tiên, vì những con số mà doanh nghiệp dùng để lập kế hoạch phải có thể kiểm tra được, không nên bị giấu sau một hợp đồng doanh nghiệp đắt đỏ.",
          "Tháng 10 năm 2026, LoBot LLC ra đời để cho công việc đó một mái nhà, một tư cách pháp nhân và một sứ mệnh dài hạn. Tháng 11 năm 2026, chúng tôi vượt qua một cột mốc cho thấy rõ nhịp độ: hơn 500 commit và hơn 100 pull request trên các kho mã của mình. Với một nhóm nhỏ, đó là rất nhiều buổi sáng và rất nhiều ghi chú review.",
          "Tháng 12 năm 2026 mang đến cả ngày đẹp nhất lẫn tuần khó khăn nhất trong năm. LoBot TecnoIndicator phiên bản 1.0 chính thức ra mắt — rồi ngay sau đó, một sự cố trong hạ tầng Vercel của chúng tôi làm toàn bộ dịch vụ ngừng hoạt động. Hơn một tuần sau, dịch vụ mới hoàn toàn được khôi phục. Chúng tôi đã kể lại trong bài LoBot TecnoIndicator trở lại sau sự cố, vì thà giải thích công khai còn hơn giả vờ rằng chưa từng có chuyện gì.",
          "__SUBTITLE__:Dòng thời gian năm 2026",
          "Tháng 9 năm 2026 — TecnoIndicator ra đời. Ứng dụng dự báo giá năng lượng chủ lực của chúng tôi được phát hành mã nguồn mở, với ba dải kịch bản, các yếu tố then chốt, góc nhìn theo khu vực và chiến lược do AI đề xuất, tất cả tính toán ngay trên trình duyệt.",
          "Tháng 10 năm 2026 — LoBot LLC được thành lập. Sứ mệnh được viết rõ ràng: trao quyền cho doanh nghiệp và trả lại quyền kiểm soát cho họ, đổi mới sáng tạo bằng AI, giữ mã nguồn mở làm trung tâm và mở rộng năng lực cho doanh nghiệp thuộc mọi loại hình và quy mô.",
          "Tháng 11 năm 2026 — hơn 500 commit và hơn 100 pull request trên các kho mã. Không giấu diếm điều gì: lịch sử commit, các pull request và mã nguồn đều công khai, và chúng tôi muốn chúng tiếp tục như vậy.",
          "Tháng 12 năm 2026 — LoBot TecnoIndicator phiên bản 1.0 chính thức ra mắt. Ngay sau đó, sự cố hạ tầng Vercel khiến dịch vụ ngừng hoạt động; sau hơn một tuần làm việc, bộ phận Technology khôi phục hoàn toàn và chúng tôi công bố lời giải thích.",
          "Từ tháng 12 năm 2026 đến nay — cải tiến liên tục. Chúng tôi đang tinh chỉnh TecnoIndicator và xây dựng những công cụ hữu ích tương tự cho các nhà quản lý doanh nghiệp và logistics, những người phải chốt ngân sách, tuyến đường và hợp đồng nhiều năm trước khi hóa đơn đến.",
          "__SUBTITLE__:TecnoIndicator: sản phẩm chủ lực",
          "TecnoIndicator tồn tại để trả lời một câu hỏi thực tế: năng lượng và nước có thể tốn bao nhiêu trong thập kỷ tới, và doanh nghiệp của tôi nên làm gì? Sản phẩm bao phủ năm khu vực — châu Mỹ, châu Âu, châu Á, châu Phi và châu Đại Dương — và hiển thị ba kịch bản thấp, trung bình, cao thay vì một đường duy nhất với độ chính xác giả tạo.",
          "Phiên bản 1.0 gồm 12 yếu tố then chốt và ma trận tương quan 8 yếu tố, để dự báo giải thích rõ điều gì làm giá thành biến động thay vì chỉ in ra một con số. Chiến lược do AI đề xuất biến kết quả thành các phương án, cảnh báo theo ngưỡng giá hiện ngay trong ứng dụng, và kết quả có thể xuất ra PNG, CSV hoặc Markdown.",
          "Chúng tôi làm nó cho chủ doanh nghiệp, quản lý logistics, nhân sự mua hàng, đội tài chính và quản lý vận hành. Mục tiêu không phải thay thế chuyên viên phân tích, mà là cho người quản lý một điểm khởi đầu vững chắc trong vài giây, bằng đồng tiền của họ, không cần một cuộc gọi bán hàng.",
          "Sản phẩm dùng giấy phép MIT và vận hành trên dữ liệu công khai. Trong năm 2026, chúng tôi cũng công bố bảng so sánh vì sao tin rằng TecnoIndicator vượt trội hơn phần lớn thị trường, và mời mọi người kiểm chứng những tuyên bố đó bằng chính mã nguồn.",
          "__SUBTITLE__:Sự cố Vercel và quá trình khôi phục",
          "Không lâu sau khi LoBot ra mắt, một sự cố trong hạ tầng Vercel khiến toàn bộ dịch vụ ngừng hoạt động. Không có cách nói nào hoa mỹ hơn: trang web và sản phẩm đều offline, và một nhóm nhỏ phải sửa hạ tầng thay vì phát triển tính năng.",
          "Hơn một tuần liền, các nhân viên thuộc bộ phận Technology đã dốc hết khả năng để sửa chữa hạ tầng và đưa toàn bộ dịch vụ trở lại. Chúng tôi vô cùng biết ơn họ vì đã kiên trì đến khi TecnoIndicator hoạt động đầy đủ trở lại.",
          "Chúng tôi công bố kết quả khôi phục vào ngày 22 tháng 12 năm 2026 trong bài LoBot TecnoIndicator trở lại sau sự cố, với giọng điệu thẳng thắn mà chúng tôi cố gắng giữ ở mọi nơi: chuyện này đã xảy ra, chúng tôi đã làm gì, ai đã khắc phục. Niềm tin được xây dựng khi đèn tắt, chứ không chỉ khi bản demo chạy tốt.",
          "Bài học chúng tôi mang vào năm 2027 rất đơn giản: mã nguồn mở không chỉ là công bố mã nguồn. Nó còn là vận hành đủ tốt để một ngày tồi tệ không kéo dài thành một tháng tồi tệ.",
          "__SUBTITLE__:Mã nguồn mở trong những con số",
          "Trang Giới thiệu của chúng tôi lưu một ảnh chụp cộng đồng mã nguồn mở quanh LoBot. Tính đến ngày 26 tháng 12 năm 2026: ước tính hơn 11 lập trình viên, 8 người đóng góp là con người, 3 tác nhân AI và bot, hơn 952 lượt đóng góp, 219 pull request và 12 fork.",
          "Dự án hoạt động tích cực nhất là TecnoIndicator với 556 commit. Những con số này bao gồm cả các tác nhân AI và bot của chúng tôi, và chúng tôi cố ý nói rõ điều đó: là công ty AI-native nghĩa là gọi tên cả công cụ lẫn những người cộng tác, dù là con người hay không, đã làm nên công việc.",
          "Chúng tôi cũng tự hào về hình dáng của cộng đồng: một nhóm người dùng và người đóng góp đông đảo, mang tính quốc tế, chứ không chỉ ở một quốc gia. Sản phẩm của chúng tôi viết cho nhà quản lý ở bất kỳ đâu, và những người thử nghiệm, thảo luận cũng đến từ khắp nơi.",
          "Đặt mã nguồn mở làm trung tâm không phải là khẩu hiệu. Đó là lý do một quản lý logistics ở quốc gia này có thể kiểm tra cùng một mô hình dự báo với một giám đốc tài chính ở quốc gia khác, và là lý do cộng đồng có thể chỉ cho chúng tôi biết khi chúng tôi sai.",
          "__SUBTITLE__:Công nghệ chúng tôi chọn",
          "Trang web LoBot và TecnoIndicator chạy trên Next.js 16 với App Router và React 19, viết bằng TypeScript, tạo kiểu bằng Tailwind CSS 4. Trang được triển khai trên Vercel, có hỗ trợ Cloudflare và OpenNext trong hệ thống, và GitHub Actions cho tự động hóa.",
          "Lớp hình ảnh được đầu tư có chủ đích: Three.js cùng React Three Fiber và drei cho cảnh 3D, GSAP với ScrollTrigger cho chuyển động và Lenis cho cuộn mượt. Chúng tôi muốn một sản phẩm kỹ thuật mang cảm giác được chăm chút, không giống một mẫu có sẵn.",
          "Lớp dữ liệu dùng PostgreSQL với Drizzle ORM và Supabase. Bài blog, bản dịch và nội dung sản phẩm đều là dữ liệu có cấu trúc, và cùng một nội dung hiện được phát hành bằng tiếng Anh, tiếng Tây Ban Nha và tiếng Việt, với mục tiêu mở rộng thêm nhiều ngôn ngữ.",
          "Chúng tôi cũng dùng AI trong cách xây dựng chứ không chỉ trong sản phẩm: các tác nhân AI và bot nằm trong số lượt đóng góp của chúng tôi, và là một phần cách một nhóm nhỏ giữ được nhịp độ của một nhóm lớn hơn.",
          "__SUBTITLE__:Cách chúng tôi làm việc",
          "LoBot LLC theo tinh thần Agile, AI-native và lấy con người làm trung tâm. Agile nghĩa là làm từng phần nhỏ, review công khai và đổi hướng khi bằng chứng thay đổi. AI-native nghĩa là coi AI như đồng nghiệp trong quy trình, cùng chịu trách nhiệm cho kết quả.",
          "Lấy con người làm trung tâm nghĩa là người dùng công cụ mới là người quyết định. Sản phẩm của chúng tôi tồn tại để trao quyền kiểm soát cho doanh nghiệp, không phải để giấu các giả định trong một hộp đen. Sự minh bạch đi từ mã nguồn đến trang giới thiệu.",
          "Chúng tôi cố gắng luôn gần gũi và thân thiện với người dùng. Một sản phẩm cho quản lý logistics và tài chính nên có thể hiểu trong vài phút, và đội ngũ phía sau phải liên lạc được khi điều đó chưa xảy ra. Đó cũng là lý do blog của chúng tôi kể cả những lỗi, chứ không chỉ những lần ra mắt.",
          "Đổi mới là ưu tiên hàng đầu: đó là giá trị cuối cùng trong danh sách và cũng là bản năng đầu tiên. Năm 2026, điều đó có nghĩa là đưa cảnh 3D và các dải kịch bản vào một công cụ dự báo. Năm 2027, điều đó có nghĩa là tìm thêm những bài toán đáng giải cho những người đang vận hành hoạt động thực tế.",
          "__SUBTITLE__:Những câu chuyện trên blog năm 2026",
          "Chúng tôi bắt đầu viết vào tháng 10 năm 2026 với bài Introducing LoBot LLC: building future-ready decision tools, phần giới thiệu công khai về công ty, sứ mệnh và các sản phẩm dự kiến làm.",
          "Một số bài đến từ thế giới xung quanh. How Operation Epic Fury inspired LoBot TecnoIndicator giải thích cách biến động địa chính trị tạo nên nhu cầu về dự báo năng lượng minh bạch, nhanh chóng. How Cathay Cargo Terminal powers HKIA daily logistics quan sát một trong những hoạt động vận tải hàng không nhộn nhịp nhất thế giới và những bài học cho phần mềm logistics.",
          "Những bài khác đến từ nguyên tắc. Lobot's stance on user privacy and security nêu rõ quan điểm của chúng tôi về dữ liệu và niềm tin. LoBot's first milestone: over 500 commits and 100 pull requests across every repository đánh dấu nhịp độ tháng 11. LoBot TecnoIndicator version 1.0 is here công bố lần ra mắt chính thức, và LoBot TecnoIndicator is back ghi lại quá trình khôi phục sau sự cố Vercel.",
          "Chúng tôi không phải nhà xuất bản, nhưng viết buộc phải rõ ràng. Mỗi bài đều có ba ngôn ngữ, mọi khẳng định đều có thể kiểm chứng bằng mã nguồn, và mọi sai sót đều được giữ lại công khai sau khi đính chính.",
          "__SUBTITLE__:Sứ mệnh và giá trị",
          "Sứ mệnh của chúng tôi gồm bốn phần: trao quyền và trả lại quyền kiểm soát cho doanh nghiệp, đổi mới sáng tạo bằng AI, giữ mã nguồn mở làm trung tâm và mở rộng năng lực cho mọi doanh nghiệp. Mọi thứ khác — công nghệ, thiết kế, blog, cảnh 3D — đều phục vụ bốn câu đó.",
          "Năm 2026 dạy chúng tôi rằng sứ mệnh này chủ yếu nói về niềm tin: tin vào những con số, tin vào mã nguồn, và tin rằng công ty vẫn sẽ trả lời khi có sự cố. Chúng tôi sẽ tiếp tục giành lấy cả ba.",
          "__SUBTITLE__:Cùng xây dựng với LoBot trong năm 2027",
          "2027 là năm chúng tôi muốn phát triển công ty một cách có chủ đích. Chúng tôi sẽ tiếp tục hoàn thiện TecnoIndicator, xây dựng những công cụ hữu ích tương tự cho quản lý doanh nghiệp và logistics, và mở rộng cánh cửa hơn nữa cho những ai muốn cùng chúng tôi làm điều đó.",
          "Nếu bạn quan tâm đến mã nguồn mở, AI ứng dụng vào những quyết định thật và phần mềm được làm chỉn chu, tôn trọng người dùng, LoBot có chỗ cho bạn. Dù bạn là kỹ sư, nhà thiết kế, chuyên gia dữ liệu, nhà phân tích hay chỉ là người muốn thử công cụ và nói cho chúng tôi biết điều gì chưa ổn, chúng tôi rất mong được lắng nghe.",
          "Chúng tôi là một nhóm nhỏ, nhanh nhẹn, AI-native, làm việc công khai và luôn gần gũi người dùng. Hãy giúp chúng tôi làm cho năm tới của LoBot tốt hơn năm vừa qua: mở một pull request, gửi phản hồi, hoặc ứng tuyển trực tiếp.",
          "Cảm ơn từng người đóng góp, từng bot, từng người dùng và từng độc giả đã theo dõi chúng tôi trong năm 2026. Hẹn gặp lại trong năm 2027.",
          "__CAREERS_CTA__",
        ],
      },
    } satisfies BlogTranslations,
  },
  {
    slug: "lobot-tecnoindicator-fully-restored",
    author: "LoBot LLC Team",
    coverEmoji: "✅",
    coverImage: "/images/blog/lobot tecnoindicator restored.png",
    publishedAt: "2026-12-22",
    translations: {
      en: {
        title: "LoBot TecnoIndicator is back",
        excerpt:
          "LoBot TecnoIndicator is fully restored after a Vercel infrastructure accident, and we thank the Technology Department for bringing it back.",
        body: [
          "LoBot TecnoIndicator is now fully restored. Shortly after LoBot launched, an accident in our Vercel infrastructure brought the whole service down.",
          "For over a week, members of our Technology Department mustered everything they could to fix the infrastructure and bring the whole service back.",
          "We are sincerely grateful to them for sticking with the repair and bringing LoBot TecnoIndicator back.",
          "__LAUNCH_CTA__",
        ],
      },
      es: {
        title: "LoBot TecnoIndicator vuelve a estar operativo",
        excerpt:
          "LoBot TecnoIndicator está completamente restablecido tras un accidente en la infraestructura de Vercel, y agradecemos al departamento de Tecnología por su trabajo.",
        body: [
          "LoBot TecnoIndicator ahora está completamente restablecido. Poco después del lanzamiento de LoBot, un accidente en la infraestructura de Vercel de LoBot dejó todo el servicio fuera de línea.",
          "Durante más de una semana, los miembros del departamento de Tecnología emplearon todo lo que tenían a su alcance para reparar la infraestructura y recuperar el servicio.",
          "Les estamos muy agradecidos por su constancia y por recuperar LoBot TecnoIndicator.",
          "__LAUNCH_CTA__",
        ],
      },
      vi: {
        title: "LoBot TecnoIndicator trở lại sau sự cố",
        excerpt:
          "Toàn bộ dịch vụ của LoBot TecnoIndicator đã hoạt động trở lại sau hơn một tuần bộ phận Technology sửa chữa hạ tầng Vercel.",
        body: [
          "Toàn bộ dịch vụ của LoBot TecnoIndicator đã hoạt động trở lại. Không lâu sau khi LoBot ra mắt, một sự cố trong hạ tầng Vercel của LoBot khiến toàn bộ dịch vụ ngừng hoạt động.",
          "Các nhân viên thuộc department Technology đã và dốc hết tâm hết sức để sửa hạ tầng.",
          "LoBot muốn gửi lời cảm ơn chân thành và sâu sắc cho các nhân viên của chúng tôi vì đã kiên trì suốt hơn một tuần để đưa dịch vụ hoạt động trở lại.",
          "__LAUNCH_CTA__",
        ],
      },
    } satisfies BlogTranslations,
  },
  {
    slug: "lobot-tecnoindicator-v1-0-official-launch",
    author: "LoBot LLC Team",
    coverEmoji: "🚀",
    coverImage: "/images/blog/lobot tecnoindicator release v1.0.png",
    publishedAt: "2026-12-04",
    translations: {
      en: {
        title:
          "LoBot TecnoIndicator version 1.0 is here",
        excerpt:
          "LoBot officially launches LoBot TecnoIndicator version 1.0: a browser-based studio for ten-year oil, electricity and water forecasts, with scenario bands, AI strategies, alerts and exports.",
        body: [
          "__SUBTITLE__:The announcement",
          "LoBot TecnoIndicator version 1.0 is officially live. Our flagship product turns publicly sourced data into ten-year forecasts for oil, electricity and water, computed in the browser and ready to use in seconds. No black box, no waiting: just a clear view of what energy and water costs could look like over the next decade.",
          "__SUBTITLE__:What v1.0 delivers",
          "The studio covers five regions — the Americas, Europe, Asia, Africa and Oceania — with low, average and high scenario bands around every forecast. Twelve key drivers and an eight-factor correlation matrix show what moves the market prices. AI-curated strategies turn the numbers into options, price-threshold alerts arrive as in-app notifications, and results export as PNG, CSV or Markdown.",
          "__IMAGE__:/images/blog/lobot tecnoindicator energy forecast.png|A ten-year energy price forecast with low, average and high scenario bands|Scenario bands put a realistic range around every ten-year price forecast.",
          "__SUBTITLE__:What it means for your business",
          "For business owners and logistics managers, timing is everything. Plan fuel, power and water costs before contracts, routes and budgets are locked. Fewer surprises, faster decisions, and a defensible basis for the next negotiation.",
          "Open the forecast studio now - so your business can adapt with better confidence!",

          "__LAUNCH_CTA__",
        ],
      },
      es: {
        title:
          "LoBot TecnoIndicator estrena official la versión 1.0.",
        excerpt:
          "LoBot lanza oficialmente LoBot TecnoIndicator versión 1.0: un estudio de pronósticos a diez años de petróleo, electricidad y agua, con bandas de escenario, estrategias con IA, alertas y exportación.",
        body: [
          "__SUBTITLE__:El anuncio",
          "LoBot TecnoIndicator versión 1.0 ya está disponible oficialmente.",
          "Nuestras producto insignia convierte datos públicos en pronósticos a diez años para el petróleo, la electricidad y el agua. Todo se calcula en el navegador, sin cajas negras ni esperas: una imagen clara de lo que pueden costar la energía y el agua durante la próxima década.",
          "__SUBTITLE__:Qué ofrece la versión 1.0",
          "El estudio cubre cinco regiones —Américas, Europa, Asia, África y Oceanía— con bandas de escenario bajo, medio y alto en cada pronóstico. Doce factores clave y una matriz de correlación de ocho factores muestran qué afectar los precios del mercado. Las estrategias de IA convierten los números en opciones; las alertas por umbral de precio avisan en la aplicación; los resultados se exportan en PNG, CSV o Markdown.",
          "__IMAGE__:/images/blog/lobot tecnoindicator energy forecast.png|Pronóstico energético a diez años con bandas de escenario baja, media y alta|Las bandas de escenario sitúan cada pronóstico a diez años en un rango realista.",
          "__SUBTITLE__:Qué significa para su empresa",
          "Para propietarios de negocios y responsables de logística, el momento lo es todo. Planifique los costes de combustible, electricidad y agua antes de cerrar contratos, rutas y presupuestos. Menos sorpresas, decisiones más rápidas y una base sólida para la próxima negociación.",
          "Abra ahora el estudio de pronósticos - así que tú negocios puerde adaptarse con confianza!",

          "__LAUNCH_CTA__",
        ],
      },
      vi: {
        title: "LoBot TecnoIndicator version 1.0 đã được chính thức ra mắt.",
        excerpt:
          "LoBot chính thức ra mắt LoBot TecnoIndicator phiên bản 1.0: dự báo giá dầu, điện và nước lên đến 10 năm, kèm kịch bản, khuyến nghị AI, cảnh báo và xuất dữ liệu.",
        body: [
          "__SUBTITLE__:Ra mắt chính thức",
          "LoBot TecnoIndicator phiên bản 1.0 chính thức ra mắt.",
          "Sản phẩm chủ lực của chúng tôi có thể dự báo giá dầu, điện và nước trong 10 năm tới từ dữ liệu công khai. Mô hình chạy hoàn toàn trên trình duyệt. Doanh nghiệp nhìn rõ chi phí năng lượng và nước trong thập kỷ tới.",
          "__SUBTITLE__:Những gì phiên bản 1.0 mang lại",
          "Sản phẩm của chúng tôi bao phủ năm khu vực: châu Mỹ, châu Âu, châu Á, châu Phi, châu Đại Dương. Mỗi dự báo có ba kịch bản: thấp, trung bình, cao. 12 yếu tố và ma trận tương quan 8 yếu tố chỉ rõ tác nhân làm biến động giá thành trên thị trường. AI đề xuất chiến lược. Cảnh báo ngưỡng giá báo ngay trong ứng dụng. Dữ liệu xuất sang PNG, CSV hoặc Markdown.",
          "__IMAGE__:/images/blog/lobot tecnoindicator energy forecast.png|Biểu đồ dự báo năng lượng 10 năm với ba kịch bản giá|Ba kịch bản giúp doanh nghiệp thấy khoảng giá thực tế của thập kỷ tới.",
          "__SUBTITLE__:Ý nghĩa với doanh nghiệp và quản lý logistics",
          "Đối với chủ doanh nghiệp và quản lý logistics, thời điểm có ý nghĩa quyết định. Hãy tính chi phí nhiên liệu, điện và nước trước khi ký hợp đồng, chốt tuyến và ngân sách. Ít bất ngờ hơn, quyết định nhanh hơn, đàm phán chắc chắn hơn.",
          "Trải nghiệm ngay LoBot TecnoIndicator - để doanh nghiệp của bạn chủ động ứng biến trước mọi tình huống!",

          "__LAUNCH_CTA__",
        ],
      },
    } satisfies BlogTranslations,
  },
  {
    slug: "lobot-first-milestone",
    author: "LoBot LLC Team",
    coverEmoji: "🏆",
    coverImage: "/images/blog/lobot first milestone.png",
    publishedAt: "2026-11-30",
    translations: {
      en: {
        title: "LoBot's first milestone: over 500 commits and 100 pull requests across every repository",
        excerpt:
          "Every LoBot repository has now passed 500 commits and 100 pull requests - a quiet, yet very hard-earned milestone that belongs to everyone who built this sacred platform.",
        body: [
          "When LoBot was formed, our Technology department was only a handful of Software and DevOps engineers. There was no grand plan for a large platform, only a shared determination to build things properly and to make them last.",
          "__SUBTITLE__:From a Small Team to a Solid Foundation",
          "Today, every LoBot repository has passed 500 commits and 100 pull requests. Those numbers are the visible trace of thousands of late debugging sessions, careful code reviews, rebuilt pipelines and patient refactors. The infrastructure we rely on now exists because our engineers kept choosing quality over shortcuts, time and time again.",
          "__SUBTITLE__:Credit Beyond the Code",
          "A milestone like this is never only about code. Colleagues across R&D, Operations (HR and ER), and MarCom (Content Manager and Graphic Designer) brought ideas that shaped how LoBot works. Their innovative thinking defined our governance model, from how decisions are made and shared to how our people are supported and our story is told.",
          "__SUBTITLE__:Thank You, and What Comes Next",
          "To every engineer, designer, operator and creator who contributed: congratulations! You turned a small team's ambition into a platform that others can trust, use and build their platforms on. This first milestone is a reason to be proud, not a place to stop. The next hundred pull requests are waiting, and so is the next group of people who will build with us!",
          "Ready to help us reach the next milestone? Join the LoBot team today.",
          "__CAREERS_CTA__",
        ],
      },
      es: {
        title: "El primer hito de LoBot: más de 500 commits y 100 pull requests en todos los repositorios",
        excerpt:
          "Todos los repositorios de LoBot ya superan los 500 commits y las 100 pull requests. Un hito silencioso, ganado con esfuerzo, que pertenece a todos los que lo construyeron sagrado.",
        body: [
          "Cuando se formó LoBot, nuestro departamento de Tecnología era apenas un puñado de ingenieros de software y DevOps. No había un plan grandioso para una plataforma enorme, solo una determinación compartida de hacer las cosas bien y de que perduraran.",
          "__SUBTITLE__:De un equipo pequeño a una base sólida",
          "Hoy, cada repositorio de LoBot ha superado los 500 commits y las 100 pull requests. Esas cifras son el rastro visible de incontables sesiones de depuración, revisiones de código cuidadosas, pipelines reconstruidos y refactorizaciones pacientes. La infraestructura en la que confiamos hoy existe porque nuestros ingenieros eligieron una y otra vez la calidad frente a los atajos.",
          "__SUBTITLE__:El crédito va más allá del código",
          "Un hito así nunca depende solo del código. Colegas de I+D, Operaciones (RR. HH. y ER) y MarCom (gestora de contenidos y diseñador gráfico) aportaron ideas que dieron forma a la manera en que funciona LoBot. Su pensamiento innovador definió nuestro modelo de gobernanza, desde cómo se toman y comparten las decisiones hasta cómo apoyamos a nuestra gente y contamos nuestra historia.",
          "__SUBTITLE__:Gracias, y lo que viene después",
          "A cada ingeniero, diseñador, operador y creador que contribuyó: felicidades! Convirtieron la ambición de un equipo pequeño en una plataforma en la que otros pueden confiar, uso y construir sus plataformas. Este primer hito es motivo de orgullo. Las próximas cien pull requests nos esperan, y también la siguiente generación de personas que construirá con nosotros!",
          "¿Listo para ayudarnos a alcanzar el próximo hito? Únete hoy al equipo de LoBot.",
          "__CAREERS_CTA__",
        ],
      },
      vi: {
        title: "Cột mốc đầu tiên của LoBot: hơn 500 commit và 100 pull request trên mọi repository",
        excerpt:
          "Mọi repo của LoBot nay đã vượt 500 commit và 100 pull request. Một cột mốc tuy lặng lẽ, nhưng đã đạt được bằng nỗ lực, mồ hồi của tất cả những ai đã gây dựng nền tảng thiêng liêng này.",
        body: [
          "Khi LoBot được thành lập, bộ phận Technology của chúng tôi cũng chỉ bao gồm một nhóm nhỏ kỹ sư Phần mềm và DevOps. Không có kế hoạch lớn lao cho một nền tảng đồ sộ, chỉ có quyết tâm chung là làm mọi thứ thật đúng đắn và bền vững.",
          "__SUBTITLE__:Từ một đội nhỏ đến nền tảng vững chắc",
          "Hôm nay, mọi kho mã của LoBot đã cán mốc 500 commit và 100 pull request. Những con số ấy là dấu vết hữu hình của vô số buổi bug fix khác nhau, các đợt review mã nguồn tỉ mỉ, hệ thống pipeline luôn được xây dựng và tái cấu trúc kiên nhẫn. Các hệ thống cơ sở hạ tầng mà chúng ta dựa vào hôm nay có được là nhờ các developer luôn ưu tiên chất lượng hơn cả số lượng.",
          "__SUBTITLE__:Ghi nhận vượt ra ngoài mã nguồn",
          "Một cột mốc như thế không bao giờ chỉ là chuyện của mã nguồn. Các đồng nghiệp ở R&D, Operations (HR và ER) và MarCom (Content Manager và Graphic Designer) đã đưa ra những ý tưởng mang tính sáng tạo định hình cách LoBot vận hành trong thời đại ngày nay. Tư duy đổi mới của họ đã góp phần xác lập mô hình quản trị của chúng tôi, từ cách đưa ra và chia sẻ quyết định, đến cách chúng tôi hỗ trợ con người và chia sẻ câu chuyện của mình.",
          "__SUBTITLE__:Cảm ơn, và chặng đường phía trước",
          "Gửi đến mọi kỹ sư, nhà thiết kế, người vận hành và người sáng tạo đã đóng góp: xin chúc mừng các bạn! Các bạn đã biến tham vọng của một đội nhỏ thành một nền tảng mà mọi người đều có thể tin tưởng sử dụng và phát triển nền tảng của họ dựa trên nền tảng của chúng mình. Cột mốc đầu tiên này là một điều chúng tôi cảm thấy luôn tự hào. Hơn 1000 pull request tiếp theo đang chờ, cùng với những người sẽ cùng chúng ta xây dựng và viết tiếp tương lai của LoBot!",
          "Sẵn sàng giúp chúng tôi chạm tới cột mốc tiếp theo? Hãy tham gia đội ngũ LoBot ngay hôm nay.",
          "__CAREERS_CTA__",
        ],
      },
    } satisfies BlogTranslations,
  },
  {
    slug: "lobots-stance-on-user-privacy-and-security",
    author: "LoBot LLC Team",
    coverEmoji: "🔒",
    coverImage: "/images/blog/lobot privacy & security.png",
    publishedAt: "2026-11-18",
    translations: {
      en: {
        title: "LoBot's stance on user privacy and security",
        excerpt: "Big Tech's data practices, vendor lock-in, hidden fees and censorship-by-protection are reshaping the balance of power between companies and users. LoBot sets out a different model: minimal sign-in, open and portable software, public data, honest pricing and a 100% refund guarantee.",
body: [
           "__SUBTITLE__:The Data Bargain",
           "The modern internet runs on a bargain users never accepted: free services for their behavior and data. A 2024 FTC report found major platforms amassed vast user data while promising privacy [1]. The gap between promises and reality was so wide it demanded public accountability. This gap is no engineering accident; it is the predictable result of business models where user data and attention are products, and shareholder returns are measured quarterly.",
           "The consequences extend beyond advertising. The same infrastructure that profiles consumers also decides access to essential services, operating under laws that clash with users outside the U.S. The U.S. CLOUD Act lets American authorities compel providers to hand over data stored overseas, creating conflict with European data-protection rules [3]. The Electronic Frontier Foundation warns such laws turn data protection into geopolitical bargaining, risking a global race to the bottom where power determines who is protected. This technical question about server location is, in practice, a power struggle between a corporation and the person whose life is recorded in its databases.",
           "__SUBTITLE__:The Cost of Leaving",
           "__IMAGE__:/images/blog/vendor lock in.png|A visual metaphor of a user constrained by proprietary technology and closed platforms|Vendor lock-in turns a convenient service into a dependency that is costly to leave.",
           "Power becomes most visible when a company controls both the data and the only practical route to it. Vendor lock-in is the quiet mechanism: a file format that cannot be exported cleanly, a workspace that cannot be replicated elsewhere, an API that changes without notice. Once business has stored years of work in such a system, switching costs are no longer theoretical.",
           "__IMAGE__:/images/blog/predatory pricing.png|Conceptual image of aggressive, misleading price offers|Predatory pricing hides the full cost until leaving a service becomes too expensive.",
           "Predatory pricing follows the same logic from the opposite direction: a low introductory price or hidden departure costs makes the initial decision look rational, while exit becomes prohibitively expensive. Adobe's 2024 subscription transition illustrated this pattern. Reuters reported that the U.S. government sued Adobe for failing to disclose early-termination fees and making cancellation harder than sign-up [5]. In March 2026, Reuters reported that Adobe agreed to pay tens of millions to resolve the case [12]. Whether viewed as accountability or business cost, the lesson for customers is the same: a price not fully disclosed is not a trustworthy price.",
           "__IMAGE__:/images/blog/adobe scandal.png|Editorial imagery relating to the Adobe subscription and hidden-fee controversy|The 2024 Adobe case showed how cancellation terms and termination fees can become a legal dispute.",
           "The same loss of control extends to hidden fees. A monthly charge can be accompanied by mandatory add-ons, auto-renewing terms, or a 'forecast' product whose limitations are described only in unread documents. The FTC's rule on unfair or deceptive fees, codified at 16 CFR Part 464, was written to address pricing structures that hide true costs [8]. Forecasting services deserve scrutiny: a model that quietly changes inputs or presents a projection as a guarantee can cost a business far more than the subscription fee. In both cases, users are asked to trust the seller's presentation rather than verify underlying terms — exactly the trust the Adobe litigation showed can be misplaced [5], [12].",
           "__SUBTITLE__:Your Data, Their Weapon",
           "Stolen data and unauthorized sharing complete the picture. Security lapses expose information users never agreed to publish, while legal data flows move the same information to data brokers, advertisers, and political consultants. In its Mobilewalla statement, FTC leadership described the company's alleged collection and use of sensitive location data as an invasion of privacy that demanded action [2]. The issue is not just the single breach that makes headlines. It is the routine aggregation of location history, purchase records, and device identifiers into profiles no individual ever assembled about themselves — profiles that can be bought, sold, and acted upon without their knowledge [1], [2]. When a platform treats a person as a database row to be monetized, the security of that database is inseparable from the ethics of the business.",
           "Censorship carried out in the name of 'better protection' mirrors this imbalance. Privacy and safety are legitimate goals but also justifications for controlling what users may see and say. EFF has documented how courts and regulators can be pressed to treat content moderation and age-assurance mandates as substitutes for genuine privacy protection, restricting lawful speech [6]. Once a platform accepts it must filter expression to keep users safe, 'unsafe' becomes corporate policy, not individual choice — shifting with advertising pressures, political demands, or management sensibilities [6]. The record shows what happens when these platforms are asked to route user data to the state. EFF reports ICE and DHS served administrative subpoenas on Meta, Google, Reddit, and X for subscriber data on protesters and critics; several were withdrawn after court challenges [13]. Google handed an international student's data to ICE in May 2025 after a protest, without notifying him [14]. A class action alleges Telenor passed data on 1,200+ customers — including locations — to Myanmar's junta, enabling arrests, torture, and executions [15]. A U.S. judge blocked Meta from sharing Instagram users' identities with DHS after comments on a border patrol agent [16]. These cases are at different stages; some were withdrawn or blocked, and Myanmar claims are allegations in a pending lawsuit. Together they show compliance pipelines can be turned against dissent, and in extreme cases data handed to authorities contributed to arrests. A service that silently edits the public conversation while claiming to protect you is not protecting your autonomy.",
           "__IMAGE__:/images/blog/digital censorship.png|Digital censorship and content-control imagery|Censorship justified as protection can become a mechanism for controlling lawful expression.",
           "__SUBTITLE__:A Different Model",
           "LoBot was built around different assumptions. Our services almost never require user accounts. When verification is genuinely necessary — for example to secure access to a purchased tool — we ask for an email address and nothing more. There is no advertising profile to assemble, no behavioral history to sell, no reason for users to hand over a phone number, social identity, or photograph to read documentation or try a tool. The design is deliberately unremarkable: we collect the minimum needed to deliver the service, explain why we need it, and do not build a business around accumulating more of it. 🔒",
           "__IMAGE__:/images/blog/privacy respecting system.png|Concept illustration of a privacy-respecting, minimal-data software system|LoBot's systems are designed so that using a product does not require surrendering a personal profile.",
           "Portability is the second pillar. LoBot tools are built to work across operating systems and hardware rather than forcing upgrades to particular platforms. Users should be able to run a tool on the machine they already own, keep files in inspectable formats, and move work elsewhere without asking permission. Where practical, our software is released as open source: you can read it, modify it, redistribute it, and, when the architecture allows, host it yourself. That is not a marketing gesture. Open code is a way of making promises that can be checked — any user or independent engineer can verify that a program does what its documentation says and change it if it does not. A closed system asks for faith; an open one invites inspection.",
           "Our data sources reflect the same preference for the verifiable and the public. The energy and commodity context in our analyses draws on openly published statistics from institutions such as the International Energy Agency, which has expanded free access to its country and regional data [9]. Water and agriculture information comes from FAO's AQUASTAT system, a global reference built on publicly shared national data [10]. We use these sources because a claim that cannot be checked by the reader is not evidence — it is an instruction to trust the author. A recent Science editorial argued that free climate and weather data are a public good that underpins research and resilience [7]. We take the same view of the data that feeds our products: where underlying facts can be published, they should be.",
           "The commercial model is intentionally plain. LoBot publishes transparent monthly, annual, and one-time prices, stating what is included rather than relying on dark patterns at checkout. If a service is unavailable, or support fails to meet advertised standards, we offer a 100% refund — consistent with the FTC principle that a satisfaction guarantee must be honored on the terms presented to the customer [11]. We do not use an introductory price that quietly triples, a cancellation flow with a dozen steps, or a fee disclosed only in the small print. Our pricing should survive the same scrutiny regulators now apply to the Adobe case [5], [12]. 🤝",
           "__IMAGE__:/images/blog/transparent pricing.png|Graphic representing clear, published and honest pricing|Transparent pricing means the amount you see is the amount you pay, with a real refund policy behind it.",
           "__SUBTITLE__:A Personal Stake",
           "This position is also personal. Many staff members use public social platforms in their own names, and several have reported privacy infringements by large tech companies — unexpected data collection, opaque moderation decisions, or difficulties deleting information that should never have been retained. These experiences are not abstract to us; they are part of why this subject is not a theoretical exercise in corporate social responsibility. When a colleague cannot control what a platform does with their own posts and personal details, a policy document about 'user empowerment' rings hollow.",
           "None of this makes LoBot a charity, and we do not pretend that running reliable software is free. It means we have chosen a narrower, more accountable path: collect less, lock no one in, publish the sources, show the full price, and refund customers when we fail. The concentration of data and power in a handful of platforms is not inevitable — it is the cumulative result of design decisions that favored surveillance, friction, and silence over clarity and consent. Therefore, the alternative shall not be built by complaining about the problem alone. It is built, one ordinary product decision at a time, by teams willing to make privacy and security the default rather than the premium option. That is the stance we intend to keep, and we invite users to hold us accountable for our actions. ✅",
         ],
        references: [
          {
            label: "Federal Trade Commission, “A Look Behind the Screens: Examining the Data Practices of Social Media and Video Streaming Services,” FTC, Sep. 11, 2024. [Online]. Available: https://search.ftc.gov/system/files/ftc_gov/pdf/Social-Media-6b-Report-9-11-2024.pdf (accessed: Nov. 18, 2026)",
            url: "https://search.ftc.gov/system/files/ftc_gov/pdf/Social-Media-6b-Report-9-11-2024.pdf",
          },
          {
            label: "Federal Trade Commission, “Statement of Chair Khan, Commissioner Bedoya and Commissioner Slaughter on Mobilewalla Matter,” FTC, Jul. 2024. [Online]. Available: https://search.ftc.gov/system/files/ftc_gov/pdf/statement-khan-bedoya-slaughter-mobilewalla.pdf (accessed: Nov. 18, 2026)",
            url: "https://search.ftc.gov/system/files/ftc_gov/pdf/statement-khan-bedoya-slaughter-mobilewalla.pdf",
          },
          {
            label: "Electronic Privacy Information Center, “The CLOUD Act,” EPIC, 2026. [Online]. Available: https://epic.org/the-cloud-act/ (accessed: Nov. 18, 2026)",
            url: "https://epic.org/the-cloud-act/",
          },
          {
            label: "Electronic Frontier Foundation, “The U.S. CLOUD Act and EU Privacy: A Race to the Bottom?,” EFF, Apr. 2018. [Online]. Available: https://www.eff.org/deeplinks/2018/04/us-cloud-act-and-eu-privacy-protection-race-bottom (accessed: Nov. 18, 2026)",
            url: "https://www.eff.org/deeplinks/2018/04/us-cloud-act-and-eu-privacy-protection-race-bottom",
          },
          {
            label: "Reuters, “US sues Adobe over subscription plan disclosures,” Reuters, Jun. 17, 2024. [Online]. Available: https://www.reuters.com/technology/us-sues-adobe-over-subscription-plan-disclosures-2024-06-17/ (accessed: Nov. 18, 2026)",
            url: "https://www.reuters.com/technology/us-sues-adobe-over-subscription-plan-disclosures-2024-06-17/",
          },
          {
            label: "Electronic Frontier Foundation, “A Court Says California Can Try to Protect Privacy, Not Censor the Internet,” EFF, Aug. 2024. [Online]. Available: https://www.eff.org/deeplinks/2024/08/court-california-try-privacy-law-not-online-censorship (accessed: Nov. 18, 2026)",
            url: "https://www.eff.org/deeplinks/2024/08/court-california-try-privacy-law-not-online-censorship",
          },
          {
            label: "Science, “Editorial: Free climate and weather data are a public good,” Science, 2025. [Online]. Available: https://www.science.org/doi/full/10.1126/science.aec8146 (accessed: Nov. 18, 2026)",
            url: "https://www.science.org/doi/full/10.1126/science.aec8146",
          },
          {
            label: "Federal Trade Commission, “Unfair or Deceptive Fees, 16 CFR Part 464,” eCFR, 2024. [Online]. Available: https://www.ecfr.gov/current/title-16/chapter-I/subchapter-D/part-464 (accessed: Nov. 18, 2026)",
            url: "https://www.ecfr.gov/current/title-16/chapter-I/subchapter-D/part-464",
          },
          {
            label: "International Energy Agency, “IEA makes more of its data and statistics freely available through upgraded Countries and Regions pages,” IEA, 2024. [Online]. Available: https://www.iea.org/news/iea-makes-more-of-its-data-and-statistics-freely-available-through-upgraded-countries-and-regions-pages (accessed: Nov. 18, 2026)",
            url: "https://www.iea.org/news/iea-makes-more-of-its-data-and-statistics-freely-available-through-upgraded-countries-and-regions-pages",
          },
          {
            label: "Food and Agriculture Organization of the United Nations, “AQUASTAT — Global information system on water and agriculture,” FAO, 2026. [Online]. Available: https://www.fao.org/aquastat/en/overview/ (accessed: Nov. 18, 2026)",
            url: "https://www.fao.org/aquastat/en/overview/",
          },
          {
            label: "Federal Trade Commission, “Satisfaction Guarantees and Refunds, 16 CFR Part 239, Section 239.3,” eCFR, 2026. [Online]. Available: https://www.ecfr.gov/current/title-16/chapter-I/subchapter-B/part-239/section-239.3 (accessed: Nov. 18, 2026)",
            url: "https://www.ecfr.gov/current/title-16/chapter-I/subchapter-B/part-239/section-239.3",
          },
          {
            label: "Reuters, “Adobe to pay $75 million to resolve US lawsuit over fees, subscription cancellations,” Reuters, Mar. 13, 2026. [Online]. Available: https://www.reuters.com/world/adobe-pay-75-million-resolve-us-lawsuit-over-fees-subscription-cancellations-2026-03-13/ (accessed: Nov. 18, 2026)",
            url: "https://www.reuters.com/world/adobe-pay-75-million-resolve-us-lawsuit-over-fees-subscription-cancellations-2026-03-13/",
          },
          {
            label: "Electronic Frontier Foundation, “A List of ICE Subpoenas to Tech Companies,” EFF, 2026. [Online]. Available: https://www.eff.org/deeplinks/2026/08/list-ice-subpoenas-tech-companies (accessed: Nov. 18, 2026)",
            url: "https://www.eff.org/deeplinks/2026/08/list-ice-subpoenas-tech-companies",
          },
          {
            label: "Electronic Frontier Foundation, “Google Broke Its Promise to Me. Now ICE Has My Data,” EFF, 2026. [Online]. Available: https://www.eff.org/deeplinks/2026/04/google-broke-its-promise-me-now-ice-has-my-data (accessed: Nov. 18, 2026)",
            url: "https://www.eff.org/deeplinks/2026/04/google-broke-its-promise-me-now-ice-has-my-data",
          },
          {
            label: "The Guardian, “Norway’s state telecoms firm accused of helping Myanmar regime seize activists,” The Guardian, 2026. [Online]. Available: https://www.theguardian.com/global-development/2026/apr/16/norways-state-telecoms-firm-accused-of-helping-myanmar-regime-seize-activists (accessed: Nov. 18, 2026)",
            url: "https://www.theguardian.com/global-development/2026/apr/16/norways-state-telecoms-firm-accused-of-helping-myanmar-regime-seize-activists",
          },
          {
            label: "POLITICO, “Judge tells Meta not to share Instagram users’ information with Trump admin,” POLITICO, 2025. [Online]. Available: https://www.politico.com/news/2025/09/19/judge-tells-meta-not-to-share-instagram-users-information-with-dhs-00574094 (accessed: Nov. 18, 2026)",
            url: "https://www.politico.com/news/2025/09/19/judge-tells-meta-not-to-share-instagram-users-information-with-dhs-00574094",
          },
        ],
      },
      es: {
        title: "La postura de LoBot sobre la privacidad y la seguridad de los usuarios",
        excerpt: "Las prácticas de datos de las grandes tecnológicas, el bloqueo del proveedor, las comisiones ocultas y la censura en nombre de la protección están reconfigurando el equilibrio de poder entre empresas y usuarios. LoBot propone otro modelo: inicio de sesión mínimo, software abierto y portable, datos públicos, precios honestos y devolución íntegra del dinero.",
body: [
          "__SUBTITLE__:El pacto de los datos",
          "Internet moderno se sostiene en un pacto que la mayoría de usuarios nunca aceptó. Reciben servicios gratis o empaquetados. A cambio, su conducta, contactos y relaciones se recopilan, infieren y comercian. Un informe de la Comisión Federal de Comercio (FTC) de septiembre de 2024, fruto de dos años de investigación sobre redes sociales y plataformas de vídeo, concluyó que varios de los mayores servicios acumularon ingentes cantidades de datos personales mientras prometían privacidad [1]. La brecha entre lo que esas empresas decían y lo que sus sistemas hacían era lo bastante amplia como para exigir una rendición de cuentas sin precedentes [1]. Ese desfase no es un accidente de ingeniería. Es el resultado previsible de modelos de negocio donde la atención y los datos del usuario son el producto, y el beneficio trimestral para el accionista es la métrica que se mide.",
          "Las consecuencias no se limitan a la publicidad. Las mismas infraestructuras que perfilan consumidores deciden quién accede a servicios digitales esenciales, y operan bajo obligaciones legales que chocan con las expectativas de privacidad fuera de Estados Unidos. La Ley CLOUD permite a las autoridades estadounidenses exigir a proveedores que entreguen datos almacenados en servidores de otros países. El Electronic Privacy Information Center sostiene que esto entra en conflicto directo con las normas europeas de protección de datos [3]. La Electronic Frontier Foundation ha advertido que leyes así convierten la protección de datos personales en moneda de cambio geopolítica y alimentan una carrera hacia el abismo en la que decide la voz más fuerte, no el usuario con más razones para ser protegido [4]. Lo que parece una cuestión técnica sobre la ubicación de un servidor es, en la práctica, una lucha por el poder entre una corporación y la persona cuya vida queda registrada en sus bases de datos.",
          "__SUBTITLE__:El costo de irte",
          "__IMAGE__:/images/blog/vendor lock in.png|Metáfora visual de una persona limitada por tecnología propietaria y plataformas cerradas|El bloqueo del proveedor convierte un servicio cómodo en una dependencia costosa de abandonar.",
          "Esa lucha se vuelve más visible cuando una empresa controla a la vez los datos y la única vía práctica para acceder a ellos. El bloqueo del proveedor actúa como un mecanismo silencioso: un formato de archivo que no se exporta limpiamente, un espacio de trabajo que no se puede replicar en otro lugar, una interfaz de programación que cambia sin aviso. Cuando una empresa ha almacenado años de trabajo dentro de ese sistema, los costes de cambio dejan de ser teóricos.",
          "__IMAGE__:/images/blog/predatory pricing.png|Imagen conceptual de ofertas de precios agresivas y engañosas|Los precios depredadores ocultan el coste hasta que salir resulta demasiado caro.",
          "Los precios depredadores siguen la misma lógica desde el lado opuesto. Un precio de lanzamiento bajo, o un precio que oculta el coste real de marcharse, hace que la decisión inicial parezca racional y la salida final resulte prohibitiva. La transición de Adobe a suscripciones en 2024 ilustró ese patrón. Reuters informó de que el Gobierno estadounidense demandó a la empresa alegando que no divulgó con claridad las comisiones por cancelación anticipada e hizo más difícil darse de baja que registrarse [5]. En marzo de 2026, Reuters informó de que Adobe acordó pagar 75 millones de dólares para resolver el caso [12]. Tanto si se interpreta ese desenlace como rendición de cuentas como si se ve como el coste de hacer negocios, la lección para los clientes es la misma: un precio que no se divulga por completo no es un precio en el que se puede confiar.",
          "__IMAGE__:/images/blog/adobe scandal.png|Imagen editorial relacionada con la polémica sobre las suscripciones de Adobe y las comisiones ocultas|El caso de Adobe en 2024 mostró cómo las condiciones de cancelación y las comisiones pueden acabar en los tribunales.",
          "Las comisiones ocultas o engañosas extienden esa misma pérdida de control al precio del servicio. Una cuota mensual que parece modesta puede ir acompañada de complementos obligatorios, cláusulas de renovación automática o un servicio de pronóstico cuyas limitaciones reales solo se describen en un documento que nadie lee. La norma de la FTC sobre comisiones injustas o engañosas, codificada en 16 CFR Parte 464, se escribió precisamente para hacer frente a estructuras de precios que ocultan al consumidor el coste verdadero de un bien o servicio [8]. Los servicios de pronóstico merecen un escrutinio especial: un modelo que cambia discretamente sus entradas, o un proveedor que presenta una proyección como una garantía, puede costar a una empresa mucho más que la cuota de suscripción. En ambos casos se pide al usuario que confíe en la presentación del vendedor en lugar de verificar las condiciones subyacentes: exactamente la confianza que el litigio de Adobe demostró que puede resultar infundada [5], [12].",
          "__SUBTITLE__:Tus datos, su arma",
          "El robo de datos y la compartición no autorizada completan el cuadro. Las fallas de seguridad exponen información que los usuarios nunca aceptaron publicar, mientras flujos de datos perfectamente legales trasladan esa misma información a intermediarios de datos, anunciantes y consultores políticos. En su declaración sobre el caso Mobilewalla, la dirección de la FTC describió la presunta recopilación y uso de datos sensibles de localización como una invasión de la privacidad que exigía actuar [2]. El problema no es solo la filtración puntual que sale en los titulares. Es la agregación cotidiana del historial de ubicación, los registros de compra y los identificadores de dispositivo en perfiles que ninguna persona habría ensamblado sobre su propia vida: perfiles que se pueden comprar, vender y utilizar sin que ella lo sepa [1], [2]. Cuando una plataforma trata a una persona como una fila en una base de datos que hay que monetizar, la seguridad de esa base de datos resulta inseparable de la ética del negocio.",
          "La censura ejecutada en nombre de una «mejor protección» es el reflejo invertido del mismo desequilibrio. La privacidad y la seguridad son metas legítimas, pero también poderosas justificaciones para controlar lo que los usuarios ven y dicen. La EFF ha documentado cómo jueces y reguladores pueden ser presionados para tratar la moderación de contenidos y los mandatos de verificación de edad como sustitutos de la protección real de la privacidad, restringiendo la expresión legítima [6]. En cuanto una plataforma acepta filtrar la expresión para mantener a salvo a los usuarios, lo «peligroso» pasa a depender de la política corporativa —no de la elección individual— y puede cambiar con presiones publicitarias, exigencias políticas o la sensibilidad de un equipo directivo [6].",
          "__IMAGE__:/images/blog/digital censorship.png|Imágenes sobre censura digital y control de contenidos|La censura justificada como protección puede convertirse en un mecanismo para controlar la expresión legítima.",
          "El historial documentado muestra qué ocurre cuando a esas plataformas se les pide, en nombre de la aplicación de la ley, canalizar datos al Estado. Según la EFF, ICE y el Departamento de Seguridad Nacional enviaron citaciones a Meta, Google, Reddit y X para obtener datos de suscriptores de manifestantes y críticos; varias se retiraron tras impugnaciones judiciales [13]. En un caso que la EFF documentó, Google entregó a ICE en mayo de 2025 los datos de un estudiante extranjero tras una protesta, sin avisarle [14]. En una acción colectiva contra Telenor, operadora estatal noruega, los demandantes alegan que se entregaron a la junta militar de Myanmar datos de más de 1.200 clientes —incluidas sus ubicaciones—, facilitando arrestos, torturas y ejecuciones [15]. En EE. UU., un juez federal ordenó a Meta no compartir identidades de usuarios de Instagram con el DHS tras comentarios sobre un agente de la patrulla fronteriza [16]. Estos casos están en distintas fases; algunos se retiraron o bloquearon, y las alegaciones de Myanmar son de una demanda pendiente. Juntos muestran que los circuitos de cumplimiento normativo pueden volverse contra la disidencia y que, en casos extremos, los datos entregados a las autoridades contribuyeron a arrestos. Un servicio que silencia la conversación pública mientras dice protegerte no protege tu autonomía.",
          "__SUBTITLE__:Un modelo diferente",
          "LoBot se construyó sobre otro conjunto de supuestos. Nuestros servicios casi nunca exigen una cuenta de usuario. Cuando la verificación resulta realmente necesaria —por ejemplo, para asegurar el acceso a una herramienta adquirida— pedimos una dirección de correo electrónico y nada más. No hay un perfil publicitario que armar, ni un historial de conducta que vender, ni ninguna razón para que el usuario entregue un número de teléfono, una identidad social o una fotografía para leer documentación o probar una herramienta. El diseño es deliberadamente sobrio: recopilamos el mínimo necesario para prestar el servicio, explicamos por qué lo necesitamos y no montamos un negocio en torno a acumular más de él. 🔒",
          "__IMAGE__:/images/blog/privacy respecting system.png|Ilustración conceptual de un sistema de software que respeta la privacidad y usa pocos datos|Los sistemas de LoBot están diseñados para que usar un producto no exija entregar un perfil personal.",
          "La portabilidad es el segundo pilar. Las herramientas de LoBot están pensadas para funcionar en distintos sistemas operativos y tipos de hardware, en lugar de obligar a actualizar a una plataforma concreta. El usuario debería poder ejecutar una herramienta en el equipo que ya tiene, conservar sus archivos en formatos que pueda inspeccionar y llevar su trabajo a otro lugar sin pedir permiso. Cuando resulta factible, publicamos nuestro software como código abierto: puedes leerlo, modificarlo, redistribuirlo y, si la arquitectura lo permite, alojarlo tú mismo. No es un gesto de marketing. El código abierto es una forma de hacer promesas verificables: cualquier usuario o ingeniero independiente puede comprobar que un programa hace lo que dice su documentación y cambiarlo si no es así. Un sistema cerrado pide fe; uno abierto invita a la inspección.",
          "Nuestras fuentes de datos responden a la misma preferencia por lo verificable y lo público. El contexto energético y de materias primas de nuestros análisis se apoya en estadísticas publicadas abiertamente por instituciones como la Agencia Internacional de la Energía, que ha ampliado el acceso gratuito a sus datos nacionales y regionales [9]. La información sobre agua y agricultura procede del sistema AQUASTAT de la FAO, una referencia mundial construida con datos nacionales compartidos públicamente [10]. Utilizamos estas fuentes porque una afirmación que el lector no puede comprobar no es una prueba: es una instrucción para confiar en el autor. Un reciente editorial de Science sostuvo que los datos climáticos y meteorológicos abiertos son un bien público que sostiene la investigación y la resiliencia [7]. Sostenemos lo mismo respecto a los datos que alimentan nuestros productos: allí donde los hechos subyacentes puedan publicarse, deben publicarse.",
          "El modelo comercial es deliberadamente sencillo. LoBot publica precios transparentes mensuales, anuales y de pago único, e indicamos qué incluye cada opción en lugar de recurrir a patrones oscuros en el pago. Si un servicio no está disponible o nuestro soporte no alcanza el estándar que anunciamos, ofrecemos una devolución del 100 % del importe, una política coherente con el principio histórico de la FTC de que una garantía de satisfacción debe cumplirse en los términos presentados al cliente [11]. No aplicamos un precio introductorio que se triplica sin aviso, un proceso de cancelación con una docena de pasos ni una comisión revelada solo en la letra pequeña. Nuestros precios deberían resistir el mismo escrutinio que los reguladores aplican ahora al caso de Adobe [5], [12]. 🤝",
          "__IMAGE__:/images/blog/transparent pricing.png|Gráfico que representa precios claros, publicados y honestos|Un precio transparente significa que pagas exactamente lo que ves, con una política real de devolución detrás.",
          "__SUBTITLE__:Un interés personal",
          "Esta postura también es personal. Muchos miembros de nuestro equipo usan plataformas sociales públicas con su propio nombre y varios han denunciado vulneraciones de su privacidad por parte de grandes empresas tecnológicas: recopilación inesperada de datos, decisiones opacas de moderación o dificultades para eliminar información que nunca debió conservarse. Esas experiencias no nos resultan abstractas; explican en parte por qué este tema no es un ejercicio teórico de responsabilidad social corporativa. Cuando un compañero no puede controlar lo que una plataforma hace con sus propias publicaciones y datos personales, un documento de política sobre «empoderamiento del usuario» suena hueco.",
          "Nada de esto convierte a LoBot en una organización benéfica, y no fingimos que mantener software fiable sea gratis. Significa que hemos elegido un camino más estrecho y más responsable: recopilar menos, no encadenar a nadie, publicar las fuentes, mostrar el precio completo y devolver el dinero al cliente cuando fallamos. La concentración de datos y poder en un puñado de plataformas no es inevitable: es el resultado acumulado de decisiones de diseño que favorecieron la vigilancia, la fricción y el silencio frente a la claridad y el consentimiento. Por tanto, la alternativa no se construirá limitándose a denunciar el problema. Se construye, una decisión de producto corriente tras otra, con equipos dispuestos a convertir la privacidad y la seguridad en valor predeterminado y no en una opción premium. Esa es la postura que pretendemos mantener, y invitamos los nuestros usuarios a haznos responsables para nuestra acciónes. ✅",
        ],
        references: [
          {
            label: "Comisión Federal de Comercio (FTC), «A Look Behind the Screens: Examining the Data Practices of Social Media and Video Streaming Services», FTC, 11 sep. 2024. [En línea]. Disponible: https://search.ftc.gov/system/files/ftc_gov/pdf/Social-Media-6b-Report-9-11-2024.pdf (consultado: 18 nov. 2026)",
            url: "https://search.ftc.gov/system/files/ftc_gov/pdf/Social-Media-6b-Report-9-11-2024.pdf",
          },
          {
            label: "Comisión Federal de Comercio (FTC), «Declaración de la presidenta Khan y los comisionados Bedoya y Slaughter sobre el caso Mobilewalla», FTC, jul. 2024. [En línea]. Disponible: https://search.ftc.gov/system/files/ftc_gov/pdf/statement-khan-bedoya-slaughter-mobilewalla.pdf (consultado: 18 nov. 2026)",
            url: "https://search.ftc.gov/system/files/ftc_gov/pdf/statement-khan-bedoya-slaughter-mobilewalla.pdf",
          },
          {
            label: "Electronic Privacy Information Center, «The CLOUD Act», EPIC, 2026. [En línea]. Disponible: https://epic.org/the-cloud-act/ (consultado: 18 nov. 2026)",
            url: "https://epic.org/the-cloud-act/",
          },
          {
            label: "Electronic Frontier Foundation, «The U.S. CLOUD Act and EU Privacy: A Race to the Bottom?», EFF, abr. 2018. [En línea]. Disponible: https://www.eff.org/deeplinks/2018/04/us-cloud-act-and-eu-privacy-protection-race-bottom (consultado: 18 nov. 2026)",
            url: "https://www.eff.org/deeplinks/2018/04/us-cloud-act-and-eu-privacy-protection-race-bottom",
          },
          {
            label: "Reuters, «EE. UU. demanda a Adobe por la divulgación de sus planes de suscripción», Reuters, 17 jun. 2024. [En línea]. Disponible: https://www.reuters.com/technology/us-sues-adobe-over-subscription-plan-disclosures-2024-06-17/ (consultado: 18 nov. 2026)",
            url: "https://www.reuters.com/technology/us-sues-adobe-over-subscription-plan-disclosures-2024-06-17/",
          },
          {
            label: "Electronic Frontier Foundation, «Un tribunal permite a California proteger la privacidad, no censurar internet», EFF, ago. 2024. [En línea]. Disponible: https://www.eff.org/deeplinks/2024/08/court-california-try-privacy-law-not-online-censorship (consultado: 18 nov. 2026)",
            url: "https://www.eff.org/deeplinks/2024/08/court-california-try-privacy-law-not-online-censorship",
          },
          {
            label: "Science, «Editorial: Los datos climáticos y meteorológicos abiertos son un bien público», Science, 2025. [En línea]. Disponible: https://www.science.org/doi/full/10.1126/science.aec8146 (consultado: 18 nov. 2026)",
            url: "https://www.science.org/doi/full/10.1126/science.aec8146",
          },
          {
            label: "Comisión Federal de Comercio (FTC), «Unfair or Deceptive Fees, 16 CFR Part 464», eCFR, 2024. [En línea]. Disponible: https://www.ecfr.gov/current/title-16/chapter-I/subchapter-D/part-464 (consultado: 18 nov. 2026)",
            url: "https://www.ecfr.gov/current/title-16/chapter-I/subchapter-D/part-464",
          },
          {
            label: "Agencia Internacional de la Energía, «La AIE ofrece acceso gratuito a más datos y estadísticas en las páginas de países y regiones», AIE, 2024. [En línea]. Disponible: https://www.iea.org/news/iea-makes-more-of-its-data-and-statistics-freely-available-through-upgraded-countries-and-regions-pages (consultado: 18 nov. 2026)",
            url: "https://www.iea.org/news/iea-makes-more-of-its-data-and-statistics-freely-available-through-upgraded-countries-and-regions-pages",
          },
          {
            label: "Organización de las Naciones Unidas para la Alimentación y la Agricultura, «AQUASTAT — Sistema global de información sobre agua y agricultura», FAO, 2026. [En línea]. Disponible: https://www.fao.org/aquastat/en/overview/ (consultado: 18 nov. 2026)",
            url: "https://www.fao.org/aquastat/en/overview/",
          },
          {
            label: "Comisión Federal de Comercio (FTC), «Satisfaction Guarantees and Refunds, 16 CFR Part 239, Section 239.3», eCFR, 2026. [En línea]. Disponible: https://www.ecfr.gov/current/title-16/chapter-I/subchapter-B/part-239/section-239.3 (consultado: 18 nov. 2026)",
            url: "https://www.ecfr.gov/current/title-16/chapter-I/subchapter-B/part-239/section-239.3",
          },
          {
            label: "Reuters, «Adobe pagará 75 millones de dólares para resolver la demanda estadounidense por comisiones y cancelaciones», Reuters, 13 mar. 2026. [En línea]. Disponible: https://www.reuters.com/world/adobe-pay-75-million-resolve-us-lawsuit-over-fees-subscription-cancellations-2026-03-13/ (consultado: 18 nov. 2026)",
            url: "https://www.reuters.com/world/adobe-pay-75-million-resolve-us-lawsuit-over-fees-subscription-cancellations-2026-03-13/",
          },
          {
            label: "Electronic Frontier Foundation, «A List of ICE Subpoenas to Tech Companies», EFF, 2026. [En línea]. Disponible: https://www.eff.org/deeplinks/2026/08/list-ice-subpoenas-tech-companies (consultado: 18 nov. 2026)",
            url: "https://www.eff.org/deeplinks/2026/08/list-ice-subpoenas-tech-companies",
          },
          {
            label: "Electronic Frontier Foundation, «Google Broke Its Promise to Me. Now ICE Has My Data», EFF, 2026. [En línea]. Disponible: https://www.eff.org/deeplinks/2026/04/google-broke-its-promise-me-now-ice-has-my-data (consultado: 18 nov. 2026)",
            url: "https://www.eff.org/deeplinks/2026/04/google-broke-its-promise-me-now-ice-has-my-data",
          },
          {
            label: "The Guardian, «Norway's state telecoms firm accused of helping Myanmar regime seize activists», The Guardian, 2026. [En línea]. Disponible: https://www.theguardian.com/global-development/2026/apr/16/norways-state-telecoms-firm-accused-of-helping-myanmar-regime-seize-activists (consultado: 18 nov. 2026)",
            url: "https://www.theguardian.com/global-development/2026/apr/16/norways-state-telecoms-firm-accused-of-helping-myanmar-regime-seize-activists",
          },
          {
            label: "POLITICO, «Judge tells Meta not to share Instagram users' information with Trump admin», POLITICO, 2025. [En línea]. Disponible: https://www.politico.com/news/2025/09/19/judge-tells-meta-not-to-share-instagram-users-information-with-dhs-00574094 (consultado: 18 nov. 2026)",
            url: "https://www.politico.com/news/2025/09/19/judge-tells-meta-not-to-share-instagram-users-information-with-dhs-00574094",
          },
        ],
      },
      vi: {
        title: "Quan điểm của LoBot về quyền riêng tư và an toàn dữ liệu của người dùng",
        excerpt: "Thực tế thu thập dữ liệu của các tập đoàn công nghệ lớn, khóa hệ sinh thái, phí ẩn và kiểm duyệt nhân danh an toàn đang làm thay đổi cán cân quyền lực giữa doanh nghiệp và người dùng. LoBot đề xuất một mô hình khác: gần như không cần đăng nhập, phần mềm mở và di động, dữ liệu công khai, giá minh bạch và hoàn tiền 100%.",
        body: [
          "__SUBTITLE__:Thỏa thuận về dữ liệu",
          "Internet hiện đại vận hành trên một thỏa thuận mà đa số người dùng chưa từng ý thức chấp nhận: nhận dịch vụ miễn phí hoặc đóng gói, đổi lại hành vi, danh bạ và mối quan hệ được thu thập, suy luận và mua bán. Theo báo cáo Ủy ban Thương mại Liên bang Hoa Kỳ (FTC) công bố tháng 9 năm 2024 sau hai năm điều tra mạng xã hội và nền tảng phát video, một số dịch vụ lớn nhất tích lũy khối lượng dữ liệu người dùng khổng lồ trong khi đưa ra cam kết rộng rãi về quyền riêng tư [1]. FTC khẳng định khoảng cách giữa tuyên bố công khai và xử lý thực tế của thông tin cá nhân đủ lớn để đòi hỏi sự giải trình công khai chưa từng có [1]. Do đó, đây không phải tai nạn kỹ thuật phần mềm mà là hệ quả tất yếu của mô hình kinh doanh lấy sự chú ý và dữ liệu người dùng làm sản phẩm, còn lợi nhuận hàng quý trả cổ đông là chỉ số đo lường.",
          "Hệ quả không chỉ dừng ở quảng cáo. Cùng hạ tầng lập hồ sơ người tiêu dùng cũng quyết định ai được tiếp cận dịch vụ số thiết yếu, và ngày càng chịu nghĩa vụ pháp lý không phù hợp với kỳ vọng quyền riêng tư của người dùng ngoài nước Mỹ. Đạo luật CLOUD của Hoa Kỳ cho phép chính quyền buộc nhà cung cấp giao dữ liệu lưu trên máy chủ ở nước khác, và Trung tâm Thông tin Quyền riêng tư Điện tử (EPIC) cho biết điều này mâu thuẫn trực tiếp với quy định bảo vệ dữ liệu châu Âu [3]. Quỹ Biên giới Điện tử (EFF) cảnh báo các luật này biến dữ liệu cá nhân thành vật cược địa chính trị, đẩy thế giới vào cuộc đua xuống đáy mà người dùng xứng đáng nhất không phải là người được bảo vệ [4]. Vấn đề bề mặt là máy chủ đặt ở đâu; thực ra, đó là cuộc giằng co quyền lực giữa tập đoàn và người có cuộc đời được ghi trong cơ sở dữ liệu của nó.",
          "__SUBTITLE__:Khóa hệ sinh thái và định giá ăn mòn",
          "__IMAGE__:/images/blog/vendor lock in.png|Hình ảnh ẩn dụ về người dùng bị ràng buộc bởi công nghệ độc quyền và nền tảng đóng|Khóa hệ sinh thái biến một dịch vụ tiện lợi thành sự phụ thuộc khó thoát.",
          "Cuộc giằng co ấy lộ rõ nhất khi một công ty vừa nắm giữ dữ liệu, vừa là con đường thực tế duy nhất để truy cập vào nó. Khóa hệ sinh thái là cơ chế thầm lặng: định dạng tệp không xuất sang nơi khác trọn vẹn, không gian làm việc không sao chép được sang hệ thống khác, giao diện lập trình thay đổi mà không báo trước. Khi một doanh nghiệp đã lưu nhiều năm công việc vào hệ thống đó, chi phí chuyển đổi không còn là lý thuyết.",
          "__IMAGE__:/images/blog/predatory pricing.png|Hình ảnh minh họa các ưu đãi giá hung hăng và gây hiểu lầm|Định giá ăn mòn giấu chi phí thật cho đến khi rời đi trở nên quá đắt.",
          "Định giá ăn mòn đi theo logic ngược lại: mức giá khởi động thấp, hoặc mức giá che giấu chi phí thực sự của việc rời đi, khiến quyết định ban đầu trông hợp lý trong khi lối thoát sau này trở nên quá đắt. Trường hợp Adobe chuyển sang mô hình đăng ký năm 2024 là ví dụ điển hình. Theo Reuters, Chính phủ Hoa Kỳ kiện Adobe tháng 6 năm 2024, cáo buộc công ty này không công bố rõ phí hủy sớm và khiến hủy đăng ký khó hơn đăng ký [5]. Tháng 3 năm 2026, Reuters đưa tin Adobe đồng ý trả 75 triệu USD để chấm dứt vụ kiện [12]. Dù xem kết quả đó như trách nhiệm giải trình hay đơn giản là giá của việc kinh doanh, bài học cho khách hàng vẫn vậy: mức giá không được công bố trọn vẹn không đáng tin.",
          "__IMAGE__:/images/blog/adobe scandal.png|Hình ảnh biên tập liên quan đến tranh cãi về gói đăng ký và phí ẩn của Adobe|Vụ Adobe năm 2024 cho thấy điều khoản hủy và phí kết thúc hợp đồng có thể trở thành tranh chấp pháp lý.",
          "Phí ẩn hoặc phí lừa dối kéo dài sự mất kiểm soát đó sang mức giá của dịch vụ. Khoản phí hàng tháng trông khiêm tốn có thể đi kèm tiện ích bắt buộc, điều khoản gia hạn tự động, hoặc một sản phẩm \"dự báo\" mà giới hạn thực sự chỉ được mô tả trong tài liệu không ai đọc. Quy định của FTC về phí không công bằng hoặc lừa dối được quy định tại 16 CFR Phần 464, ra đời để xử lý cấu trúc giá che giấu chi phí thật sự của hàng hóa hay dịch vụ đối với người tiêu dùng [8]. Dịch vụ dự báo cần được soi kỹ: mô hình thay đổi dữ liệu đầu vào, hoặc người bán trình bày một dự báo như cam kết, có thể khiến doanh nghiệp tốn kém hơn cả phí đăng ký. Trong cả hai trường hợp, người dùng được yêu cầu tin vào cách người bán trình bày thay vì kiểm chứng các điều khoản gốc — chính là niềm tin mà vụ kiện Adobe đã chứng minh có thể được đặt sai chỗ [5], [12].",
          "__SUBTITLE__:Dữ liệu bị đánh cắp và môi giới dữ liệu và kiểm duyệt nhân danh bảo vệ",
          "Dữ liệu bị đánh cắp và chia sẻ trái phép hoàn thiện bức tranh. Sự cố bảo mật lộ thông tin mà người dùng chưa từng đồng ý công bố, trong khi luồng dữ liệu hợp pháp chuyển thông tin đó sang bên môi giới, nhà quảng cáo và chuyên gia chính trị. Trong tuyên bố về vụ Mobilewalla, lãnh đạo FTC mô tả việc công ty này bị cáo buộc thu thập và sử dụng dữ liệu vị trí nhạy cảm là sự xâm phạm quyền riêng tư cần được xử lý [2]. Vấn đề không chỉ là một vụ rò rỉ lên mặt báo. Đó là việc ngày ngày tích tụ lịch sử vị trí, hồ sơ mua sắm và mã định danh thiết bị thành những hồ sơ không một cá nhân nào tự mình ghép nên về cuộc đời mình — hồ sơ có thể mua, bán và tác động mà bản thân không hề hay biết [1], [2]. Khi nền tảng xem con người như một dòng dữ liệu cần khai thác, an toàn dữ liệu của nó không thể tách rời đạo đức của mô hình kinh doanh.",
          "Kiểm duyệt nội dung nhân danh \"bảo vệ tốt hơn\" là hình ảnh gương của cùng một mất cân bằng. Quyền riêng tư và an toàn là mục tiêu chính đáng, nhưng cũng là lý do mạnh để kiểm soát người dùng được xem và nói gì. EFF ghi nhận tòa án và cơ quan quản lý có thể bị ép buộc coi kiểm duyệt nội dung và yêu cầu xác minh độ tuổi thay thế cho sự bảo vệ quyền riêng tư thực sự, hạn chế phát biểu hợp pháp [6]. Khi nền tảng chấp nhận lọc nội dung để giữ an toàn cho người dùng, \"không an toàn\" trở thành chính sách doanh nghiệp chứ không phải lựa chọn cá nhân, và có thể thay đổi theo áp lực quảng cáo, yêu cầu chính trị hay quan điểm của ban quản lý [6].",
          "__IMAGE__:/images/blog/digital censorship.png|Hình ảnh về kiểm duyệt số và kiểm soát nội dung|Kiểm duyệt được biện minh là sự bảo vệ có thể trở thành công cụ kiểm soát sự biểu đạt hợp pháp.",
          "Hồ sơ cho thấy điều gì xảy ra khi nền tảng bị yêu cầu chuyển dữ liệu người dùng cho nhà nước. Theo EFF, Cơ quan Thực thi Xuất nhập cảnh và Hải quan (ICE) và Bộ An ninh Nội địa đã gửi lệnh triệu tập hành chính đến Meta, Google, Reddit và X đòi dữ liệu thuê bao của người biểu tình và người chỉ trích; một số lệnh bị rút sau khi bị tố tụng tại toà [13]. Google đã giao dữ liệu của một du học sinh cho ICE vào tháng 5 năm 2025 sau một cuộc biểu tình, mà không thông báo cho người này [14]. Vụ kiện tập thể cho rằng Telenor — viễn thông nhà nước Na Uy — đã chuyển dữ liệu của hơn 1.200 khách hàng, kể cả vị trí, cho chính quyền quân sự Myanmar, dẫn đến bắt giam, tra tấn và xử tử [15]. Tại Mỹ, thẩm phán liên bang đã chặn Meta chia sẻ danh tính người dùng Instagram với Bộ An ninh Nội địa (DHS) sau bình luận về nhân viên tuần tra biên giới [16]. Các vụ này ở các giai đoạn khác nhau; một số bị rút hoặc bị chặn, còn các khẳng định về Myanmar là cáo buộc trong một vụ kiện đang chờ xét xử. Cùng nhau cho thấy đường ống tuân thủ có thể được dùng để chống lại những người có ý kiến khác, và dữ liệu giao cho cơ quan chức năng đã từng góp phần dẫn đến bắt giam. Một dịch vụ lặng lẽ chỉnh sửa cuộc trò chuyện công cộng trong khi tự nhận bảo vệ bạn — không bảo vệ sự tự chủ của bạn.",
          "__SUBTITLE__:Mô hình khác và giá minh bạch",
          "LoBot được xây dựng dựa trên một tập giả định khác. Dịch vụ của LoBot gần như không bao giờ yêu cầu tài khoản người dùng. Khi việc xác minh thực sự cần thiết — chẳng hạn để bảo vệ quyền truy cập vào một công cụ đã mua — LoBot chỉ hỏi địa chỉ email, không gì khác. Không có hồ sơ quảng cáo để ghép, không có lịch sử hành vi để bán, không lý do gì để người dùng đưa số điện thoại, danh tính mạng xã hội hay ảnh cá nhân chỉ để đọc tài liệu hoặc thử một công cụ. Thiết kế này cố tình rất đỗi bình thường: LoBot thu thập tối thiểu cần thiết để cung cấp dịch vụ, giải thích lý do và không xây dựng hoạt động kinh doanh quanh việc tích lũy thêm dữ liệu.",
          "__IMAGE__:/images/blog/privacy respecting system.png|Minh họa khái niệm về hệ thống phần mềm tôn trọng quyền riêng tư, dùng ít dữ liệu|Hệ thống của LoBot được thiết kế để việc dùng sản phẩm không đòi hỏi giao nộp hồ sơ cá nhân.",
          "Khả năng di động là trụ cột thứ hai: công cụ LoBot chạy trên nhiều hệ điều hành và phần cứng, không bắt người dùng nâng cấp lên một nền tảng cụ thể. Người dùng nên chạy được công cụ trên thiết bị họ đang có, lưu tệp ở định dạng họ có thể tự kiểm tra, và mang công việc sang nơi khác mà không cần xin phép. Khi khả thi, LoBot phát hành phần mềm dưới dạng mã nguồn mở: người dùng có thể đọc, sửa đổi, phân phối lại và, nếu kiến trúc cho phép, tự lưu trữ. Đây không phải cử chỉ tiếp thị: mã nguồn mở cho phép bất kỳ ai kiểm chứng rằng một chương trình làm đúng như tài liệu mô tả, và thay đổi nó nếu không. Hệ thống đóng đòi hỏi niềm tin; hệ thống mở mời gọi sự kiểm tra.",
          "LoBot ưu tiên nguồn công khai, có thể kiểm chứng: phân tích năng lượng dựa trên số liệu công khai của Cơ quan Năng lượng Quốc tế (IEA), đơn vị đã mở rộng truy cập miễn phí dữ liệu theo quốc gia và khu vực [9]. Thông tin về nước và nông nghiệp đến từ hệ thống AQUASTAT của FAO — nguồn tham chiếu toàn cầu xây dựng trên dữ liệu quốc gia được chia sẻ công khai [10]. Một lời khẳng định mà người đọc không thể kiểm chứng không phải bằng chứng — đó chỉ là lời nhờ tin vào tác giả. Một bài xã luận trên tạp chí Science gần đây lập luận rằng dữ liệu khí hậu và thời tiết miễn phí là tài sản công, nền tảng của nghiên cứu và sự kháng cường [7]; LoBot quan niệm tương tự với dữ liệu đầu vào sản phẩm: những gì có thể công bố thì nên công bố.",
          "Mô hình thương mại được giữ cực kỳ đơn giản. LoBot công bố mức giá minh bạch theo tháng, năm và thanh toán một lần, đồng thời nêu rõ những gì được bao gồm thay vì dùng thủ thuật khi thanh toán. Nếu dịch vụ không khả dụng hoặc bộ phận hỗ trợ không đạt chuẩn LoBot quảng bá, LoBot hoàn tiền 100% — chính sách phù hợp với nguyên tắc lâu dài của FTC rằng bảo đảm sự hài lòng phải được thực hiện đúng các điều khoản đã trình bày với khách hàng [11]. LoBot không dùng giá khởi động rồi tăng gấp ba không báo trước, luồng hủy đăng ký với hàng chục bước, hay khoản phí chỉ tiết lộ ở phần chữ nhỏ. Mức giá của LoBot nên chịu được sự soi chiếu mà cơ quan quản lý hiện áp dụng cho trường hợp Adobe [5], [12].",
          "__IMAGE__:/images/blog/transparent pricing.png|Đồ họa thể hiện giá cả rõ ràng, công khai và trung thực|Giá minh bạch nghĩa là số tiền bạn thấy đúng là số tiền bạn trả, có chính sách hoàn tiền thực tế.",
          "__SUBTITLE__:Lập trường cá nhân",
          "Lập trường này cũng mang tính cá nhân. Nhiều thành viên đội ngũ LoBot dùng các nền tảng mạng xã hội công khai dưới tên thật, và không ít người đã báo cáo việc bị các công ty công nghệ lớn xâm phạm quyền riêng tư — dữ liệu bị thu thập ngoài ý muốn, quyết định kiểm duyệt mờ ám, hay khó khăn khi xóa thông tin lẽ ra không bao giờ được lưu giữ. Những trải nghiệm ấy không hề xa lạ với tập thể; chúng là một phần lý do khiến chủ đề này không phải bài tập lý thuyết về trách nhiệm xã hội của doanh nghiệp. Khi một đồng nghiệp không kiểm soát được việc nền tảng xử lý bài viết và thông tin cá nhân của chính họ, thì một văn bản chính sách nói về \"trao quyền cho người dùng\" sẽ trở nên rỗng tuếch.",
          "LoBot không giả vờ rằng vận hành phần mềm đáng tin cậy là miễn phí. Điều đó có nghĩa là LoBot chọn một con đường hẹp hơn nhưng có trách nhiệm hơn: thu thập ít hơn, không khóa bất kỳ ai vào hệ sinh thái, công bố nguồn dữ liệu, nêu trọn vẹn mức giá và hoàn tiền cho khách hàng khi làm chưa tốt. Sự tập trung dữ liệu và quyền lực trong một vài nền tảng không phải định mệnh — đó là kết quả lũy kế của những quyết định thiết kế ưu tiên giám sát và khó chịu thay vì rõ ràng và đồng thuận. Do đó, các giải pháp thay thế không được xây dựng chỉ bằng cách phàn nàn về vấn đề. Nó được xây dựng qua từng quyết định sản phẩm bình thường, bởi những đội ngũ sẵn sàng biến quyền riêng tư và bảo mật thành mặc định thay vì tùy chọn cao cấp. Đó là lập trường LoBot sẽ giữ vững, và chúng tôi rất mong muốn khách hàng của chúng tôi sẽ giữ LoBot chịu trách nhiệm.",
        ],
        references: [
          {
            label: "Ủy ban Thương mại Liên bang Hoa Kỳ (FTC), “A Look Behind the Screens: Examining the Data Practices of Social Media and Video Streaming Services,” FTC, 11 thg. 9, 2024. [Trực tuyến]. Có tại: https://search.ftc.gov/system/files/ftc_gov/pdf/Social-Media-6b-Report-9-11-2024.pdf (truy cập: 18 thg. 11, 2026)",
            url: "https://search.ftc.gov/system/files/ftc_gov/pdf/Social-Media-6b-Report-9-11-2024.pdf",
          },
          {
            label: "Ủy ban Thương mại Liên bang Hoa Kỳ (FTC), “Tuyên bố của Chủ tịch Khan và các Ủy viên Bedoya, Slaughter về vụ Mobilewalla,” FTC, thg. 7, 2024. [Trực tuyến]. Có tại: https://search.ftc.gov/system/files/ftc_gov/pdf/statement-khan-bedoya-slaughter-mobilewalla.pdf (truy cập: 18 thg. 11, 2026)",
            url: "https://search.ftc.gov/system/files/ftc_gov/pdf/statement-khan-bedoya-slaughter-mobilewalla.pdf",
          },
          {
            label: "Trung tâm Thông tin Quyền riêng tư Điện tử (EPIC), “The CLOUD Act,” EPIC, 2026. [Trực tuyến]. Có tại: https://epic.org/the-cloud-act/ (truy cập: 18 thg. 11, 2026)",
            url: "https://epic.org/the-cloud-act/",
          },
          {
            label: "Quỹ Biên giới Điện tử (EFF), “Đạo luật CLOUD của Hoa Kỳ và quyền riêng tư tại EU: Cuộc đua xuống đáy?,” EFF, thg. 4, 2018. [Trực tuyến]. Có tại: https://www.eff.org/deeplinks/2018/04/us-cloud-act-and-eu-privacy-protection-race-bottom (truy cập: 18 thg. 11, 2026)",
            url: "https://www.eff.org/deeplinks/2018/04/us-cloud-act-and-eu-privacy-protection-race-bottom",
          },
          {
            label: "Reuters, “Hoa Kỳ kiện Adobe vì cách công bố gói đăng ký,” Reuters, 17 thg. 6, 2024. [Trực tuyến]. Có tại: https://www.reuters.com/technology/us-sues-adobe-over-subscription-plan-disclosures-2024-06-17/ (truy cập: 18 thg. 11, 2026)",
            url: "https://www.reuters.com/technology/us-sues-adobe-over-subscription-plan-disclosures-2024-06-17/",
          },
          {
            label: "Quỹ Biên giới Điện tử (EFF), “Tòa án cho phép California bảo vệ quyền riêng tư, không kiểm duyệt internet,” EFF, thg. 8, 2024. [Trực tuyến]. Có tại: https://www.eff.org/deeplinks/2024/08/court-california-try-privacy-law-not-online-censorship (truy cập: 18 thg. 11, 2026)",
            url: "https://www.eff.org/deeplinks/2024/08/court-california-try-privacy-law-not-online-censorship",
          },
          {
            label: "Science, “Xã luận: Dữ liệu khí hậu và thời tiết mở là tài sản công,” Science, 2025. [Trực tuyến]. Có tại: https://www.science.org/doi/full/10.1126/science.aec8146 (truy cập: 18 thg. 11, 2026)",
            url: "https://www.science.org/doi/full/10.1126/science.aec8146",
          },
          {
            label: "Ủy ban Thương mại Liên bang Hoa Kỳ (FTC), “Unfair or Deceptive Fees, 16 CFR Part 464,” eCFR, 2024. [Trực tuyến]. Có tại: https://www.ecfr.gov/current/title-16/chapter-I/subchapter-D/part-464 (truy cập: 18 thg. 11, 2026)",
            url: "https://www.ecfr.gov/current/title-16/chapter-I/subchapter-D/part-464",
          },
          {
            label: "Cơ quan Năng lượng Quốc tế (IEA), “IEA cung cấp thêm dữ liệu và thống kê miễn phí qua trang quốc gia và vùng lãnh thổ được nâng cấp,” IEA, 2024. [Trực tuyến]. Có tại: https://www.iea.org/news/iea-makes-more-of-its-data-and-statistics-freely-available-through-upgraded-countries-and-regions-pages (truy cập: 18 thg. 11, 2026)",
            url: "https://www.iea.org/news/iea-makes-more-of-its-data-and-statistics-freely-available-through-upgraded-countries-and-regions-pages",
          },
          {
            label: "Tổ chức Lương thực và Nông nghiệp Liên Hợp Quốc (FAO), “AQUASTAT — Hệ thống thông tin toàn cầu về nước và nông nghiệp,” FAO, 2026. [Trực tuyến]. Có tại: https://www.fao.org/aquastat/en/overview/ (truy cập: 18 thg. 11, 2026)",
            url: "https://www.fao.org/aquastat/en/overview/",
          },
          {
            label: "Ủy ban Thương mại Liên bang Hoa Kỳ (FTC), “Satisfaction Guarantees and Refunds, 16 CFR Part 239, Section 239.3,” eCFR, 2026. [Trực tuyến]. Có tại: https://www.ecfr.gov/current/title-16/chapter-I/subchapter-B/part-239/section-239.3 (truy cập: 18 thg. 11, 2026)",
            url: "https://www.ecfr.gov/current/title-16/chapter-I/subchapter-B/part-239/section-239.3",
          },
          {
            label: "Reuters, “Adobe sẽ trả 75 triệu USD để dàn xếp vụ kiện tại Hoa Kỳ về phí và hủy đăng ký,” Reuters, 13 thg. 3, 2026. [Trực tuyến]. Có tại: https://www.reuters.com/world/adobe-pay-75-million-resolve-us-lawsuit-over-fees-subscription-cancellations-2026-03-13/ (truy cập: 18 thg. 11, 2026)",
            url: "https://www.reuters.com/world/adobe-pay-75-million-resolve-us-lawsuit-over-fees-subscription-cancellations-2026-03-13/",
          },
          {
            label: "Quỹ Biên giới Điện tử (EFF), “A List of ICE Subpoenas to Tech Companies,” EFF, 2026. [Trực tuyến]. Có tại: https://www.eff.org/deeplinks/2026/08/list-ice-subpoenas-tech-companies (truy cập: 18 thg. 11, 2026)",
            url: "https://www.eff.org/deeplinks/2026/08/list-ice-subpoenas-tech-companies",
          },
          {
            label: "Quỹ Biên giới Điện tử (EFF), “Google Broke Its Promise to Me. Now ICE Has My Data,” EFF, 2026. [Trực tuyến]. Có tại: https://www.eff.org/deeplinks/2026/04/google-broke-its-promise-me-now-ice-has-my-data (truy cập: 18 thg. 11, 2026)",
            url: "https://www.eff.org/deeplinks/2026/04/google-broke-its-promise-me-now-ice-has-my-data",
          },
          {
            label: "The Guardian, “Norway’s state telecoms firm accused of helping Myanmar regime seize activists,” The Guardian, 2026. [Trực tuyến]. Có tại: https://www.theguardian.com/global-development/2026/apr/16/norways-state-telecoms-firm-accused-of-helping-myanmar-regime-seize-activists (truy cập: 18 thg. 11, 2026)",
            url: "https://www.theguardian.com/global-development/2026/apr/16/norways-state-telecoms-firm-accused-of-helping-myanmar-regime-seize-activists",
          },
          {
            label: "POLITICO, “Judge tells Meta not to share Instagram users’ information with Trump admin,” POLITICO, 2025. [Trực tuyến]. Có tại: https://www.politico.com/news/2025/09/19/judge-tells-meta-not-to-share-instagram-users-information-with-dhs-00574094 (truy cập: 18 thg. 11, 2026)",
            url: "https://www.politico.com/news/2025/09/19/judge-tells-meta-not-to-share-instagram-users-information-with-dhs-00574094",
          },
        ],
      },
    },
  },
  {
    slug: "how-cathay-cargo-terminal-powers-hkia-daily-logistics",
    author: "LoBot LLC Team",
    coverEmoji: "✈️",
    coverImage: "/images/blog/cathay cargo terminal.jpg",
    publishedAt: "2026-11-13",
    translations: {
      en: {
        title:
          "How Cathay Cargo Terminal powers the daily logistics of HKIA, the world’s busiest cargo airport",
        excerpt:
          "HKIA has been named the world’s busiest cargo airport for the 15th time since 2010. After a field visit to the Cathay Cargo Terminal, the LoBot team explains how it moves millions of import and export items, how the HKIA Cargo Data Platform keeps data flowing with governance and confidentiality, and what it all means for the future of air cargo logistics.",
        body: [
          "Hong Kong International Airport (HKIA) has just confirmed — for the 15th time since 2010 — its title as the world’s busiest cargo airport, with full-year 2025 data from Airports Council International showing cargo throughput of 5.07 million tonnes [1]. Behind every tonne stands a network of highly specialized cargo terminals that move, inspect, store, and secure shipments around the clock. As part of our field research into global logistics operations, the LoBot team recently visited one of them: the Cathay Cargo Terminal (CCT), the common-use facility at HKIA operated by Cathay Pacific Services Limited, a wholly owned subsidiary of Cathay [5]. In 2025 alone, the terminal provided cargo-handling services for the Cathay Group and 10 other scheduled airlines and handled 1.7 million tonnes of cargo, an 8% increase from 2024 [3]. Here is what our visit taught us about how it all works — including answers to the four questions we are asked most often about aviation cargo logistics in Hong Kong.",
          "__IMAGE__:/images/blog/hong kong international airport.jpg|HKIA terminal and runway at dusk with an aircraft departing|The aviation gateway of the Greater Bay Area, repeatedly ranked the world’s busiest cargo airport.",
          "Why does the world’s busiest airport need such complex cargo terminals to import and export goods between China, Hong Kong, and the rest of the world? The answer begins with geography and ends with physics. HKIA is the aviation gateway of a Greater Bay Area that is home to 86 million consumers and one of the world’s largest manufacturing belts, and Cathay Cargo connects this region to more than 100 destinations worldwide from its home hub [4]. The goods that justify air freight — semiconductors, pharmaceuticals, fresh seafood, live animals, urgent spare parts, and an enormous e-commerce volume — are precisely the goods that punish the slightest delay, temperature drift, or documentation error. Air cargo is therefore not simply “boxes on planes”: it is a precision supply chain in which speed, temperature control, security screening, customs compliance, and data accuracy must all be right the first time, at scale, every single day.",
          "Scale makes this complexity unavoidable. Around 140 airlines serve HKIA, connecting to more than 200 destinations, and the airport’s cargo community operates five air cargo handling facilities with more than 7 million tonnes of combined annual handling capacity, led by SuperTerminal 1 at 3.5 million tonnes per year [2], [6]. The Three-Runway System lifts HKIA’s long-term design capacity to 120 million passengers and 10 million tonnes of cargo annually [2]. Meanwhile, new initiatives continue to widen the import and export gateway between China, Hong Kong, and the world: the Air-Land Fresh Lane now moves premium perishables from HKIA into Greater Bay Area cities within hours, and the HKIA Dongguan Logistics Park has handled cargo valued at more than RMB 57 billion since its pilot launch [1]. Daily operations at this intensity can only be choreographed inside purpose-built cargo terminals.",
          "So how can Cathay Cargo Terminal handle millions of import and export items? Start with size: the terminal covers 246,000 m² over seven floors and is designed for an annual throughput of 2.7 million tonnes — one of the biggest and most sophisticated cargo terminals in the world [4], [5]. Continue with automation: storage-and-retrieval cranes move unit load devices (ULDs) through multi-level racking while digital systems synchronize acceptance checks, security screening, storage, build-up, and dispatch into one workflow. And continue with specialization: the terminal’s Pharma Handling Centre doubled its temperature-controlled capacity and can process around 235,000 tonnes of pharmaceuticals per year [4]. Combine this with Cathay Cargo’s hub network of more than 90 return freighter flights per week to over 40 destinations, plus belly capacity on passenger flights serving 100+ destinations [4], and you get a system designed to keep each shipment moving in minutes rather than days — which, compounded over a year, is exactly how millions of items clear the airport.",
          "__IMAGE__:/images/blog/hong kong air cargo handling.png|Ramp handling dollies and ground crew moving cargo at the airport|Ramp operations keep unit load devices flowing between aircraft and terminal around the clock.",
          "Our own observations on the ground filled in the operational detail of the import process. Shipments unloaded from arriving aircraft are transferred by autoloaders and vehicles such as crane trucks into the terminal, where each shipment passes a quality inspection — with any issue documented before it can move onward — and is then placed into specialized storage. Storage assignment reflects the nature of the goods: temperature-controlled environments for pharmaceutical and perishable items, secure storage for high-value cargo, and segregated space for dangerous goods. After customs formalities are cleared, shipments are retrieved and released for collection — steps that are increasingly digital, since Cathay Cargo Terminal became the first cargo terminal operator in Hong Kong to provide an end-to-end digitalised import collection process via its Electronic Shipment Release Form (eSRF) on the HKIA Cargo Data Platform [9].",
          "The export flow mirrors it in reverse — and is even more screening-heavy. Export shipments arrive at the terminal’s acceptance docks, are weighed and documented, and must pass security checks, including X-ray screening, before being accepted into storage. Hazardous and flammable cargoes are handled separately, in dedicated areas of the storage system that use distinctly colored cranes — the blue and red cranes observed during our visit are reserved for this category of cargo, keeping the risk isolated from general freight. Finally, accepted shipments are built up into aircraft-ready ULDs and dispatched to their flights on the ramp.",
          "What impressed us as much as the machinery was the discipline around exceptions. Overweight cargo triggers additional inspections and weight verification before a shipment is permitted anywhere near an aircraft. Shipments with missing documentation are held in dedicated storage while the terminal contacts the importer or forwarder to resolve the discrepancy; nothing moves until the documents and the goods agree. In a peak-season terminal where turnaround windows are measured in hours, such exception handling is what separates a contained exception from a cascading delay — and it protects flight safety and regulatory compliance first, customer timelines second.",
          "__IMAGE__:/images/blog/cargo warning.jpg|A “fragile — handle with care” warning label on a carton|Special and sensitive shipments are given marked handling paths, from fragile cartons to live animals.",
          "Then there is cargo that eats, breathes, and needs a bed. Our observations of special cargo handling showed how strictly the terminal treats live animals. General animals in cages receive continuous care — feeding, checks, and monitoring — for a maximum of around six hours at a time. Equine shipments travel an even more specialized path: a large, climate-controlled facility where horses are fed, cared for, inspected on dedicated handling platforms, and prepared for international transport — for example, exports to Australia or the Chinese mainland, or imports from Xinjiang. Standard practice here is backed by accreditation: Cathay Cargo and Cathay Cargo Terminal both hold IATA CEIV Live Animals certification — the first carrier in Asia to do so [10] — and the terminal offers a temperature-controlled animal store room, a large animal handling area, and a horse handling platform for direct transfer between stalls and trucks [10]. When 65 of the world’s best showjumping horses arrived for the Hong Kong International Horse Show, they were received through the terminal’s air-conditioned Large Animal Reception Room before continuing by truck [11], and Cathay Cargo moves more than 1,000 horses every year [12].",
          "Our third question concerns the invisible layer: how can the HKIA Cargo Data Platform help store and share the millions of data records generated by HKIA, Cathay Cargo Terminal, and similar operators — making Hong Kong’s cargo logistics industry more seamless while every entity’s data remains governed and confidential? Launched in 2021, the platform is a blockchain-enabled digital ecosystem network connecting the key air cargo stakeholders, namely freight forwarders, airlines, and cargo terminal operators, replacing point-to-point integrations and paper with a single neutral, synchronised data exchange [8]. It is organized into five core modules — Import, Export, sea–air transhipment (STFS), Dongguan, and Trade Declaration — and follows a “share once, use many” data-sharing principle, providing track-and-trace visibility and consensus standards for processes and data [7].",
          "Openness does not mean a free-for-all — governance is what makes sharing safe. Data collected on the platform is shared with third parties, for example financial institutions through the Hong Kong Monetary Authority’s Commercial Data Interchange, only with the consent of the participating users [8], and the platform’s own data pledge is anchored on transparency, security, and integrity under Hong Kong’s Personal Data (Privacy) Ordinance. Each operator — Cathay Cargo Terminal included — thus retains custody of its records while contributing exactly the schema fields the community needs, because the platform provides a neutral network for consensus-based data sharing and sets process and data standards for everyone [7]. The same rails have produced industry firsts: end-to-end digital import collection at Cathay Cargo Terminal [9], and the award-winning platform family now also includes HKIA Cargo Connect, the world’s first airport-led digital platform for airline partnerships [1].",
          "__IMAGE__:/images/blog/HKIA air cargo data platform.jpg|HKIA Cargo Data Platform graphic over an illustrated airport apron|The community platform connects freight forwarders, airlines, and cargo terminal operators on one shared digital backbone.",
          "So how does Cathay Cargo Terminal become a key logistics hub that ensures smooth daily operations at HKIA? It is the airport’s largest common-use cargo terminal partner, serving the Cathay Group and 10 other scheduled airlines [3]; its 1.7 million tonnes handled in 2025 represent roughly a third of the airport’s total throughput [1], [3]; and its safety culture earned the HKIA Safety Excellence Award — Silver under the Airport Safety Recognition Scheme 2025/26 [4]. As the Three-Runway System raises HKIA’s long-term capacity to 10 million tonnes of cargo [2] and e-commerce fulfilment becomes a strategic growth segment [1], the terminal’s blend of physical automation, specialized storage, exception discipline, and data connectivity is exactly what lets the world’s busiest cargo airport keep its daily promise.",
          "For LoBot, the visit was more than sightseeing. Certified pharma lanes, color-coded dangerous-goods cranes, six-hour live-animal protocols, and consent-based data sharing all working together — every single day — reinforce our conviction that the next generation of logistics intelligence, from shipment visibility platforms to AI-assisted products like our own LoBot TecnoIndicator, must be built on the same principles: precise data standards, honest exception handling, and respect for the physical journey of every item [13].",
        ],
        references: [
          {
            label:
              "Hong Kong International Airport, “HKIA Crowned World’s Busiest Cargo Airport in 2025,” Airport Authority Hong Kong, Apr. 14, 2026. [Online]. Available: https://www.hongkongairport.com/en/media-centre/press-release/2026/pr_1859 (accessed Nov. 13, 2026).",
            url: "https://www.hongkongairport.com/en/media-centre/press-release/2026/pr_1859",
          },
          {
            label:
              "Airport Authority Hong Kong, “Hong Kong International Airport Annual Report 2024/25,” Airport Authority Hong Kong, Jun. 25, 2025. [Online]. Available: https://www.hongkongairport.com/iwov-resources/file/airport-authority/publications/annual-and-interim-reports/en/24_25/Eng_AR2025_full_book_bookmarked.pdf (accessed Nov. 13, 2026).",
            url: "https://www.hongkongairport.com/iwov-resources/file/airport-authority/publications/annual-and-interim-reports/en/24_25/Eng_AR2025_full_book_bookmarked.pdf",
          },
          {
            label:
              "Cathay Pacific Airways Limited, “The Cathay Group announces 2025 Annual Results,” Cathay Pacific, Mar. 11, 2026. [Online]. Available: https://www.cathaypacific.com/content/dam/cx/about-us/investor-relations/announcements/en/2025-cx-annual-results-en.pdf (accessed Nov. 13, 2026).",
            url: "https://www.cathaypacific.com/content/dam/cx/about-us/investor-relations/announcements/en/2025-cx-annual-results-en.pdf",
          },
          {
            label:
              "Cathay Cargo, “Cathay Cargo and the Greater Bay Area,” Cathay Cargo, 2026. [Online]. Available: https://www.cathaycargo.com/en-us/solutions/greater-bay-area.html (accessed Nov. 13, 2026).",
            url: "https://www.cathaycargo.com/en-us/solutions/greater-bay-area.html",
          },
          {
            label:
              "Cathay Pacific Airways Limited, “Subsidiaries, Associates & Services — Cathay Cargo Terminal (Cathay Pacific Services Limited),” Cathay Pacific, 2026. [Online]. Available: https://www.cathaypacific.com/cx/en_HK/about-us/about-our-airline/subsidiaries-and-associates.html (accessed Nov. 13, 2026).",
            url: "https://www.cathaypacific.com/cx/en_HK/about-us/about-our-airline/subsidiaries-and-associates.html",
          },
          {
            label:
              "Hong Kong Trade Development Council, “Logistics Industry in Hong Kong,” HKTDC Research, Sep. 22, 2026. [Online]. Available: https://research.hktdc.com/en/article/MzExMjkxOTgy (accessed Nov. 13, 2026).",
            url: "https://research.hktdc.com/en/article/MzExMjkxOTgy",
          },
          {
            label:
              "Airport Authority Hong Kong, “HKIA Cargo Data Platform — Connecting Hong Kong’s air cargo community smarter,” HKIA Cargo Intelligent Portal, 2026. [Online]. Available: https://www.hkiacargo.com/en/digital-solutions/hkia-cargo-data-platform (accessed Nov. 13, 2026).",
            url: "https://www.hkiacargo.com/en/digital-solutions/hkia-cargo-data-platform",
          },
          {
            label:
              "Airport Authority Hong Kong, “Airport Authority Supports Digital Trade Finance Leveraging HKIA Cargo Data,” Airport Authority Hong Kong, Jul. 28, 2025. [Online]. Available: https://www.hongkongairport.com/en/media-centre/press-release/2025/pr_1804 (accessed Nov. 13, 2026).",
            url: "https://www.hongkongairport.com/en/media-centre/press-release/2025/pr_1804",
          },
          {
            label:
              "International Air Transport Association, “An end-to-end digital import process,” Airlines Magazine, Mar. 11, 2024. [Online]. Available: https://airlines.iata.org/2024/03/11/end-end-digital-import-process (accessed Nov. 13, 2026).",
            url: "https://airlines.iata.org/2024/03/11/end-end-digital-import-process",
          },
          {
            label:
              "Cathay Cargo, “Cathay Live Animal — Animal logistics solution,” Cathay Cargo, 2026. [Online]. Available: https://www.cathaycargo.com/en-us/solutions/cathay-live-animal.html (accessed Nov. 13, 2026).",
            url: "https://www.cathaycargo.com/en-us/solutions/cathay-live-animal.html",
          },
          {
            label:
              "Cathay Cargo, “Behind the scenes: how we flew 65 of the world’s best horses to Hong Kong,” Cathay Cargo, Feb. 27, 2025. [Online]. Available: https://www.cathaycargo.com/en-us/stories/cargo-in-action/cathay-cargo-flew-the-best-horses-to-hong-kong.html (accessed Nov. 13, 2026).",
            url: "https://www.cathaycargo.com/en-us/stories/cargo-in-action/cathay-cargo-flew-the-best-horses-to-hong-kong.html",
          },
          {
            label:
              "Cathay Pacific, “Cathay Cargo flies CAVALLUNA’s equine cast to its first stage outside Europe,” Cathay Pacific Newsroom, 2026. [Online]. Available: https://news.cathaypacific.com/cathay-cargo-flies-cavalluna-s-equine-cast-to-its-first-stage-outside-europe-htvbav (accessed Nov. 13, 2026).",
            url: "https://news.cathaypacific.com/cathay-cargo-flies-cavalluna-s-equine-cast-to-its-first-stage-outside-europe-htvbav",
          },
          {
            label:
              "LoBot LLC, “LoBot TecnoIndicator,” LoBot, 2026. [Online]. Available: https://tecnoindicator.vercel.app/ (accessed Nov. 13, 2026).",
            url: "https://tecnoindicator.vercel.app/",
          },
        ],
      },
      es: {
        title:
          "Cómo la Cathay Cargo Terminal impulsa la logística diaria de HKIA, el aeropuerto de carga más transitado del mundo",
        excerpt:
          "HKIA ha sido nombrado el aeropuerto de carga más transitado del mundo por 15.ª vez desde 2010. Tras una visita de campo a la Cathay Cargo Terminal, el equipo de LoBot explica cómo maneja millones de artículos de importación y exportación, cómo el HKIA Cargo Data Platform mantiene los datos fluyendo con gobernanza y confidencialidad, y qué significa todo esto para el futuro de la logística de carga aérea.",
        body: [
          "El aeropuerto internacional de Hong Kong (HKIA) acaba de confirmar —por 15.ª vez desde 2010— su título de aeropuerto de carga más transitado del mundo, con datos de todo el año 2025 de Airports Council International que muestran un volumen de carga de 5,07 millones de toneladas [1]. Detrás de cada tonelada hay una red de terminales de carga altamente especializadas que mueven, inspeccionan, almacenan y protegen los envíos sin interrupción. Como parte de nuestra investigación de campo sobre operaciones logísticas globales, el equipo de LoBot visitó recientemente una de ellas: la Cathay Cargo Terminal (CCT), la instalación de uso común en HKIA operada por Cathay Pacific Services Limited, una filial de propiedad total de Cathay [5]. Solo en 2025, la terminal prestó servicios de manipulación de carga al Cathay Group y a otras 10 aerolíneas programadas, y manejó 1,7 millones de toneladas de carga, un 8% más que en 2024 [3]. Esto es lo que aprendimos durante nuestra visita —cómo funciona todo junto— incluidas las respuestas a las cuatro preguntas que más nos hacen sobre la logística de carga aérea en Hong Kong.",
          "__IMAGE__:/images/blog/hong kong international airport.jpg|Terminal y pista de HKIA al atardecer con un avión despegando|La puerta aérea del Gran Área de la Bahía, clasificada repetidamente como el aeropuerto de carga más transitado del mundo.",
          "¿Por qué el aeropuerto de carga más transitado del mundo necesita terminales de carga tan complejas para importar y exportar mercancías entre China, Hong Kong y el resto del mundo? La respuesta comienza en la geografía y termina en la física. HKIA es la puerta aérea del Gran Área de la Bahía, hogar de 86 millones de consumidores y de uno de los cinturones de manufactura más grandes del mundo, y Cathay Cargo conecta esta región con más de 100 destinos en todo el mundo desde su centro de operaciones [4]. Las mercancías que justifican el transporte aéreo —semiconductores, productos farmacéuticos, mariscos frescos, animales vivos, repuestos urgentes y un enorme volumen de comercio electrónico— son precisamente las que castigan cualquier retraso, desviación de temperatura o error de documentación, por mínimo que sea. La carga aérea no es simplemente “cajas en aviones”: es una cadena de suministro de precisión en la que velocidad, control de temperatura, inspección de seguridad, cumplimiento aduanero y exactitud de datos deben estar bien a la primera, a gran escala, todos los días.",
          "La escala hace inevitable esta complejidad. Alrededor de 140 aerolíneas sirven a HKIA, con conexiones a más de 200 destinos, y la comunidad de carga del aeropuerto opera cinco instalaciones de manipulación de carga con más de 7 millones de toneladas de capacidad anual combinada, encabezada por SuperTerminal 1 con 3,5 millones de toneladas al año [2], [6]. El sistema de tres pistas eleva la capacidad de diseño a largo plazo de HKIA a 120 millones de pasajeros y 10 millones de toneladas de carga al año [2]. Mientras tanto, nuevas iniciativas siguen ampliando la puerta de importación y exportación entre China, Hong Kong y el mundo: el carril aéreo-terrestre Air-Land Fresh Lane mueve ahora perecederos de primera calidad desde HKIA hasta ciudades del Gran Área de la Bahía en cuestión de horas, y el HKIA Dongguan Logistics Park ha manejado carga valorada en más de 57.000 millones de RMB desde su lanzamiento piloto [1]. Operaciones diarias de esta intensidad solo se pueden coreografiar dentro de terminales de carga construidas a propósito.",
          "Entonces, ¿cómo puede la Cathay Cargo Terminal manejar millones de artículos de importación y exportación? Empecemos por el tamaño: la terminal cubre 246.000 m² en siete pisos y está diseñada para un rendimiento anual de 2,7 millones de toneladas, una de las terminales de carga más grandes y sofisticadas del mundo [4], [5]. Sigamos con la automatización: grúas de almacenamiento y recuperación mueven contenedores de carga (ULD) a través de estanterías de varios niveles, mientras los sistemas digitales sincronizan aceptación, inspección de seguridad, almacenamiento, consolidación y despacho en un solo flujo. Y sigamos con la especialización: el Pharma Handling Centre de la terminal duplicó su capacidad de temperatura controlada y puede procesar alrededor de 235.000 toneladas de productos farmacéuticos al año [4]. Sume a esto la red de centro de operaciones de Cathay Cargo, con más de 90 vuelos cargueros de ida y vuelta por semana a más de 40 destinos, más la capacidad de bodega en vuelos de pasajeros hacia más de 100 destinos [4]: el resultado es un sistema diseñado para mantener cada envío en movimiento en minutos y no en días, que, acumulado durante un año, es exactamente como millones de artículos circulan por el aeropuerto.",
          "__IMAGE__:/images/blog/hong kong air cargo handling.png|Carros porta-palets y personal de tierra moviendo carga en el aeropuerto|Las operaciones en rampa mantienen los ULD fluyendo entre aviones y terminal sin interrupción.",
          "Nuestras propias observaciones en tierra completaron el detalle operativo del proceso de importación. Los envíos descargados de los aviones que llegan se transfieren mediante autoloaders y vehículos como camiones grúa hacia la terminal, donde cada envío pasa una inspección de calidad —con cualquier incidencia documentada antes de continuar— y luego se coloca en almacenamiento especializado. La asignación de almacenamiento refleja la naturaleza de las mercancías: ambientes de temperatura controlada para artículos farmacéuticos y perecederos, almacenamiento seguro para carga de alto valor y espacios segregados para mercancías peligrosas. Una vez completadas las formalidades aduaneras, los envíos se recuperan y se liberan para su recogida —pasos cada vez más digitales, ya que la Cathay Cargo Terminal fue el primer operador de terminales de carga de Hong Kong en ofrecer una recogida de importación digitalizada de extremo a extremo mediante su Electronic Shipment Release Form (eSRF) en el HKIA Cargo Data Platform [9].",
          "El flujo de exportación funciona en sentido inverso —y requiere aún más inspecciones. Los envíos de exportación llegan a los muelles de aceptación de la terminal, se pesan y se documentan, y deben pasar controles de seguridad, incluida la inspección por rayos X, antes de ser aceptados en el almacén. Las mercancías peligrosas e inflamables se manipulan por separado, en áreas dedicadas del sistema de almacenamiento que utilizan grúas de colores distintivos: las grúas azules y rojas observadas durante nuestra visita están reservadas para esta categoría de carga, aislando el riesgo del resto del flete. Finalmente, los envíos aceptados se consolidan en ULD listos para avión y se despachan a sus vuelos en la rampa.",
          "Tanto como la maquinaria, nos impresionó la disciplina frente a las excepciones. La carga con sobrepeso activa inspecciones adicionales y verificación de peso antes de que el envío pueda acercarse a un avión. Los envíos con documentación faltante quedan en espera en almacenes dedicados mientras la terminal contacta al importador o al transitario para resolver la discrepancia; nada se mueve hasta que los documentos y las mercancías concuerden. En una terminal en temporada alta, donde las ventanas de rotación se miden en horas, este manejo de excepciones es lo que separa una excepción contenida de un retraso en cascada, y protege primero la seguridad operacional y el cumplimiento regulatorio, y después los plazos del cliente.",
          "__IMAGE__:/images/blog/cargo warning.jpg|Etiqueta de advertencia “fragil — manipular con cuidado” en un cartón|Los envíos especiales y sensibles reciben rutas de manipulación señalizadas, desde cartones frágiles hasta animales vivos.",
          "Luego está la carga que come, respira y necesita una cama. Nuestras observaciones de la carga especial mostraron con cuánto rigor trata la terminal a los animales vivos. Los animales en general, en jaulas, reciben cuidado continuo —alimentación, controles y monitoreo— por un máximo de alrededor de seis horas a la vez. Los envíos equinos recorren un camino aún más especializado: una gran instalación controlada donde los caballos se alimentan, se cuidan, se inspeccionan en plataformas dedicadas y se preparan para transporte internacional —por ejemplo, exportaciones a Australia o a China continental, o importaciones desde Xinjiang. La práctica estándar aquí cuenta con acreditación: Cathay Cargo y Cathay Cargo Terminal poseen ambas la certificación IATA CEIV Live Animals, siendo la primera aerolínea de Asia en lograrlo [10], y la terminal ofrece un almacén para animales con temperatura controlada, una amplia área de manejo de animales y una plataforma de manejo equino para la transferencia directa entre establos y camiones [10]. Cuando 65 de los mejores caballos de salto del mundo llegaron para el Hong Kong International Horse Show, fueron recibidos por la Sala de Recepción de Grandes Animales de la terminal, climatizada, antes de continuar en camión [11], y Cathay Cargo transporta más de 1.000 caballos cada año [12].",
          "Nuestra tercera pregunta se refiere a la capa invisible: ¿cómo puede el HKIA Cargo Data Platform ayudar a almacenar y compartir los millones de registros de datos generados por HKIA, la Cathay Cargo Terminal y operadores similares, haciendo la industria de logística de carga de Hong Kong más fluida mientras los datos de cada entidad permanecen gobernados y confidenciales? Lanzada en 2021, la plataforma es una red de ecosistema digital habilitada por blockchain que conecta a los actores clave de la carga aérea —transitarios, aerolíneas y operadores de terminales de carga—, reemplazando las integraciones punto a punto y el papel por un intercambio de datos único, neutral y sincronizado [8]. Se organiza en cinco módulos principales (importación, exportación, transbordo mar-aire STFS, Dongguan y declaración de comercio) y sigue el principio de compartir “una vez compartido, úsese muchas veces”, ofreciendo visibilidad de rastreo y estándares consensuados de procesos y de datos [7].",
          "La apertura no significa que todo vale todo: la gobernanza es lo que hace que compartir sea seguro. Los datos recopilados en la plataforma solo se comparten con terceros —por ejemplo, con instituciones financieras a través del Commercial Data Interchange de la Autoridad Monetaria de Hong Kong— con el consentimiento de los usuarios participantes [8], y el compromiso de datos de la plataforma se ancla en la transparencia, la seguridad y la integridad bajo la Ordenanza de Privacidad de Datos Personales de Hong Kong. Cada operador —incluida la Cathay Cargo Terminal— conserva así la custodia de sus registros mientras aporta exactamente los campos del esquema que la comunidad necesita, porque la plataforma ofrece una red neutral para un consenso en el intercambio de datos y fija estándares de procesos y de datos para todos [7]. Sobre los mismos rieles se produjeron hitos pioneros: la recogida de importación digitalizada de extremo a extremo en la Cathay Cargo Terminal [9] y, en la galardonada familia de plataformas, el nuevo HKIA Cargo Connect, la primera plataforma digital de aerolíneas liderada por un aeropuerto en el mundo [1].",
          "__IMAGE__:/images/blog/HKIA air cargo data platform.jpg|Gráfico del HKIA Cargo Data Platform sobre una plataforma ilustrada de aeropuerto|La plataforma comunitaria conecta transitarios, aerolíneas y operadores de terminales en una única base digital compartida.",
          "Entonces, ¿cómo se convierte la Cathay Cargo Terminal en un centro logístico clave que garantice el buen funcionamiento diario de HKIA? Es el socio de terminales de carga de uso común más grande del aeropuerto, al servicio del Cathay Group y de otras 10 aerolíneas [3]; sus 1,7 millones de toneladas manejadas en 2025 representan aproximadamente un tercio del volumen total del aeropuerto [1], [3]; y su cultura de seguridad le mereció el HKIA Safety Excellence Award, plata en el Airport Safety Recognition Scheme 2025/26 [4]. A medida que el sistema de tres pistas eleve la capacidad a largo plazo de HKIA a 10 millones de toneladas de carga [2] y la logística de pedidos de comercio electrónico se convierta en un segmento estratégico en crecimiento [1], la combinación de automatización física, almacenamiento especializado, disciplina de excepciones y conectividad de datos es exactamente lo que permite al aeropuerto de carga más transitado del mundo cumplir su promesa diaria.",
          "Para LoBot, la visita fue más que turismo. Carriles farmacéuticos certificados, grúas de mercancías peligrosas codificadas por colores, protocolos de animales vivos de seis horas e intercambio de datos basado en consentimiento, todo funcionando junto —día tras día— refuerza nuestra convicción de que la próxima generación de inteligencia logística, desde plataformas de visibilidad de envíos hasta productos asistidos por IA como nuestro propio LoBot TecnoIndicator, debe construirse sobre los mismos principios: estándar de datos precisos, manejo honesto de excepciones y respeto por el viaje físico de cada artículo [13].",
        ],
        references: [
          {
            label:
              "Hong Kong International Airport, “HKIA Crowned World’s Busiest Cargo Airport in 2025,” Airport Authority Hong Kong, 14 abr. 2026. [En línea]. Disponible: https://www.hongkongairport.com/en/media-centre/press-release/2026/pr_1859 (consultado: 13 nov. 2026).",
            url: "https://www.hongkongairport.com/en/media-centre/press-release/2026/pr_1859",
          },
          {
            label:
              "Airport Authority Hong Kong, “Hong Kong International Airport Annual Report 2024/25,” Airport Authority Hong Kong, 25 jun. 2025. [En línea]. Disponible: https://www.hongkongairport.com/iwov-resources/file/airport-authority/publications/annual-and-interim-reports/en/24_25/Eng_AR2025_full_book_bookmarked.pdf (consultado: 13 nov. 2026).",
            url: "https://www.hongkongairport.com/iwov-resources/file/airport-authority/publications/annual-and-interim-reports/en/24_25/Eng_AR2025_full_book_bookmarked.pdf",
          },
          {
            label:
              "Cathay Pacific Airways Limited, “The Cathay Group announces 2025 Annual Results,” Cathay Pacific, 11 mar. 2026. [En línea]. Disponible: https://www.cathaypacific.com/content/dam/cx/about-us/investor-relations/announcements/en/2025-cx-annual-results-en.pdf (consultado: 13 nov. 2026).",
            url: "https://www.cathaypacific.com/content/dam/cx/about-us/investor-relations/announcements/en/2025-cx-annual-results-en.pdf",
          },
          {
            label:
              "Cathay Cargo, “Cathay Cargo and the Greater Bay Area,” Cathay Cargo, 2026. [En línea]. Disponible: https://www.cathaycargo.com/en-us/solutions/greater-bay-area.html (consultado: 13 nov. 2026).",
            url: "https://www.cathaycargo.com/en-us/solutions/greater-bay-area.html",
          },
          {
            label:
              "Cathay Pacific Airways Limited, “Subsidiaries, Associates & Services — Cathay Cargo Terminal (Cathay Pacific Services Limited),” Cathay Pacific, 2026. [En línea]. Disponible: https://www.cathaypacific.com/cx/en_HK/about-us/about-our-airline/subsidiaries-and-associates.html (consultado: 13 nov. 2026).",
            url: "https://www.cathaypacific.com/cx/en_HK/about-us/about-our-airline/subsidiaries-and-associates.html",
          },
          {
            label:
              "Hong Kong Trade Development Council, “Logistics Industry in Hong Kong,” HKTDC Research, 22 sep. 2026. [En línea]. Disponible: https://research.hktdc.com/en/article/MzExMjkxOTgy (consultado: 13 nov. 2026).",
            url: "https://research.hktdc.com/en/article/MzExMjkxOTgy",
          },
          {
            label:
              "Airport Authority Hong Kong, “HKIA Cargo Data Platform — Connecting Hong Kong’s air cargo community smarter,” HKIA Cargo Intelligent Portal, 2026. [En línea]. Disponible: https://www.hkiacargo.com/en/digital-solutions/hkia-cargo-data-platform (consultado: 13 nov. 2026).",
            url: "https://www.hkiacargo.com/en/digital-solutions/hkia-cargo-data-platform",
          },
          {
            label:
              "Airport Authority Hong Kong, “Airport Authority Supports Digital Trade Finance Leveraging HKIA Cargo Data,” Airport Authority Hong Kong, 28 jul. 2025. [En línea]. Disponible: https://www.hongkongairport.com/en/media-centre/press-release/2025/pr_1804 (consultado: 13 nov. 2026).",
            url: "https://www.hongkongairport.com/en/media-centre/press-release/2025/pr_1804",
          },
          {
            label:
              "International Air Transport Association, “An end-to-end digital import process,” Airlines Magazine, 11 mar. 2024. [En línea]. Disponible: https://airlines.iata.org/2024/03/11/end-end-digital-import-process (consultado: 13 nov. 2026).",
            url: "https://airlines.iata.org/2024/03/11/end-end-digital-import-process",
          },
          {
            label:
              "Cathay Cargo, “Cathay Live Animal — Animal logistics solution,” Cathay Cargo, 2026. [En línea]. Disponible: https://www.cathaycargo.com/en-us/solutions/cathay-live-animal.html (consultado: 13 nov. 2026).",
            url: "https://www.cathaycargo.com/en-us/solutions/cathay-live-animal.html",
          },
          {
            label:
              "Cathay Cargo, “Behind the scenes: how we flew 65 of the world’s best horses to Hong Kong,” Cathay Cargo, 27 feb. 2025. [En línea]. Disponible: https://www.cathaycargo.com/en-us/stories/cargo-in-action/cathay-cargo-flew-the-best-horses-to-hong-kong.html (consultado: 13 nov. 2026).",
            url: "https://www.cathaycargo.com/en-us/stories/cargo-in-action/cathay-cargo-flew-the-best-horses-to-hong-kong.html",
          },
          {
            label:
              "Cathay Pacific, “Cathay Cargo flies CAVALLUNA’s equine cast to its first stage outside Europe,” Cathay Pacific Newsroom, 2026. [En línea]. Disponible: https://news.cathaypacific.com/cathay-cargo-flies-cavalluna-s-equine-cast-to-its-first-stage-outside-europe-htvbav (consultado: 13 nov. 2026).",
            url: "https://news.cathaypacific.com/cathay-cargo-flies-cavalluna-s-equine-cast-to-its-first-stage-outside-europe-htvbav",
          },
          {
            label:
              "LoBot LLC, “LoBot TecnoIndicator,” LoBot, 2026. [En línea]. Disponible: https://tecnoindicator.vercel.app/ (consultado: 13 nov. 2026).",
            url: "https://tecnoindicator.vercel.app/",
          },
        ],
      },
      vi: {
        title:
          "Cách Cathay Cargo Terminal vận hành logistics hằng ngày của HKIA — sân bay có lượng hàng hóa bận rộn nhất thế giới",
        excerpt:
          "HKIA vừa lần thứ 15 kể từ năm 2010 được vinh danh là sân bay hàng hóa bận rộn nhất thế giới. Sau chuyến thăm thực địa tại Cathay Cargo Terminal, nhóm LoBot giải thích cách nhà ga này đưa hàng triệu kiện hàng nhập khẩu và xuất khẩu qua sân bay, cách nền tảng dữ liệu HKIA Cargo Data Platform giúp dữ liệu luân chuyển có quản trị và bảo mật, và tất cả có ý nghĩa gì cho tương lai của nghiệp vụ vận tải hàng không.",
        body: [
          "Sân bay quốc tế Hong Kong (HKIA) vừa xác nhận — lần thứ 15 kể từ năm 2010 — danh hiệu sân bay có lượng hàng hóa bận rộn nhất thế giới: dữ liệu cả năm 2025 của Airports Council International cho thấy tổng lượng hàng thông qua đạt 5,07 triệu tấn [1]. Phía sau từng tấn hàng là một mạng lưới các nhà ga hàng hóa chuyên biệt cao, nơi hàng hóa được chuyển, kiểm tra, lưu trữ và bảo đảm suốt ngày đêm. Trong khuôn khổ nghiên cứu thực địa về vận hành logistics toàn cầu, nhóm LoBot gần đây đã ghé thăm một trong số đó: Cathay Cargo Terminal (CCT) — nhà ga hàng hóa dùng chung tại HKIA do Cathay Pacific Services Limited, công ty con hoàn toàn thuộc Cathay, vận hành [5]. Chỉ riêng năm 2025, nhà ga đã cung cấp dịch vụ xử lý hàng hóa cho Cathay Group cùng 10 hãng hàng không theo lịch bay khác và xử lý 1,7 triệu tấn hàng, tăng 8% so với năm 2024 [3]. Đây là những điều chuyến thăm giúp chúng tôi hiểu về cách mọi thứ vận hành — kèm theo lời giải cho bốn câu hỏi mà chúng tôi thường được hỏi nhiều nhất về nghiệp vụ hàng hóa hàng không tại Hong Kong.",
          "__IMAGE__:/images/blog/hong kong international airport.jpg|Nhà ga và đường băng của HKIA lúc hoàng hôn với chuyến bay đang cất cánh|Cổng hàng không của Vùng Vịnh Lớn, nhiều lần được vinh danh là sân bay hàng hóa bận rộn nhất thế giới.",
          "Vì sao sân bay bận rộn nhất thế giới lại cần những nhà ga hàng hóa phức tạp đến vậy để nhập khẩu và xuất khẩu hàng hóa giữa Trung Quốc, Hong Kong và phần còn lại của thế giới? Câu trả lời bắt đầu từ địa lý và khép lại ở vật lý. HKIA là cổng hàng không của Vùng Vịnh Lớn — nơi sinh sống của 86 triệu người tiêu dùng và thuộc về một trong những vành đai sản xuất lớn nhất thế giới — và Cathay Cargo kết nối khu vực này với hơn 100 điểm đến trên toàn cầu từ trung tâm tại Hong Kong [4]. Những mặt hàng xứng đáng đi đường hàng không — bán dẫn, dược phẩm, hải sản tươi sống, động vật sống, phụ tùng khẩn cấp và khối lượng thương mại điện tử khổng lồ — cũng chính là những mặt hàng “dễ tổn thương” nhất trước mọi chậm trễ, sai lệch nhiệt độ hay lỗi chứng từ. Vì thế, hàng hóa hàng không không đơn thuần là “các thùng hàng trên máy bay”: đó là một chuỗi cung ứng chính xác, nơi tốc độ, kiểm soát nhiệt độ, kiểm tra an ninh, tuân thủ hải quan và độ chính xác của dữ liệu đều phải đúng ngay từ lần đầu tiên, ở quy mô lớn, mỗi ngày.",
          "Quy mô khiến độ phức tạp này trở thành điều không thể tránh. Khoảng 140 hãng hàng không khai thác tại HKIA với kết nối đến hơn 200 điểm đến, và cộng đồng hàng hóa của sân bay vận hành năm cơ sở xử lý hàng hóa với tổng công suất trên 7 triệu tấn mỗi năm, dẫn đầu là SuperTerminal 1 với công suất 3,5 triệu tấn mỗi năm [2], [6]. Hệ thống ba đường băng nâng công suất thiết kế dài hạn của HKIA lên 120 triệu hành khách và 10 triệu tấn hàng hóa mỗi năm [2]. Trong khi đó, các sáng kiến mới tiếp tục mở rộng cổng xuất nhập khẩu giữa Trung Quốc, Hong Kong và thế giới: tuyến Air-Land Fresh Lane đưa hàng tươi đạt chuẩn từ HKIA về các thành phố trong Vùng Vịnh Lớn chỉ sau vài giờ, còn Khu logistics HKIA Dongguan Logistics Park đã xử lý lượng hàng trị giá hơn 57 tỷ nhân dân tệ kể từ khi vận hành thí điểm [1]. Nghiệp vụ hằng ngày với cường độ này chỉ có thể được biên đạo bên trong những nhà ga hàng hóa được thiết kế chuyên dụng.",
          "Vậy Cathay Cargo Terminal xử lý hàng triệu kiện hàng nhập và xuất khẩu bằng cách nào? Hãy bắt đầu từ quy mô: nhà ga trải rộng 246.000 m² trên bảy tầng, được thiết kế cho công suất 2,7 triệu tấn mỗi năm — một trong những nhà ga hàng hóa lớn nhất và hiện đại nhất thế giới [4], [5]. Tiếp đến là tự động hóa: các cần cẩu lưu trữ – lấy hàng di chuyển thùng hàng chuẩn (ULD) qua hệ thống kệ nhiều tầng, trong khi hệ thống số đồng bộ hóa các bước kiểm nhận, kiểm tra an ninh, lưu kho, đóng kiện và điều phối thành một quy trình duy nhất. Và tiếp nữa là chuyên biệt hóa: Trung tâm xử lý dược phẩm (Pharma Handling Centre) của nhà ga đã nhân đôi công suất lưu trữ kiểm soát nhiệt độ và có thể xử lý khoảng 235.000 tấn dược phẩm mỗi năm [4]. Cộng hưởng với mạng lưới trung tâm của Cathay Cargo — hơn 90 chuyến hàng nguyên máy khứ hồi mỗi tuần đến hơn 40 điểm đến, cộng thêm công suất khoang hàng của các chuyến bay hành khách phục vụ hơn 100 điểm đến [4] — ta có một hệ thống được thiết kế để từng lô hàng luôn di chuyển theo phút thay vì theo ngày; và cộng dồn qua một năm, đó chính là cách hàng triệu kiện hàng thông qua sân bay.",
          "__IMAGE__:/images/blog/hong kong air cargo handling.png|Xe chở pallet và tổ mặt đất đang chuyển hàng tại sân bay|Nghiệp vụ tại sân bay giữ dòng ULD lưu thông giữa máy bay và nhà ga suốt ngày đêm.",
          "Những quan sát thực địa của chính chúng tôi đã giúp bổ sung chi tiết nghiệp vụ cho quy trình nhập khẩu. Hàng hóa được dỡ khỏi máy bay hạ cánh sẽ được chuyển bằng xe tải tự động (autoloader) và các phương tiện như xe cần cẩu vào nhà ga, nơi từng lô hàng trải qua bước kiểm tra chất lượng — mọi vấn đề phát sinh đều được ghi nhận trước khi hàng tiếp tục di chuyển — sau đó được đưa vào kho lưu trữ chuyên biệt. Việc phân bổ kho phản ánh tính chất hàng hóa: môi trường kiểm soát nhiệt độ cho dược phẩm và hàng tươi sống, kho an toàn cho hàng hóa giá trị cao, và khu vực tách biệt cho hàng nguy hiểm. Khi thủ tục hải quan hoàn tất, hàng được đưa ra khỏi kho và trao cho người nhận — những bước đang ngày càng được số hóa: Cathay Cargo Terminal là nhà ga khai thác hàng hóa đầu tiên tại Hong Kong cung cấp quy trình nhận hàng nhập khẩu được số hóa trọn vẹn từ đầu đến cuối qua biểu mẫu Electronic Shipment Release Form (eSRF) trên nền tảng HKIA Cargo Data Platform [9].",
          "Dòng hàng xuất khẩu phản chiếu theo chiều ngược lại — và còn dày đặc khâu kiểm tra hơn. Hàng xuất khẩu được giao đến các bãi nhận hàng của nhà ga, được cân và lập chứng từ, rồi phải vượt qua các kiểm tra an ninh, trong đó có soi chiếu tia X, trước khi được tiếp nhận vào kho. Hàng nguy hiểm và dễ cháy được xử lý tách biệt, tại những khu vực chuyên dụng của hệ thống kho sử dụng các cần cẩu được phân biệt bằng màu sắc — những cần cẩu xanh và đỏ mà nhóm chúng tôi quan sát trong chuyến thăm được dành riêng cho dòng hàng này, giúp cô lập rủi ro khỏi hàng thông thường. Cuối cùng, hàng đã tiếp nhận sẽ được đóng thành các ULD sẵn sàng lên máy bay và được điều phối xuống đường băng cho các chuyến bay cất cánh.",
          "Điều khiến chúng tôi ấn tượng ngang với máy móc là kỷ luật xử lý ngoại lệ. Hàng quá tải kích hoạt kiểm tra bổ sung và đối chiếu cân nặng trước khi được phép đến gần bất kỳ chuyến bay nào. Hàng thiếu chứng từ được giữ tại kho chuyên dụng trong khi nhà ga liên hệ với bên nhập khẩu hoặc người giao nhận để xử lý thiếu sót; không có gì được giải phóng cho đến khi hồ sơ và hàng hóa khớp với nhau. Trong một nhà ga mùa cao điểm, nơi “cửa sổ” quá cảnh được tính bằng giờ, chính kỷ luật ngoại lệ này là ranh giới giữa một ngoại lệ được kiềm chế và một chuỗi trễ dây chuyền — nó bảo vệ an toàn khai thác cùng sự tuân thủ quy định trước, tiến độ của khách hàng sau.",
          "__IMAGE__:/images/blog/cargo warning.jpg|Nhãn cảnh báo “dễ vỡ — xin cẩn thận” trên thùng hàng|Hàng đặc biệt và nhạy cảm được cấp lộ trình xử lý riêng, từ thùng hàng dễ vỡ đến động vật sống.",
          "Rồi còn có loại hàng hóa biết ăn, biết thở và cần chỗ nghỉ riêng. Quan sát của chúng tôi về xử lý hàng đặc biệt cho thấy nhà ga nghiêm ngặt đến mức nào với động vật sống. Động vật nói chung trong lồng được chăm sóc liên tục — cho ăn, kiểm tra và theo dõi — tối đa khoảng sáu giờ mỗi lần. Ngựa đi trên lộ trình chuyên biệt hơn nữa: một cơ sở lớn được kiểm soát khí hậu, nơi từng con được cho ăn, chăm sóc, khám trên nền chuyên dụng và chuẩn bị cho vận chuyển quốc tế — ví dụ, xuất khẩu sang Úc hoặc vào Trung Quốc đại lục, hoặc nhập khẩu từ Tân Cương (Xinjiang). Thực hành chuẩn ở đây được bảo chứng bằng chứng nhận: cả Cathay Cargo lẫn Cathay Cargo Terminal đều đạt chứng nhận IATA CEIV Live Animals — hãng vận tải đầu tiên tại châu Á đạt được điều này [10] — và nhà ga có kho chứa động vật kiểm soát nhiệt độ, khu xử lý động vật rộng rãi cùng nền tiếp nhận ngựa chuyên dụng cho việc chuyển trực tiếp giữa chuồng và xe tải [10]. Khi 65 chú ngựa nhảy rào hay nhất thế giới đến Hong Kong dự giải Hong Kong International Horse Show, chúng được tiếp nhận qua Phòng tiếp nhận động vật lớn có điều hòa của nhà ga trước khi tiếp tục hành trình bằng xe tải [11], và Cathay Cargo mỗi năm vận chuyển hơn 1.000 con ngựa [12].",
          "Câu hỏi thứ ba liên quan đến tầng vô hình: HKIA Cargo Data Platform giúp gì trong việc lưu trữ và chia sẻ hàng triệu bản ghi dữ liệu do HKIA, Cathay Cargo Terminal và những nhà khai thác tương tự tạo ra — để ngành logistics hàng hóa của Hong Kong vận hành suôn sẻ hơn, trong khi dữ liệu của từng bên vẫn được quản trị đầy đủ và giữ bảo mật? Ra mắt năm 2021, nền tảng là một mạng sinh thái số dùng công nghệ blockchain, kết nối các bên liên quan chủ chốt của hàng hóa hàng không — công ty giao nhận, hãng hàng không và nhà khai thác nhà ga hàng hóa — thay thế các tích hợp điểm-điểm và giấy tờ bằng một kênh trao đổi dữ liệu trung lập, duy nhất và đồng bộ [8]. Nền tảng gồm năm phân hệ lõi — Nhập khẩu, Xuất khẩu, chuyển tải biển–hàng không (STFS), Dongguan và Tờ khai thương mại — và theo nguyên tắc chia sẻ dữ liệu “chia một lần, dùng nhiều lần”, cung cấp khả năng theo dõi hành trình lô hàng cùng các tiêu chuẩn đồng thuận về quy trình và dữ liệu [7].",
          "Mở không đồng nghĩa với tràn lan — chính yếu tố quản trị làm cho việc chia sẻ trở nên an toàn. Dữ liệu thu trên nền tảng chỉ được chia sẻ với bên thứ ba — chẳng hạn các định chế tài chính qua Kênh trao đổi dữ liệu thương mại (Commercial Data Interchange) của Cơ quan Tiền tệ Hong Kong (HKMA) — khi có sự đồng ý của người dùng tham gia [8], và cam kết dữ liệu của chính nền tảng dựa trên minh bạch, an ninh và toàn vẹn theo Pháp lệnh Bảo vệ Dữ liệu Cá nhân của Hong Kong. Nhờ vậy, mỗi nhà khai thác — trong đó có Cathay Cargo Terminal — vẫn giữ quyền quản lý hồ sơ của mình, đồng thời đóng góp chính xác những trường dữ liệu (schema) mà cộng đồng cần, vì nền tảng cung cấp một mạng trung lập cho việc chia sẻ dữ liệu dựa trên sự đồng thuận và đặt ra chuẩn quy trình cùng chuẩn dữ liệu cho tất cả [7]. Trên chính những “đường ray” đó đã xuất hiện những cột mốc tiên phong: quy trình nhận hàng nhập khẩu số hóa trọn vẹn tại Cathay Cargo Terminal [9], và dòng nền tảng đoạt giải giờ còn có HKIA Cargo Connect — nền tảng số do sân bay dẫn dắt đầu tiên trên thế giới dành cho quan hệ đối tác hãng hàng không [1].",
          "__IMAGE__:/images/blog/HKIA air cargo data platform.jpg|Đồ họa HKIA Cargo Data Platform trên hình minh họa sân bay|Nền tảng cộng đồng kết nối công ty giao nhận, hãng hàng không và nhà khai thác nhà ga trên cùng một xương sống dữ liệu dùng chung.",
          "Vậy Cathay Cargo Terminal trở thành một trung tâm logistics trọng điểm bảo đảm cho các vận hành suôn sẻ mỗi ngày tại HKIA như thế nào? Đó là đối tác nhà ga dùng chung lớn nhất của sân bay, phục vụ Cathay Group và 10 hãng hàng không khác [3]; 1,7 triệu tấn hàng năm 2025 tương đương khoảng một phần ba tổng lượng thông qua của sân bay [1], [3]; và văn hóa an toàn của nhà ga đã giành giải HKIA Safety Excellence Award — hạng Bạc theo Chương trình ghi nhận An toàn Sân bay 2025/26 [4]. Khi Hệ thống ba đường băng nâng công suất dài hạn của HKIA lên 10 triệu tấn hàng [2] và hoàn tất đơn thương mại điện tử trở thành phân khúc tăng trưởng chiến lược [1], sự pha trộn giữa tự động hóa vật lý, kho chuyên biệt, kỷ luật ngoại lệ và kết nối dữ liệu chính là thứ giúp sân bay hàng hóa bận rộn nhất thế giới giữ vững lời hứa hằng ngày.",
          "Với LoBot, chuyến thăm là hơn cả việc ngắm cảnh. Các làn dược phẩm đạt chứng nhận, những cần cẩu hàng nguy hiểm phân màu theo cấp độ rủi ro, quy trình động vật sống sáu giờ và việc chia sẻ dữ liệu dựa trên sự đồng ý — tất cả cùng vận hành mỗi ngày — củng cố niềm tin của chúng tôi rằng thế hệ nghiệp vụ logistics tiếp theo, từ nền tảng theo dõi lô hàng đến các sản phẩm có AI hỗ trợ như chính LoBot TecnoIndicator của chúng tôi, phải được xây dựng trên các nguyên tắc tương tự: chuẩn dữ liệu chính xác, xử lý ngoại lệ trung thực, và tôn trọng hành trình thực của từng kiện hàng [13].",
        ],
        references: [
          {
            label:
              "Hong Kong International Airport, “HKIA Crowned World’s Busiest Cargo Airport in 2025,” Airport Authority Hong Kong, 14 thg. 4, 2026. [Trực tuyến]. Có tại: https://www.hongkongairport.com/en/media-centre/press-release/2026/pr_1859 (truy cập: 13 thg. 11, 2026).",
            url: "https://www.hongkongairport.com/en/media-centre/press-release/2026/pr_1859",
          },
          {
            label:
              "Airport Authority Hong Kong, “Hong Kong International Airport Annual Report 2024/25,” Airport Authority Hong Kong, 25 thg. 6, 2025. [Trực tuyến]. Có tại: https://www.hongkongairport.com/iwov-resources/file/airport-authority/publications/annual-and-interim-reports/en/24_25/Eng_AR2025_full_book_bookmarked.pdf (truy cập: 13 thg. 11, 2026).",
            url: "https://www.hongkongairport.com/iwov-resources/file/airport-authority/publications/annual-and-interim-reports/en/24_25/Eng_AR2025_full_book_bookmarked.pdf",
          },
          {
            label:
              "Cathay Pacific Airways Limited, “The Cathay Group announces 2025 Annual Results,” Cathay Pacific, 11 thg. 3, 2026. [Trực tuyến]. Có tại: https://www.cathaypacific.com/content/dam/cx/about-us/investor-relations/announcements/en/2025-cx-annual-results-en.pdf (truy cập: 13 thg. 11, 2026).",
            url: "https://www.cathaypacific.com/content/dam/cx/about-us/investor-relations/announcements/en/2025-cx-annual-results-en.pdf",
          },
          {
            label:
              "Cathay Cargo, “Cathay Cargo and the Greater Bay Area,” Cathay Cargo, 2026. [Trực tuyến]. Có tại: https://www.cathaycargo.com/en-us/solutions/greater-bay-area.html (truy cập: 13 thg. 11, 2026).",
            url: "https://www.cathaycargo.com/en-us/solutions/greater-bay-area.html",
          },
          {
            label:
              "Cathay Pacific Airways Limited, “Subsidiaries, Associates & Services — Cathay Cargo Terminal (Cathay Pacific Services Limited),” Cathay Pacific, 2026. [Trực tuyến]. Có tại: https://www.cathaypacific.com/cx/en_HK/about-us/about-our-airline/subsidiaries-and-associates.html (truy cập: 13 thg. 11, 2026).",
            url: "https://www.cathaypacific.com/cx/en_HK/about-us/about-our-airline/subsidiaries-and-associates.html",
          },
          {
            label:
              "Hong Kong Trade Development Council, “Logistics Industry in Hong Kong,” HKTDC Research, 22 thg. 9, 2026. [Trực tuyến]. Có tại: https://research.hktdc.com/en/article/MzExMjkxOTgy (truy cập: 13 thg. 11, 2026).",
            url: "https://research.hktdc.com/en/article/MzExMjkxOTgy",
          },
          {
            label:
              "Airport Authority Hong Kong, “HKIA Cargo Data Platform — Connecting Hong Kong’s air cargo community smarter,” HKIA Cargo Intelligent Portal, 2026. [Trực tuyến]. Có tại: https://www.hkiacargo.com/en/digital-solutions/hkia-cargo-data-platform (truy cập: 13 thg. 11, 2026).",
            url: "https://www.hkiacargo.com/en/digital-solutions/hkia-cargo-data-platform",
          },
          {
            label:
              "Airport Authority Hong Kong, “Airport Authority Supports Digital Trade Finance Leveraging HKIA Cargo Data,” Airport Authority Hong Kong, 28 thg. 7, 2025. [Trực tuyến]. Có tại: https://www.hongkongairport.com/en/media-centre/press-release/2025/pr_1804 (truy cập: 13 thg. 11, 2026).",
            url: "https://www.hongkongairport.com/en/media-centre/press-release/2025/pr_1804",
          },
          {
            label:
              "International Air Transport Association, “An end-to-end digital import process,” Airlines Magazine, 11 thg. 3, 2024. [Trực tuyến]. Có tại: https://airlines.iata.org/2024/03/11/end-end-digital-import-process (truy cập: 13 thg. 11, 2026).",
            url: "https://airlines.iata.org/2024/03/11/end-end-digital-import-process",
          },
          {
            label:
              "Cathay Cargo, “Cathay Live Animal — Animal logistics solution,” Cathay Cargo, 2026. [Trực tuyến]. Có tại: https://www.cathaycargo.com/en-us/solutions/cathay-live-animal.html (truy cập: 13 thg. 11, 2026).",
            url: "https://www.cathaycargo.com/en-us/solutions/cathay-live-animal.html",
          },
          {
            label:
              "Cathay Cargo, “Behind the scenes: how we flew 65 of the world’s best horses to Hong Kong,” Cathay Cargo, 27 thg. 2, 2025. [Trực tuyến]. Có tại: https://www.cathaycargo.com/en-us/stories/cargo-in-action/cathay-cargo-flew-the-best-horses-to-hong-kong.html (truy cập: 13 thg. 11, 2026).",
            url: "https://www.cathaycargo.com/en-us/stories/cargo-in-action/cathay-cargo-flew-the-best-horses-to-hong-kong.html",
          },
          {
            label:
              "Cathay Pacific, “Cathay Cargo flies CAVALLUNA’s equine cast to its first stage outside Europe,” Cathay Pacific Newsroom, 2026. [Trực tuyến]. Có tại: https://news.cathaypacific.com/cathay-cargo-flies-cavalluna-s-equine-cast-to-its-first-stage-outside-europe-htvbav (truy cập: 13 thg. 11, 2026).",
            url: "https://news.cathaypacific.com/cathay-cargo-flies-cavalluna-s-equine-cast-to-its-first-stage-outside-europe-htvbav",
          },
          {
            label:
              "LoBot LLC, “LoBot TecnoIndicator,” LoBot, 2026. [Trực tuyến]. Có tại: https://tecnoindicator.vercel.app/ (truy cập: 13 thg. 11, 2026).",
            url: "https://tecnoindicator.vercel.app/",
          },
        ],
      },
    },
  },
  {
    slug: "how-operation-epic-fury-inspired-lobot-tecnoindicator",
    author: "LoBot LLC Team",
    coverEmoji: "🛢️",
    coverImage: "/images/blog/operation epic fury.png",
    publishedAt: "2026-11-07",
    translations: {
      en: {
        title:
          "How Operation Epic Fury and the ongoing Middle East wars greatly inspired the launch of LoBot TecnoIndicator",
        excerpt:
          "The 2026 Middle East conflict and the historic disruption of global oil flows exposed how fragile planning can be. Here is how those events shaped LoBot TecnoIndicator and how it helps leaders prepare for volatility.",
        body: [
          "In early 2026, a new wave of conflict in the Middle East turned energy markets into a real-time stress test for the global economy [1], [8]. For LoBot LLC, the turmoil was not just headline news — it was a clear signal that business and logistics leaders need faster, clearer, and more explainable ways to understand commodity risk. That urgency strongly inspired the launch of LoBot TecnoIndicator [10], our AI-powered energy intelligence product built to help teams make future-ready decisions when markets become unpredictable.",
          "__IMAGE__:/images/blog/oil rigs.png|Military and regional escalation imagery associated with the 2026 conflict|Conflict escalation and shipping disruption became a catalyst for energy-market volatility.",
          "Operation Epic Fury began on 28 February 2026, when the United States and Israel launched coordinated strikes against Iranian targets [1], [9]. Iran responded with missile and drone attacks across the region, and the conflict quickly expanded beyond isolated military exchanges [1], [9]. Shipping through the Strait of Hormuz — a narrow passage that normally carries a large share of the world’s seaborne oil, refined products, and liquefied natural gas — was severely disrupted [1], [4], [9]. By March 2026, the International Energy Agency described the situation as the largest supply disruption in the history of the global oil market [1], [2], [7], with crude and product flows through the Strait plunging from around 20 million barrels per day (mb/d) before the war to a fraction of normal levels and Gulf producers curtailing output as storage filled and export routes became unsafe [1], [2], [4], [9].",
          "The following months showed how quickly a regional war can ripple through global energy systems [1], [8]. Attacks and threats affected not only crude production but also refineries, pipelines, shipping, and insurance [1], [3], [6], [8]. The IEA and other market observers reported repeated shocks: tanker movements slowed or rerouted, freight and insurance costs surged, alternative pipelines were used where possible, and emergency stock releases were coordinated to cushion the market [1], [3], [4], [6]. Even when some exports recovered through ship-to-ship transfers and bypass routes, renewed attacks and risks in the Gulf and Red Sea kept markets tense [1], [3], [4]. By late 2026, refined-product markets — especially diesel and jet fuel — remained strained because refinery outages, constrained shipping, and lost export flows made it harder to deliver usable fuels, not just crude oil [1], [3], [5], [6].",
          "__IMAGE__:/images/blog/oil price rise.png|Oil infrastructure and market volatility concept|When supply routes are disrupted, price spikes can move faster than business plans.",
          "Oil prices responded with historic volatility [1], [2], [6]. Before the conflict, Brent crude traded near the low-$70s per barrel range in early 2026 market context; after the outbreak, prices spiked sharply, with major benchmarks surging and physical markets showing even larger swings [1], [2], [6]. Across 2026, agencies and analysts reported periods where Brent moved above $100 and, at times, much higher in intraday or physical-market stress, while diesel and other refined fuels often rose faster than crude because of bottlenecks in refining and transport [1], [3], [5], [6]. The World Bank, IMF, EIA, and IEA all highlighted the same pattern: constrained supply, depleted inventories, expensive freight, and fragile confidence can keep prices elevated and unpredictable even when some shipments resume [3], [5], [6].",
          "These price changes were not abstract numbers on a trading screen. They affected millions of people in everyday ways. Higher oil and fuel prices raise transportation costs, which can increase the price of food, medicine, construction materials, and consumer goods [5], [8]. Airlines, trucking companies, manufacturers, farmers, and small businesses face higher operating costs [8]. Governments in fuel-importing countries may spend more on subsidies or imports, leaving less room for social services [5]. Households feel the impact at the pump, in electricity bills where fuel costs matter, and through inflation that quietly reduces purchasing power [5], [8]. In conflict-affected and import-dependent regions, fuel shortages and price spikes can also disrupt access to essential services [5].",
          "For contractors and business owners, the crisis raised difficult but necessary questions: How exposed is our cost structure to a single shipping chokepoint such as the Strait of Hormuz [1], [4], [9]? Do our budgets assume stable fuel prices when history shows sudden shocks [2], [6]? Which suppliers, routes, and contracts would fail first if freight rates double [6], [8]? Are we reacting to yesterday’s headlines, or planning with scenarios for the next 1, 3, 5, or 10 years? And when prices move overnight, do our teams have a shared, trustworthy view of what changed and why?",
          "__IMAGE__:/images/blog/logistics.png|Global logistics and supply-chain operations|Business and logistics leaders face pressure when fuel, freight, and timing all change at once.",
          "It is understandable why many businessmen and logistics managers have felt panic during this period. Operations depend on timing, margins, and reliable delivery. When oil prices jump, freight contracts become harder to price, fuel surcharges change, inventory planning becomes uncertain, and customers may delay orders [6], [8]. A manufacturer may struggle to forecast production costs; a logistics operator may need to reroute cargo around risky corridors [4], [8]; a retailer may face higher landed costs; and a finance team may watch cash-flow assumptions break in weeks. The pain is not only the high price — it is the uncertainty. Leaders are forced to make high-stakes decisions with incomplete, fast-changing information [1], [5].",
          "This is exactly the gap LoBot TecnoIndicator was designed to address [10]. TecnoIndicator helps users explore energy-price scenarios, understand key market drivers, and turn complex signals into decision support [10]. Instead of asking teams to stitch together scattered news, raw charts, and static spreadsheets, TecnoIndicator aims to provide a clearer view of where prices may go, what factors could move them, and how businesses can respond [10]. For logistics and operations teams, that means better planning for fuel budgets, routing assumptions, contract timing, and risk discussions. For executives and analysts, it means a more structured way to evaluate optimistic, baseline, and pessimistic outcomes before volatility becomes a crisis.",
          "__IMAGE__:/images/blog/tecnoindicator promotion.png|LoBot TecnoIndicator concept graphic|TecnoIndicator turns energy-market complexity into actionable planning insight.",
          "Operation Epic Fury and the broader Middle East conflict reminded us that global markets are interconnected: a military escalation, a threatened chokepoint, or damaged infrastructure can reshape costs for people and companies thousands of miles away [1], [8], [9]. LoBot TecnoIndicator was inspired by that reality [10]. Our goal is not to predict the future with false certainty — it is to give business and logistics leaders practical intelligence, transparent scenarios, and AI-assisted analysis so they can plan with more confidence, act earlier, and protect the people and operations that depend on them.",
        ],
        references: [
          {
            label:
              "International Energy Agency, “The Middle East and Global Energy Markets,” IEA, 2026. [Online]. Available: https://www.iea.org/topics/the-middle-east-and-global-energy-markets (accessed Nov. 7, 2026).",
            url: "https://www.iea.org/topics/the-middle-east-and-global-energy-markets",
          },
          {
            label:
              "International Energy Agency, “Oil Market Report - March 2026,” IEA, Mar. 12, 2026. [Online]. Available: https://www.iea.org/reports/oil-market-report-march-2026 (accessed Nov. 7, 2026).",
            url: "https://www.iea.org/reports/oil-market-report-march-2026",
          },
          {
            label:
              "International Energy Agency, “Oil Market Report - October 2026,” IEA, Oct. 14, 2026. [Online]. Available: https://www.iea.org/reports/oil-market-report-october-2026 (accessed Nov. 7, 2026).",
            url: "https://www.iea.org/reports/oil-market-report-october-2026",
          },
          {
            label:
              "International Energy Agency, “Middle East Maritime Chokepoints Shipping Monitor,” IEA, 2026. [Online]. Available: https://www.iea.org/data-and-statistics/data-tools/middle-east-maritime-chokepoints-shipping-monitor (accessed Nov. 7, 2026).",
            url: "https://www.iea.org/data-and-statistics/data-tools/middle-east-maritime-chokepoints-shipping-monitor",
          },
          {
            label:
              "World Bank, “Depleted inventories leave oil markets exposed to further supply disruptions,” World Bank Blogs, Nov. 5, 2026. [Online]. Available: https://blogs.worldbank.org/en/opendata/depleted-inventories-leave-oil-markets-exposed-to-further-supply (accessed Nov. 7, 2026).",
            url: "https://blogs.worldbank.org/en/opendata/depleted-inventories-leave-oil-markets-exposed-to-further-supply",
          },
          {
            label:
              "U.S. Energy Information Administration, “Short-Term Energy Outlook: Global Oil,” EIA, 2026. [Online]. Available: https://www.eia.gov/outlooks/steo/report/global_oil.php (accessed Nov. 7, 2026).",
            url: "https://www.eia.gov/outlooks/steo/report/global_oil.php",
          },
          {
            label:
              "Reuters, “World faces largest-ever oil supply disruption on Middle East war, IEA says,” Reuters, Mar. 12, 2026. [Online]. Available: https://www.reuters.com/business/energy/world-faces-largest-ever-oil-supply-disruption-middle-east-war-iea-says-2026-03-12/ (accessed Nov. 7, 2026).",
            url: "https://www.reuters.com/business/energy/world-faces-largest-ever-oil-supply-disruption-middle-east-war-iea-says-2026-03-12/",
          },
          {
            label:
              "Reuters, “U.S.-Israel war with Iran sends shockwaves through global business,” Reuters, Mar. 6, 2026. [Online]. Available: https://www.reuters.com/world/europe/us-israel-war-with-iran-sends-shockwaves-through-global-business-2026-03-06/ (accessed Nov. 7, 2026).",
            url: "https://www.reuters.com/world/europe/us-israel-war-with-iran-sends-shockwaves-through-global-business-2026-03-06/",
          },
          {
            label:
              "Congressional Research Service, “The Strait of Hormuz: Security Developments and Impacts on Oil,” U.S. Congress, 2026. [Online]. Available: https://www.congress.gov/crs-product/R45281 (accessed Nov. 7, 2026).",
            url: "https://www.congress.gov/crs-product/R45281",
          },
          {
            label:
              "LoBot LLC, “LoBot TecnoIndicator,” LoBot, 2026. [Online]. Available: https://tecnoindicator.vercel.app/ (accessed Nov. 7, 2026).",
            url: "https://tecnoindicator.vercel.app/",
          },
        ],
      },
      es: {
        title:
          "Cómo la Operación Furia Épica y las guerras en curso en Oriente Medio inspiraron el lanzamiento de LoBot TecnoIndicator",
        excerpt:
          "El conflicto de Oriente Medio en 2026 y la histórica interrupción de los flujos mundiales de petróleo mostraron lo frágil que puede ser la planificación. Así influyeron esos hechos en LoBot TecnoIndicator y cómo ayuda a prepararse ante la volatilidad.",
        body: [
          "A comienzos de 2026, una nueva ola de conflicto en Oriente Medio convirtió los mercados energéticos en una prueba de resistencia en tiempo real para la economía mundial [1], [8]. Para LoBot LLC, la turbulencia no fue solo un titular: fue una señal clara de que los líderes empresariales y logísticos necesitan formas más rápidas, claras y explicables de entender el riesgo de las materias primas. Esa urgencia inspiró en gran medida el lanzamiento de LoBot TecnoIndicator [10], nuestro producto de inteligencia energética con IA diseñado para ayudar a los equipos a tomar decisiones preparadas para el futuro cuando los mercados se vuelven impredecibles.",
          "__IMAGE__:/images/blog/oil rigs.png|Imagen asociada a la escalada militar y regional del conflicto de 2026|La escalada del conflicto y la interrupción del transporte marítimo impulsaron la volatilidad energética.",
          "La Operación Furia Épica comenzó el 28 de febrero de 2026, cuando Estados Unidos e Israel lanzaron ataques coordinados contra objetivos iraníes [1], [9]. Irán respondió con misiles y drones en toda la región, y el conflicto se amplió rápidamente más allá de intercambios militares aislados [1], [9]. El transporte marítimo por el estrecho de Ormuz —un paso estrecho que normalmente transporta una gran parte del petróleo, los productos refinados y el gas natural licuado que se mueven por mar— sufrió graves interrupciones [1], [4], [9]. En marzo de 2026, la Agencia Internacional de la Energía describió la situación como la mayor interrupción del suministro en la historia del mercado mundial del petróleo [1], [2], [7]: los flujos de crudo y productos por el estrecho cayeron desde unos 20 millones de barriles diarios (mb/d) antes de la guerra a una fracción de los niveles normales, mientras los productores del Golfo reducían la producción al llenarse los almacenamientos y volverse inseguras las rutas de exportación [1], [2], [4], [9].",
          "Los meses siguientes mostraron con qué rapidez una guerra regional puede propagarse por los sistemas energéticos mundiales [1], [8]. Los ataques y las amenazas afectaron no solo a la producción de crudo, sino también a refinerías, oleoductos, transporte marítimo y seguros [1], [3], [6], [8]. La AIE y otros observadores informaron de choques repetidos: los buques cisterna redujeron su actividad o cambiaron de ruta, los costos de flete y seguro se dispararon, se utilizaron oleoductos alternativos cuando fue posible y se coordinaron liberaciones de reservas de emergencia para amortiguar el mercado [1], [3], [4], [6]. Incluso cuando algunas exportaciones se recuperaron mediante transferencias barco a barco y rutas alternativas, los nuevos ataques y riesgos en el Golfo y el mar Rojo mantuvieron la tensión [1], [3], [4]. A finales de 2026, los mercados de productos refinados —especialmente el diésel y el combustible de aviación— seguían bajo presión porque las paradas de refinerías, las limitaciones marítimas y la pérdida de flujos de exportación dificultaban la entrega de combustibles utilizables, no solo de crudo [1], [3], [5], [6].",
          "__IMAGE__:/images/blog/oil price rise.png|Concepto de infraestructura petrolera y volatilidad del mercado|Cuando se interrumpen las rutas de suministro, los precios pueden cambiar más rápido que los planes empresariales.",
          "Los precios del petróleo respondieron con una volatilidad histórica [1], [2], [6]. Antes del conflicto, el Brent cotizaba en un contexto cercano a los 70 dólares por barril a comienzos de 2026; tras el estallido, los precios subieron con fuerza y los mercados físicos mostraron oscilaciones aún mayores [1], [2], [6]. Durante 2026, agencias y analistas informaron de periodos en los que el Brent superó los 100 dólares y, en momentos de tensión, alcanzó niveles mucho más altos, mientras que el diésel y otros combustibles refinados a menudo subieron más rápido que el crudo debido a los cuellos de botella en refino y transporte [1], [3], [5], [6]. El Banco Mundial, el FMI, la EIA y la AIE señalaron el mismo patrón: oferta limitada, inventarios agotados, fletes caros y confianza frágil pueden mantener los precios elevados e impredecibles incluso cuando se reanudan algunos envíos [3], [5], [6].",
          "Estos cambios de precios no fueron cifras abstractas. Afectaron a millones de personas en la vida cotidiana. Los precios más altos del petróleo y los combustibles elevan los costos de transporte, lo que puede encarecer alimentos, medicinas, materiales de construcción y bienes de consumo [5], [8]. Las aerolíneas, las empresas de transporte, los fabricantes, los agricultores y las pequeñas empresas enfrentan mayores costos operativos [8]. Los gobiernos de países importadores pueden gastar más en subsidios o importaciones, dejando menos margen para servicios sociales [5]. Los hogares lo sienten en el surtidor, en las facturas de energía cuando importa el costo del combustible y mediante una inflación que reduce el poder adquisitivo [5], [8]. En regiones dependientes de las importaciones o afectadas por conflictos, la escasez de combustible y las subidas de precios también pueden interrumpir servicios esenciales [5].",
          "Para contratistas y proprietarios de negocio, la crisis planteó preguntas difíciles pero necesarias: ¿Cuán expuesta está nuestra estructura de costos a un único punto crítico marítimo como el estrecho de Ormuz [1], [4], [9]? ¿Nuestros presupuestos asumen precios estables del combustible cuando la historia muestra choques repentinos [2], [6]? ¿Qué proveedores, rutas y contratos fallarían primero si las tarifas de flete se duplican [6], [8]? ¿Estamos reaccionando a los titulares de ayer o planificando con escenarios para los próximos 1, 3, 5 o 10 años? Y cuando los precios cambian de la noche a la mañana, ¿nuestros equipos tienen una visión compartida y confiable de lo que cambió y por qué?",
          "__IMAGE__:/images/blog/logistics.png|Operaciones logísticas y de cadena de suministro global|Los líderes empresariales y logísticos sienten presión cuando cambian a la vez el combustible, el flete y los plazos.",
          "Es comprensible que muchos empresarios y gerentes de logística hayan sentido pánico en este periodo. Las operaciones dependen del tiempo, los márgenes y la entrega confiable. Cuando los precios del petróleo suben, los contratos de flete son más difíciles de calcular, cambian los recargos por combustible, la planificación de inventarios se vuelve incierta y los clientes pueden retrasar pedidos [6], [8]. Un fabricante puede tener dificultades para prever los costos de producción; un operador logístico puede necesitar desviar cargas por corredores más seguros [4], [8]; un minorista puede enfrentar costos de importación más altos; y un equipo financiero puede ver cómo los supuestos de flujo de caja se rompen en pocas semanas. El problema no es solo el precio alto: es la incertidumbre. Los líderes deben tomar decisiones de alto impacto con información incompleta y cambiante [1], [5].",
          "Precisamente esa brecha es la que LoBot TecnoIndicator fue diseñado para cubrir [10]. TecnoIndicator ayuda a explorar escenarios de precios energéticos, comprender los factores clave del mercado y convertir señales complejas en apoyo para la toma de decisiones [10]. En lugar de obligar a los equipos a unir noticias dispersas, gráficos sin contexto y hojas de cálculo estáticas, TecnoIndicator busca ofrecer una visión más clara de hacia dónde pueden ir los precios, qué factores podrían moverlos y cómo pueden responder las empresas [10]. Para logística y operaciones, eso significa planificar mejor presupuestos de combustible, supuestos de rutas, tiempos de contratación y discusiones de riesgo. Para directivos y analistas, ofrece una forma más estructurada de evaluar resultados optimistas, base y pesimistas antes de que la volatilidad se convierta en crisis.",
          "__IMAGE__:/images/blog/tecnoindicator promotion.png|Gráfico conceptual de LoBot TecnoIndicator|TecnoIndicator convierte la complejidad del mercado energético en información práctica para planificar.",
          "La Operación Furia Épica y el conflicto más amplio en Oriente Medio nos recordaron que los mercados globales están interconectados: una escalada militar, un punto crítico marítimo amenazado o una infraestructura dañada pueden cambiar los costos de personas y empresas a miles de kilómetros [1], [8], [9]. LoBot TecnoIndicator nació inspirado por esa realidad [10]. Nuestro objetivo no es predecir el futuro con una certeza falsa, sino ofrecer inteligencia práctica, escenarios transparentes y análisis asistido por IA para que los líderes empresariales y logísticos planifiquen con más confianza, actúen antes y protejan a las personas y operaciones que dependen de ellos.",
        ],
        references: [
          {
            label:
              "International Energy Agency, “The Middle East and Global Energy Markets,” IEA, 2026. [En línea]. Disponible: https://www.iea.org/topics/the-middle-east-and-global-energy-markets (consultado: 7 nov. 2026).",
            url: "https://www.iea.org/topics/the-middle-east-and-global-energy-markets",
          },
          {
            label:
              "International Energy Agency, “Oil Market Report - March 2026,” IEA, 12 mar. 2026. [En línea]. Disponible: https://www.iea.org/reports/oil-market-report-march-2026 (consultado: 7 nov. 2026).",
            url: "https://www.iea.org/reports/oil-market-report-march-2026",
          },
          {
            label:
              "International Energy Agency, “Oil Market Report - October 2026,” IEA, 14 oct. 2026. [En línea]. Disponible: https://www.iea.org/reports/oil-market-report-october-2026 (consultado: 7 nov. 2026).",
            url: "https://www.iea.org/reports/oil-market-report-october-2026",
          },
          {
            label:
              "International Energy Agency, “Middle East Maritime Chokepoints Shipping Monitor,” IEA, 2026. [En línea]. Disponible: https://www.iea.org/data-and-statistics/data-tools/middle-east-maritime-chokepoints-shipping-monitor (consultado: 7 nov. 2026).",
            url: "https://www.iea.org/data-and-statistics/data-tools/middle-east-maritime-chokepoints-shipping-monitor",
          },
          {
            label:
              "World Bank, “Depleted inventories leave oil markets exposed to further supply disruptions,” World Bank Blogs, 5 nov. 2026. [En línea]. Disponible: https://blogs.worldbank.org/en/opendata/depleted-inventories-leave-oil-markets-exposed-to-further-supply (consultado: 7 nov. 2026).",
            url: "https://blogs.worldbank.org/en/opendata/depleted-inventories-leave-oil-markets-exposed-to-further-supply",
          },
          {
            label:
              "U.S. Energy Information Administration, “Short-Term Energy Outlook: Global Oil,” EIA, 2026. [En línea]. Disponible: https://www.eia.gov/outlooks/steo/report/global_oil.php (consultado: 7 nov. 2026).",
            url: "https://www.eia.gov/outlooks/steo/report/global_oil.php",
          },
          {
            label:
              "Reuters, “World faces largest-ever oil supply disruption on Middle East war, IEA says,” Reuters, 12 mar. 2026. [En línea]. Disponible: https://www.reuters.com/business/energy/world-faces-largest-ever-oil-supply-disruption-middle-east-war-iea-says-2026-03-12/ (consultado: 7 nov. 2026).",
            url: "https://www.reuters.com/business/energy/world-faces-largest-ever-oil-supply-disruption-middle-east-war-iea-says-2026-03-12/",
          },
          {
            label:
              "Reuters, “U.S.-Israel war with Iran sends shockwaves through global business,” Reuters, 6 mar. 2026. [En línea]. Disponible: https://www.reuters.com/world/europe/us-israel-war-with-iran-sends-shockwaves-through-global-business-2026-03-06/ (consultado: 7 nov. 2026).",
            url: "https://www.reuters.com/world/europe/us-israel-war-with-iran-sends-shockwaves-through-global-business-2026-03-06/",
          },
          {
            label:
              "Congressional Research Service, “The Strait of Hormuz: Security Developments and Impacts on Oil,” U.S. Congress, 2026. [En línea]. Disponible: https://www.congress.gov/crs-product/R45281 (consultado: 7 nov. 2026).",
            url: "https://www.congress.gov/crs-product/R45281",
          },
          {
            label:
              "LoBot LLC, “LoBot TecnoIndicator,” LoBot, 2026. [En línea]. Disponible: https://tecnoindicator.vercel.app/ (consultado: 7 nov. 2026).",
            url: "https://tecnoindicator.vercel.app/",
          },
        ],
      },
      vi: {
        title:
          "Chiến dịch Epic Fury và các cuộc chiến tương tự ở khu vực Trung Đông đã tác động đến sự ra mắt của LoBot TecnoIndicator như thế nào",
        excerpt:
          "Xung đột Trung Đông năm 2026 và sự gián đoạn lịch sử của dòng chảy dầu mỏ toàn cầu cho thấy việc hoạch định có thể mong manh đến mức nào. Đây là cách những sự kiện đó định hình LoBot TecnoIndicator và cách công cụ này hỗ trợ ứng phó biến động.",
        body: [
          "Đầu năm 2026, một làn sóng xung đột mới tại Trung Đông đã biến thị trường năng lượng thành bài kiểm tra sức chịu đựng theo thời gian thực của nền kinh tế toàn cầu [1], [8]. Với LoBot LLC, biến động ấy không chỉ là tin tức — đó là tín hiệu rõ ràng rằng các nhà lãnh đạo doanh nghiệp và logistics cần những cách nhanh hơn, rõ ràng hơn và dễ giải thích hơn để hiểu rủi ro hàng hóa. Sự cấp bách đó đã truyền cảm hứng mạnh mẽ cho việc ra mắt LoBot TecnoIndicator [10], sản phẩm trí tuệ năng lượng ứng dụng AI của chúng tôi, được xây dựng để giúp các đội ngũ đưa ra quyết định sẵn sàng cho tương lai khi thị trường trở nên khó lường.",
          "__IMAGE__:/images/blog/oil rigs.png|Hình ảnh gợi liên tưởng đến leo thang quân sự và khu vực trong xung đột năm 2026|Leo thang xung đột và gián đoạn vận tải biển trở thành chất xúc tác cho biến động thị trường năng lượng.",
          "Chiến dịch Epic Fury bắt đầu vào ngày 28 tháng 2 năm 2026, khi Hoa Kỳ và Israel tiến hành các cuộc tấn công phối hợp nhằm vào các mục tiêu của Iran [1], [9]. Iran đáp trả bằng tên lửa và máy bay không người lái trên khắp khu vực, và xung đột nhanh chóng lan rộng vượt ra ngoài các cuộc trao đổi quân sự riêng lẻ [1], [9]. Hoạt động vận tải qua eo biển Hormuz — tuyến đường hẹp thường vận chuyển một phần lớn dầu thô, sản phẩm tinh chế và khí tự nhiên hóa lỏng đi bằng đường biển của thế giới — bị gián đoạn nghiêm trọng [1], [4], [9]. Đến tháng 3 năm 2026, Cơ quan Năng lượng Quốc tế (IEA) mô tả đây là sự gián đoạn nguồn cung lớn nhất trong lịch sử thị trường dầu mỏ toàn cầu [1], [2], [7]: dòng chảy dầu thô và sản phẩm qua eo biển giảm từ khoảng 20 triệu thùng/ngày (mb/d) trước chiến tranh xuống chỉ còn một phần nhỏ so với mức bình thường, trong khi các nhà sản xuất vùng Vịnh phải cắt giảm sản lượng khi kho chứa đầy và tuyến xuất khẩu trở nên không an toàn [1], [2], [4], [9].",
          "Những tháng tiếp theo cho thấy một cuộc chiến khu vực có thể lan sang hệ thống năng lượng toàn cầu nhanh đến mức nào [1], [8]. Các cuộc tấn công và đe dọa không chỉ ảnh hưởng đến sản xuất dầu thô mà còn tác động đến nhà máy lọc dầu, đường ống, vận tải biển và bảo hiểm [1], [3], [6], [8]. IEA cùng các tổ chức theo dõi thị trường ghi nhận nhiều cú sốc liên tiếp: tàu chở dầu giảm tốc hoặc đổi tuyến, chi phí vận chuyển và bảo hiểm tăng vọt, các đường ống thay thế được sử dụng khi có thể, và các đợt xả kho dự trữ khẩn cấp được phối hợp để hạ nhiệt thị trường [1], [3], [4], [6]. Dù một số hoạt động xuất khẩu phục hồi nhờ chuyển tải ngoài khơi và các tuyến vòng, các cuộc tấn công mới cùng rủi ro tại Vịnh Ba Tư và Biển Đỏ vẫn khiến thị trường căng thẳng [1], [3], [4]. Đến cuối năm 2026, thị trường sản phẩm tinh chế — đặc biệt là dầu diesel và nhiên liệu hàng không — vẫn chịu áp lực vì nhà máy lọc dầu ngừng hoạt động, vận tải bị hạn chế và dòng xuất khẩu sụt giảm khiến việc cung ứng nhiên liệu sử dụng được khó khăn hơn, không chỉ là dầu thô [1], [3], [5], [6].",
          "__IMAGE__:/images/blog/oil price rise.png|Khái niệm hạ tầng dầu mỏ và biến động thị trường|Khi các tuyến cung ứng bị gián đoạn, giá có thể biến động nhanh hơn kế hoạch kinh doanh.",
          "Giá dầu phản ứng bằng mức biến động lịch sử [1], [2], [6]. Trước xung đột, dầu Brent giao dịch quanh vùng đầu 70 USD/thùng trong bối cảnh đầu năm 2026; sau khi chiến sự bùng phát, giá tăng mạnh, các chỉ báo chính tăng vọt và thị trường thực tế còn dao động lớn hơn [1], [2], [6]. Trong năm 2026, các cơ quan và chuyên gia ghi nhận nhiều giai đoạn Brent vượt 100 USD/thùng và có lúc còn cao hơn nhiều trong các nhịp căng thẳng, trong khi diesel và các nhiên liệu tinh chế khác thường tăng nhanh hơn dầu thô do tắc nghẽn ở khâu lọc và vận chuyển [1], [3], [5], [6]. Ngân hàng Thế giới, IMF, EIA và IEA đều chỉ ra cùng một quy luật: nguồn cung bị hạn chế, tồn kho cạn dần, cước vận tải đắt đỏ và niềm tin mong manh có thể giữ giá ở mức cao và khó đoán ngay cả khi một phần hàng hóa được nối lại [3], [5], [6].",
          "Những thay đổi về giá không phải là con số trừu tượng. Chúng ảnh hưởng đến hàng triệu người trong đời sống hằng ngày. Giá dầu và nhiên liệu tăng làm chi phí vận chuyển tăng theo, từ đó có thể đẩy giá thực phẩm, thuốc men, vật liệu xây dựng và hàng tiêu dùng lên cao [5], [8]. Hãng hàng không, doanh nghiệp vận tải, nhà sản xuất, nông dân và doanh nghiệp nhỏ phải đối mặt với chi phí vận hành lớn hơn [8]. Chính phủ ở các nước nhập khẩu nhiên liệu có thể phải chi nhiều hơn cho trợ giá hoặc nhập khẩu, làm giảm dư địa cho dịch vụ xã hội [5]. Hộ gia đình cảm nhận tác động tại trạm xăng, trong hóa đơn năng lượng khi chi phí nhiên liệu tăng, và qua lạm phát làm giảm sức mua [5], [8]. Ở những khu vực phụ thuộc nhập khẩu hoặc bị ảnh hưởng bởi xung đột, tình trạng thiếu nhiên liệu và giá tăng đột biến còn có thể làm gián đoạn các dịch vụ thiết yếu [5].",
          "Riêng đối với các nhà thầu và các chủ đầu tư doanh nghiệp, cuộc khủng hoảng đặt ra những câu hỏi khó nhưng cần thiết: Cơ cấu chi phí của chúng ta phụ thuộc vào một điểm nghẽn vận tải như eo biển Hormuz đến mức nào [1], [4], [9]? Ngân sách có đang giả định giá nhiên liệu ổn định trong khi lịch sử cho thấy những cú sốc bất ngờ [2], [6]? Nhà cung cấp, tuyến đường và hợp đồng nào sẽ gặp rủi ro đầu tiên nếu cước vận tải tăng gấp đôi [6], [8]? Chúng ta đang phản ứng theo tin tức hôm qua hay đang hoạch định bằng các kịch bản cho 1, 3, 5 hay 10 năm tới? Và khi giá thay đổi chỉ sau một đêm, các đội ngũ có cùng một bức tranh đáng tin cậy về điều gì đã thay đổi và vì sao không?",
          "__IMAGE__:/images/blog/logistics.png|Hoạt động logistics và chuỗi cung ứng toàn cầu|Các nhà lãnh đạo doanh nghiệp và logistics chịu áp lực khi nhiên liệu, cước phí và thời gian đều thay đổi cùng lúc.",
          "Có thể hiểu vì sao nhiều doanh nhân và nhà quản lý logistics cảm thấy hoang mang trong giai đoạn này. Hoạt động kinh doanh phụ thuộc vào thời gian, biên lợi nhuận và khả năng giao hàng đáng tin cậy. Khi giá dầu tăng, hợp đồng vận chuyển khó định giá hơn, phụ phí nhiên liệu thay đổi, kế hoạch tồn kho trở nên bất định và khách hàng có thể trì hoãn đơn hàng [6], [8]. Một nhà sản xuất có thể gặp khó khi dự báo chi phí sản xuất; một đơn vị logistics có thể phải đổi tuyến hàng hóa để tránh hành lang rủi ro [4], [8]; một nhà bán lẻ có thể chịu chi phí đầu vào cao hơn; và đội tài chính có thể thấy các giả định dòng tiền bị phá vỡ chỉ trong vài tuần. Nỗi đau không chỉ nằm ở mức giá cao — mà còn ở sự bất định. Các nhà lãnh đạo buộc phải đưa ra quyết định lớn với thông tin không đầy đủ và thay đổi liên tục [1], [5].",
          "Đó chính là khoảng trống mà LoBot TecnoIndicator được tạo ra để giải quyết [10]. TecnoIndicator giúp người dùng khám phá các kịch bản giá năng lượng, hiểu các động lực thị trường quan trọng và chuyển tín hiệu phức tạp thành hỗ trợ ra quyết định [10]. Thay vì buộc các đội ngũ phải ghép nối tin tức rời rạc, biểu đồ thô và bảng tính tĩnh, TecnoIndicator hướng tới việc cung cấp cái nhìn rõ hơn về xu hướng giá, những yếu tố có thể tác động và cách doanh nghiệp ứng phó [10]. Với đội ngũ logistics và vận hành, điều đó có nghĩa là lập kế hoạch tốt hơn cho ngân sách nhiên liệu, giả định tuyến đường, thời điểm ký hợp đồng và thảo luận rủi ro. Với lãnh đạo và chuyên viên phân tích, đó là cách tiếp cận có cấu trúc hơn để đánh giá các kịch bản lạc quan, cơ sở và bi quan trước khi biến động trở thành khủng hoảng.",
          "__IMAGE__:/images/blog/tecnoindicator promotion.png|Đồ họa khái niệm LoBot TecnoIndicator|TecnoIndicator biến sự phức tạp của thị trường năng lượng thành thông tin hoạch định có thể hành động.",
          "Chiến dịch Epic Fury và xung đột Trung Đông rộng hơn đã nhắc chúng tôi rằng các thị trường toàn cầu có liên kết chặt chẽ: một đợt leo thang quân sự, một điểm nghẽn vận tải bị đe dọa hay hạ tầng bị tấn công có thể làm thay đổi chi phí của con người và doanh nghiệp ở cách xa hàng nghìn kilomet [1], [8], [9]. LoBot TecnoIndicator được truyền cảm hứng từ thực tế đó [10]. Mục tiêu của chúng tôi không phải dự đoán tương lai với sự chắc chắn sai lầm — mà là cung cấp trí tuệ thực tiễn, kịch bản minh bạch và phân tích hỗ trợ bởi AI để các nhà lãnh đạo doanh nghiệp và logistics có thể hoạch định tự tin hơn, hành động sớm hơn và bảo vệ những con người cùng hoạt động phụ thuộc vào họ.",
        ],
        references: [
          {
            label:
              "International Energy Agency, “The Middle East and Global Energy Markets,” IEA, 2026. [Trực tuyến]. Có tại: https://www.iea.org/topics/the-middle-east-and-global-energy-markets (truy cập: 7 thg. 11, 2026).",
            url: "https://www.iea.org/topics/the-middle-east-and-global-energy-markets",
          },
          {
            label:
              "International Energy Agency, “Oil Market Report - March 2026,” IEA, 12 thg. 3, 2026. [Trực tuyến]. Có tại: https://www.iea.org/reports/oil-market-report-march-2026 (truy cập: 7 thg. 11, 2026).",
            url: "https://www.iea.org/reports/oil-market-report-march-2026",
          },
          {
            label:
              "International Energy Agency, “Oil Market Report - October 2026,” IEA, 14 thg. 10, 2026. [Trực tuyến]. Có tại: https://www.iea.org/reports/oil-market-report-october-2026 (truy cập: 7 thg. 11, 2026).",
            url: "https://www.iea.org/reports/oil-market-report-october-2026",
          },
          {
            label:
              "International Energy Agency, “Middle East Maritime Chokepoints Shipping Monitor,” IEA, 2026. [Trực tuyến]. Có tại: https://www.iea.org/data-and-statistics/data-tools/middle-east-maritime-chokepoints-shipping-monitor (truy cập: 7 thg. 11, 2026).",
            url: "https://www.iea.org/data-and-statistics/data-tools/middle-east-maritime-chokepoints-shipping-monitor",
          },
          {
            label:
              "World Bank, “Depleted inventories leave oil markets exposed to further supply disruptions,” World Bank Blogs, 5 thg. 11, 2026. [Trực tuyến]. Có tại: https://blogs.worldbank.org/en/opendata/depleted-inventories-leave-oil-markets-exposed-to-further-supply (truy cập: 7 thg. 11, 2026).",
            url: "https://blogs.worldbank.org/en/opendata/depleted-inventories-leave-oil-markets-exposed-to-further-supply",
          },
          {
            label:
              "U.S. Energy Information Administration, “Short-Term Energy Outlook: Global Oil,” EIA, 2026. [Trực tuyến]. Có tại: https://www.eia.gov/outlooks/steo/report/global_oil.php (truy cập: 7 thg. 11, 2026).",
            url: "https://www.eia.gov/outlooks/steo/report/global_oil.php",
          },
          {
            label:
              "Reuters, “World faces largest-ever oil supply disruption on Middle East war, IEA says,” Reuters, 12 thg. 3, 2026. [Trực tuyến]. Có tại: https://www.reuters.com/business/energy/world-faces-largest-ever-oil-supply-disruption-middle-east-war-iea-says-2026-03-12/ (truy cập: 7 thg. 11, 2026).",
            url: "https://www.reuters.com/business/energy/world-faces-largest-ever-oil-supply-disruption-middle-east-war-iea-says-2026-03-12/",
          },
          {
            label:
              "Reuters, “U.S.-Israel war with Iran sends shockwaves through global business,” Reuters, 6 thg. 3, 2026. [Trực tuyến]. Có tại: https://www.reuters.com/world/europe/us-israel-war-with-iran-sends-shockwaves-through-global-business-2026-03-06/ (truy cập: 7 thg. 11, 2026).",
            url: "https://www.reuters.com/world/europe/us-israel-war-with-iran-sends-shockwaves-through-global-business-2026-03-06/",
          },
          {
            label:
              "Congressional Research Service, “The Strait of Hormuz: Security Developments and Impacts on Oil,” U.S. Congress, 2026. [Trực tuyến]. Có tại: https://www.congress.gov/crs-product/R45281 (truy cập: 7 thg. 11, 2026).",
            url: "https://www.congress.gov/crs-product/R45281",
          },
          {
            label:
              "LoBot LLC, “LoBot TecnoIndicator,” LoBot, 2026. [Trực tuyến]. Có tại: https://tecnoindicator.vercel.app/ (truy cập: 7 thg. 11, 2026).",
            url: "https://tecnoindicator.vercel.app/",
          },
        ],
      },
    } satisfies BlogTranslations,
  },
  {
    slug: "introducing-lobot-llc",
    author: "LoBot LLC Team",
    coverEmoji: "🚀",
    coverImage: null,
    publishedAt: "2026-10-28",
    translations: {
      en: {
        title: "Introducing LoBot LLC: building future-ready decision tools",
        excerpt:
          "From an open-source energy forecasting app to an AI-native company — here's why we founded LoBot LLC and what comes next.",
        body: [
          "Today we're proud to officially introduce LoBot LLC — an AI-native startup that creates business solutions enabling enterprises to make future-ready strategic decisions.",
          "Our story began in September 2026 with TecnoIndicator, an open-source web app that forecasts global oil, electricity and water prices accurately up to ten years ahead. We built it because the business and logistics managers we talked to were committing budgets, contracts and routes years in advance — while the forecasts they needed were locked behind expensive enterprise subscriptions, buried in long reports, or simply too short-term to be useful.",
          "TecnoIndicator quickly grew a passionate, fast-moving community. Human developers and AI agents contributed hundreds of commits and dozens of pull requests, improving everything from regional intelligence and multi-currency support to AI-curated price drivers and strategy recommendations. That momentum made one thing clear: this was bigger than a single project.",
          "We began officially forming the company as LoBot LLC in October of this year, with a simple mission: empower businesses of every size with robust logistics and productivity solutions, accelerate innovation with AI built on open-source foundations, keep open source at our core, and design architectures that scale from startups to large enterprises.",
          "We're highly agile, AI-native, human-centric and transparent-first company. We believe trust is our priority number one, that quality matters more than volume, and that technology must benefit everyone in the 4.0 tech era today — which is why we're always ready to share valuable resources so that everyone can access.",
          "What's next? We'll keep continuously improving TecnoIndicator and building similar useful tools for business and logistics managers. Don't forget to try the latest and best products from LoBot to boost your company's performance!\nIf you want to build and grow together with the LoBot community, isn't this the perfect moment to apply to LoBot right away?\n\nWELCOME TO LOBOT LLC!!!!!",
        ],
      },
      es: {
        title: "Presentamos LoBot LLC: herramientas de decisión preparadas para el futuro",
        excerpt:
          "De una app open source de pronóstico energético a una empresa nativa en IA: por qué fundamos LoBot LLC y lo que viene.",
        body: [
          "Hoy nos enorgullece presentar oficialmente LoBot LLC, una startup nativa en IA que crea soluciones empresariales para que las empresas tomen decisiones estratégicas preparadas para el futuro.",
          "Nuestra historia comenzó en septiembre de 2026 con TecnoIndicator, una app web de código abierto que pronostica con precisión los precios globales del petróleo, la electricidad y el agua hasta diez años. La creamos porque los gerentes de negocio y logística con los que hablamos comprometían presupuestos, contratos y rutas con años de antelación, mientras que los pronósticos que necesitaban estaban tras costosas suscripciones, enterrados en largos informes o eran demasiado cortoplacistas.",
          "TecnoIndicator creó rápidamente una comunidad apasionada y dinámica. Desarrolladores humanos y agentes de IA aportaron cientos de commits y decenas de pull requests, mejorando desde la inteligencia regional y el soporte multimoneda hasta los factores curados por IA y las recomendaciones estratégicas. Ese impulso dejó algo claro: esto era más grande que un solo proyecto.",
          "Comenzamos oficialmente a formar la empresa LoBot LLC en octubre de este año, con una misión sencilla: empoderar a empresas de todos los tamaños con soluciones robustas de logística y productividad, acelerar la innovación con IA sobre bases open source, mantener el código abierto como núcleo y diseñar arquitecturas que escalen de startups a grandes empresas.",
          "Somos una empresa excesivamente ágil, AI-native, centradas en las personas y con \"transparencia\" como nuestra prioridad número uno. También creemos que la tecnología debe servir a todas las personas que están accediendo a la era de la tecnología 4.0 hoy en día, y al mismo tiempo la calidad del producto que las personas aportan es más importante que la cantidad de productos — por lo tanto, siempre estamos listos para compartir recursos valiosos para que todo el mundo pueda acceder.",
          "¿Cuáles serán los próximos pasos que debemos tomar en el futuro? Seguiremos mejorando TecnoIndicator y creando herramientas útiles similares para gerentes de negocio y logística. ¡No olviden usar los productos más nuevos y mejores de LoBot para impulsar el rendimiento de su empresa!\nSi quieren crecer y construir junto a la comunidad de LoBot, ¿no es este el momento perfecto para postularse a LoBot ahora mismo?\n\n¡BIENVENIDOS A LOBOT LLC!!!!!",
        ],
      },
      vi: {
        title: "Giới thiệu LoBot LLC: xây dựng công cụ ra quyết định cho tương lai",
        excerpt:
          "Từ một ứng dụng dự báo năng lượng mã nguồn mở đến một công ty AI-native — lý do chúng tôi thành lập LoBot LLC và chặng đường phía trước.",
        body: [
          "Hôm nay, chúng tôi tự hào chính thức giới thiệu LoBot LLC — startup AI-native tạo ra các giải pháp kinh doanh giúp doanh nghiệp đưa ra quyết định chiến lược sẵn sàng cho tương lai.",
          "Câu chuyện bắt đầu vào tháng 9/2026 với TecnoIndicator, ứng dụng web mã nguồn mở dự báo giá dầu, điện và nước toàn cầu chính xác lên đến mười năm. Chúng tôi xây dựng nó vì các nhà quản lý kinh doanh và logistics phải cam kết ngân sách, hợp đồng và tuyến đường trước nhiều năm — trong khi dự báo họ cần lại nằm sau các gói doanh nghiệp đắt đỏ, bị chôn vùi trong báo cáo dài, hoặc quá ngắn hạn.",
          "TecnoIndicator nhanh chóng hình thành một cộng đồng đầy nhiệt huyết và năng động. Lập trình viên và tác nhân AI đã đóng góp hàng trăm commit và hàng chục pull request, cải thiện từ thông tin khu vực, hỗ trợ đa tiền tệ đến các yếu tố giá do AI chọn lọc và khuyến nghị chiến lược. Động lực đó cho thấy: đây không chỉ là một dự án.",
          "chúng tôi chính thức bắt đầu thành lập công ty LoBot LLC vào tháng 10 năm nay, với một sứ mệnh rất đơn giện: trao quyền cho doanh nghiệp ở mọi quy mô bằng giải pháp logistics và năng suất mạnh mẽ, tăng tốc đổi mới bằng AI trên nền tảng mã nguồn mở, giữ mã nguồn mở là cốt lõi và thiết kế kiến trúc mở rộng từ startup đến tập đoàn.",
          "Chúng tôi là một công ty hết sức linh hoạt, AI-native, lấy con người làm trung tâm và đặt hai chữ \"Minh bạch\" là ưu tiên hàng đầu số một của chúng tôi. Chúng tôi cũng tin rằng, công nghệ cần phải phục vụ mọi người đang tiếp cận với thời đại công nghệ 4.0 ngày nay, đồng thời chất lượng sản phẩm mà mọi người mang lại còn quan trọng hơn cả số lượng sản phẩm — vì thế chúng tôi luôn sẵn sàng chia sẻ các tài nguyên quý giá để tất cả mọi người ai cũng có thể tiếp cận.",
          "Thế thì bước tiếp theo của chúng ta sẽ cần phải làm gì trong tương lai? Chúng tôi sẽ liên tục cải tiến TecnoIndicator và xây dựng các công cụ hữu ích tương tự cho nhà quản lý kinh doanh và logistics. Các bạn hãy nhớ đừng quên sử dụng các sản phẩm mới nhất và tốt nhất đến từ LoBot để có thể boost hiệu suất của doanh nghiệp của bạn nhé!\nNếu các bạn muốn cùng nhau phát triển chung với cộng đồng LoBot, phải chăng đây có phải là thời điểm rất phù hợp để apply ngay vô LoBot, phải không nào?\n\nWELCOME TO LOBOT LLC!!!!!",
        ],
      },
    } satisfies BlogTranslations,
  },
];

let ready: Promise<void> | null = null;

/**
 * Rejects if a promise takes too long. The blog must always render, so DB
 * hiccups fall through to the seeded posts instead of hanging the request.
 */
function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`database timeout after ${ms}ms`)), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });
}

/** Ensures the table exists and seed posts are present (idempotent, runs once per process). */
function ensureReady(): Promise<void> {
  if (!ready) {
    ready = (async () => {
      const d = getDb();
      await d.execute(sql`
        CREATE TABLE IF NOT EXISTS blog_posts (
          id serial PRIMARY KEY,
          slug text NOT NULL UNIQUE,
          author text NOT NULL DEFAULT 'LoBot LLC Team',
          cover_emoji text NOT NULL DEFAULT '🚀',
          cover_image text,
          published_at date NOT NULL,
          translations jsonb NOT NULL,
          created_at timestamptz NOT NULL DEFAULT now()
        )`);
      await d.execute(sql`ALTER TABLE blog_posts ADD COLUMN IF NOT EXISTS cover_image text`);
      await d.insert(blogPosts).values(SEED_POSTS).onConflictDoNothing({ target: blogPosts.slug });
      // The code owns the seeded editorial posts: keep existing rows in sync with copy changes.
      for (const post of SEED_POSTS) {
        await d
          .update(blogPosts)
          .set({
            translations: post.translations,
            publishedAt: post.publishedAt,
            coverEmoji: post.coverEmoji,
            coverImage: post.coverImage ?? null,
          })
          .where(eq(blogPosts.slug, post.slug));
      }
    })().catch((err) => {
      ready = null;
      throw err;
    });
  }
  return ready;
}

const select = {
  slug: blogPosts.slug,
  author: blogPosts.author,
  coverEmoji: blogPosts.coverEmoji,
  coverImage: blogPosts.coverImage,
  publishedAt: blogPosts.publishedAt,
  translations: blogPosts.translations,
};

export async function listPosts(): Promise<PublicPost[]> {
  try {
    await withTimeout(ensureReady(), 5000);
    return await withTimeout(
      getDb().select(select).from(blogPosts).orderBy(desc(blogPosts.publishedAt), desc(blogPosts.id)),
      4000,
    );
  } catch (err) {
    console.error("[blog] falling back to seed posts:", err);
    return SEED_POSTS.sort(byPublishedAtDesc);
  }
}

export async function getPost(slug: string): Promise<PublicPost | null> {
  try {
    await withTimeout(ensureReady(), 5000);
    const rows = await withTimeout(
      getDb().select(select).from(blogPosts).where(eq(blogPosts.slug, slug)).limit(1),
      4000,
    );
    return rows[0] ?? null;
  } catch (err) {
    console.error("[blog] falling back to seed posts:", err);
    return SEED_POSTS.find((p) => p.slug === slug) ?? null;
  }
}
