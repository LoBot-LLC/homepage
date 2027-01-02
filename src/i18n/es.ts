import type { Dict } from "./en";

const es: Dict = {
  nav: {
    products: "Productos",
    about: "Acerca",
    policy: "Política",
    blog: "Blog",
    careers: "Empleo",
    flagship: "Insignia",
    productsHint: "Todos los proyectos de la organización LoBot en GitHub",
    moreSoon: "Más productos en camino",
    theme: "Tema",
    light: "Claro",
    dark: "Oscuro",
    system: "Sistema",
    language: "Idioma",
    settings: "Ajustes",
    menu: "Menú",
  },
  settings: {
    title: "Ajustes",
    hint: "Personaliza tu experiencia en LoBot",
    language: "Idioma",
    languageHint: "Elige el idioma del sitio de la empresa",
    theme: "Tema",
    themeHint: "Elige el tema de la empresa",
    interactiveHint: "Mueve el puntero y haz clic en la escena para interactuar",
    close: "Cerrar ajustes",
    themes: {
      light: "Claro",
      dark: "Oscuro",
      system: "Sistema",
      cny: "Año Nuevo Chino",
      christmas: "Día de Navidad",
      halloween: "Halloween",
      reunion: "Día de Reunión de Vietnam",
    },
    themeDescriptions: {
      light: "Superficies luminosas y nítidas",
      dark: "Noche teal del espacio profundo",
      system: "Sigue tu dispositivo",
      cny: "Rojo laca, faroles dorados y fuegos artificiales",
      christmas: "Pino verde, nieve y luces cálidas",
      halloween: "Violeta nocturno, calabazas y murciélagos",
      reunion: "Rojo bandera, estrella dorada y celebración",
    },
  },
  common: {
    copy: "Copiar",
    copied: "¡Copiado!",
    copyEmail: "Copiar correo",
    emailCopied: "Correo copiado al portapapeles",
    tryNow: "Probar ahora",
    viewGithub: "Ver en GitHub",
    learnMore: "Saber más",
    live: "En vivo",
    comingSoon: "Próximamente",
  },
  home: {
    hero: {
      badge: "Nativa en IA · Código abierto · Hecha para quienes deciden",
      title1: "Decisiones preparadas para el futuro para",
      title2: "líderes de negocio y logística",
      subtitle:
        "LoBot LLC crea software impulsado por IA que convierte señales de mercado volátiles en prosticos claros y accionables, para que las empresas planifiquen la próxima década con confianza.",
      primary: "Explorar TecIndicator",
      secondary: "Contáctas",
      stat1: "Prosticos precisos de hasta 10 años",
      stat2: "Factores de mercado analizados por expertos de IA",
      stat3: "Código abierto y gratis para probar",
    },
    problem: {
      eyebrow: "El problema central",
      title: "¿Tus decisiones son cada vez más frágiles en mercados volátiles?",
      subtitle:
        "Los gerentes de negocio y logística deben comprometer presupuestos, contratos y rutas con años de antelación, pero los datos que necesitan están fragmentados, son caros y están desactualizados.",
      items: [
        { title: "Volatilidad extrema de precios", desc: "El petróleo, la electricidad y el agua cambian con la geopolítica, el clima y la regulación, destruyendo presupuestos de combustible, fletes y márgenes de un día para otro." },
        { title: "Datos fragmentados y restringidos", desc: "Los prosticos fiables están detrás de suscripciones empresariales de cinco y seis cifras y equipos de analistas que pocas empresas pueden pagar." },
        { title: "Herramientas de planificación miopes", desc: "Las hojas de cálculo y paneles genéricos miran hacia atrás; rara vez modelan escenarios plurianuales o explican por qué se mueven los precios." },
        { title: "Decisiones lentas y aisladas", desc: "Los hallazgos quedan enterrados en largos informes PDF, así que compras, finanzas y operaciones se alinean tarde y reaccionan en vez de planificar." },
      ],
    },
    solution: {
      eyebrow: "La solución práctica",
      title: "Cómo LoBot aporta valor a las partes interesadas",
      subtitle:
        "Combinamos datos de mercado en vivo, modelos de prostico transparentes y un análisis preciso de datos con IA en herramientas accesibles para todos.",
      items: [
        { title: "Prosticos a largo plazo", desc: "Bandas de escenarios (optimista, promedio, pesimista) hasta 10 años para las materias primas que impulsan los costos operativos." },
        { title: "Insights de IA explicables", desc: "Cada prostico incluye los factores clave que lo explican, su dirección y magnitud: sin cajas negras." },
        { title: "Recomendaciones accionables", desc: "Estrategias generadas por IA que convierten prosticos en acciones concretas: coberturas, contratos, abastecimiento y rutas." },
        { title: "Accesible y abierto", desc: "Gratis, de código abierto, multimoneda y regional: inteligencia de nivel empresarial sin fricción empresarial." },
      ],
    },
    ecosystem: {
      eyebrow: "Ecosistema de software",
      title: "El ecosistema de software de LoBot",
      subtitle: "Un ecosistema de código abierto cada vez mayor para gerentes de negocio y logística.",
      products: [
        { name: "TecIndicator", tag: "Insignia · Inteligencia de precios de energía", desc: "Prosticos en tiempo real de 10 años, predichos y analizados por IA, para los precios globales de petróleo, electricidad y agua, con análisis de escenarios, información regional, factores dinámicos y exportación de datos." },
      ],
    },
    ai: {
      eyebrow: "El pila de IA",
      title: "Herramientas de IA integrada en cada capa del ecosistema",
      subtitle:
        "Nuestras herramientas de IA reúnen evidencia, razonan sobre ella y ofrecen recomendaciones precisas basadas en los datos que recopilan y analizan — mientras los respaldos deterministas mantienen la plataforma estable.",
      features: [
        { title: "Cotizaciones en vivo", desc: "Agentes de IA buscan y obtienen precios actuales de fuentes públicas fiables y extraen valores estructurados." },
        { title: "Análisis dinámico de factores", desc: "Los modelos seleccionan los 8 factores de precio más influyentes, global y regionalmente, y califican su impacto." },
        { title: "Análisis estratégico con IA", desc: "Hasta 3 recomendaciones a medida generadas a partir de los mismos factores que ve el usuario: totalmente trazables." },
        { title: "Bandas de prostico", desc: "Bandas de 10 años asistidas por IA que combinan fundamentos y señales en vivo, actualizadas cada che." },
      ],
      flowTitle: "Cómo funciona",
      poweredBy: "Desarrollado con",
      steps: [
        { title: "Reunir", desc: "Buscar y extraer evidencia de mercado" },
        { title: "Curar", desc: "La IA clasifica los factores clave" },
        { title: "Prosticar", desc: "Bandas de escenarios de 1 a 10 años" },
        { title: "Recomendar", desc: "Estrategias accionables y explicables" },
      ],
    },
    cta: {
      title: "¿Listo para tomar decisiones preparadas para el futuro?",
      subtitle: "Ya sea que dirijas tu empresa o gestiones la cadena de suministro dentro de tu negocio, s encantaría conocer las decisiones que enfrentas.",
      contact: "Contáctanos",
      hint: "Haz clic en el correo para copiarlo al portapapeles",
    },
    showcase: {
      badgeTitle: "Código abierto MIT",
      badgeSub: "Gratis · Sin registro",
      cardTitle: "TecnoIndicator · 10 Años",
      horizon: "Horizonte 10A",
      analysing: "Analizando...",
      insightTag: "8× Factores",
      insightText: "Pronósticos de petróleo, electricidad y agua con bandas a 10 años y factores en vivo.",
      row1Title: "Bandas de escenarios",
      row1Desc: "Rutas optimista, promedio y pesimista de 1 a 10 años",
      row2Title: "Estrategia IA",
      row2Desc: "Hasta 3 recomendaciones accionables listas para usar",
      nodeOil: "Crudo Brent",
      nodeOilSub: "Banda 10A",
      nodePower: "Electricidad",
      nodePowerSub: "kWh global",
      nodeWater: "Agua",
      nodeWaterSub: "m³ global",
      nodeAi: "Núcleo IA",
      nodeAiSub: "8× Factores",
      bannerLead: "Insignia en vivo:",
      bannerText: "Inteligencia de precios de energía a 10 años — código abierto (MIT)",
    },
  },
  product: {
    chart: {
      avg: "Media",
      min: "Mín",
      max: "Máx",
      hint: "Línea más alta = previsión más alta.",
    },
    launchVideo: {
      title: "Lanzamiento oficial de TecnoIndicator",
      description:
        "Mira el lanzamiento oficial de TecnoIndicator: qué hace el producto, cómo funcionan los tres escenarios y cómo leer un pronóstico energético a diez años en segundos.",
      label: "Vídeo del lanzamiento oficial de TecnoIndicator",
    },
    back: "Todos los productos",
    tagline: "Pronósticos en tiempo real a 10 años de los precios globales de petróleo, electricidad y agua.",
    intro:
      "TecnoIndicator es el producto insignia de LoBot: una aplicación web moderna con IA que ofrece pronósticos de precios de energía con visualizaciones interactivas, análisis de escenarios y factores dinámicos, para presupuestar, cubrir riesgos y formular planes sólidos con confianza.",
    problem: {
      title: "Problema central",
      lead: "La energía es una de las partidas más grandes y menos predecibles para cualquier empresa que mueve bienes u opera instalaciones.",
      items: [
        "Los precios de combustible, electricidad y agua oscilan con la geopolítica, el clima y la regulación, pero los presupuestos y contratos se fijan con años de antelación.",
        "Los pronósticos profesionales de proveedores empresariales cuestan miles de dólares por usuario y requieren analistas capacitados.",
        "Las fuentes están fragmentadas, suelen ser de corto plazo (1–2 años) y rara vez explican los factores detrás de las cifras.",
        "Los equipos terminan con hojas de cálculo de supuestos obsoletos, reaccionando a los choques de precios en vez de planificarlos.",
      ],
      tags: ["Volatilidad", "Precio del dato", "Fragmentación", "Equipos reactivos"],
      mapLabel: "Problema de fondo",
      mapHint: "Pasa el cursor por un nodo para encender su rama. Haz clic para fijar el mapa en él.",
      mapReset: "Restablecer vista",
      mapDrag: "Arrastra para orbitar",
    },
    features: {
      title: "Funciones clave",
      items: [
        { title: "Herramienta de predicción interactiva", desc: "Control deslizante de 1 a 10 años con tarjetas de crudo Brent, agua global y electricidad global." },
        { title: "Tres escenarios", desc: "Bandas promedio, optimista (mín.) y pesimista (máx.) en una tabla limpia y un gráfico interactivo." },
        { title: "Selector de unidad monetaria", desc: "Consulta los precios previstos en la moneda de tu país en cualquier momento." },
        { title: "Factores clave", desc: "8 factores dinámicos con dirección e intensidad de impacto, resaltados según el horizonte." },
        { title: "Inteligencia regional", desc: "Un clic para ver datos de cada continente: América, Europa, Asia y más." },
        { title: "Recomendaciones de expertos en IA", desc: "Hasta 3 estrategias generadas por IA que se actualizan con los factores." },
        { title: "Exporta donde quieras", desc: "Descarga gráficos en PNG y pronósticos o informes regionales en CSV o Markdown." },
        { title: "Transparente y accesible", desc: "Supuestos visibles, modo oscuro, atajos de teclado, etiquetas ARIA y respaldos elegantes." },
      ],
    },
    better: {
      title: "Por qué TecnoIndicator supera al 95% de las aplicaciones del mercado",
      lead:
        "Investigamos el mercado 2026 de software de inteligencia y pronóstico energético, desde suites empresariales como Wood Mackenzie, S&P Global Commodity Insights, Enverus y PLEXOS hasta paneles genéricos y plantillas de hojas de cálculo. Aquí es donde TecnoIndicator destaca:",
      headers: { capability: "Capacidad", us: "TecnoIndicator", them: "Herramientas estándar del mercado" },
      rows: [
        { label: "Costo inicial", us: "Gratis, código abierto (MIT)", them: "Contratos empresariales, licencias por usuario" },
        { label: "Horizonte", us: "1–10 años con bandas de escenarios", them: "Mayormente corto plazo (días a 2 años)" },
        { label: "Cobertura", us: "Petróleo + electricidad + agua en una vista", them: "Normalmente un solo mercado" },
        { label: "Explicabilidad", us: "8 factores analizados por IA para cada pronóstico", them: "Modelos cerrados o informes PDF complejos" },
        { label: "Resultado accionable", us: "Recomendaciones estratégicas con IA", them: "Datos crudos que requieren analistas" },
        { label: "Tiempo hasta el valor", us: "Segundos en el navegador, sin iniciar sesión", them: "Onboarding, formación, integraciones" },
        { label: "Regiones y monedas", us: "Todos los continentes, moneda local", them: "A menudo limitado a una región o con informes solo en USD" },
        { label: "Fiabilidad", us: "Respaldos deterministas, nunca vacío", them: "Falla cuando cae una fuente de datos" },
      ],
    },
    audience: {
      title: "¿Para quién es?",
      items: [
        { title: "Gerentes de logística", desc: "Planifica presupuestos de combustible, recargos de flete y rutas con años de antelación." },
        { title: "Compras y cadena de suministro", desc: "Programa contratos energéticos y negociaciones según las bandas de pronóstico." },
        { title: "CFO y equipos financieros", desc: "Somete presupuestos y planes de capital a escenarios optimistas y pesimistas." },
        { title: "Operaciones e instalaciones", desc: "Pronostica costos de electricidad, agua y combustible para plantas, almacenes y centros de datos." },
        { title: "Consultores y analistas", desc: "Pronósticos fáciles de explicar, listos para exportar informes de clientes en solo minutos." },
        { title: "Empresas de todos los tipos y tamaños", desc: "Accede a inteligencia energética de nivel empresarial sin precios empresariales." },
      ],
    },
    cta: {
      title: "Descubre la próxima década de precios de energía",
      subtitle: "Abre la app directamente, sin registrarte, o explora el código fuente en GitHub.",
    },
  },
  about: {
    eyebrow: "Sobre LoBot LLC",
    title: "Impulsando mejores decisiones empresariales con IA y código abierto",
    subtitle:
      "LoBot LLC es una startup ágil y nativa en IA que crea soluciones logísticas y empresariales para que organizaciones de todos los tamaños preparen sus operaciones para el futuro.",
    anthem: {
      title: "Himno oficial de LoBot",
      desc: "El himno oficial de la empresa LoBot, captura nuestro espíritu de innovación, apertura y pensamiento hacia el futuro.",
    },
    error: "No se pudo cargar el audio",
    playError: "No se pudo reproducir el audio",
    mission: {
      title: "Nuestras misiones principales",
      items: [
        { title: "Empoderar a las empresas", desc: "Soluciones robustas de logística y productividad para que pequeñas, medianas y grandes empresas decidan mejor." },
        { title: "Innovación con IA", desc: "Aceleramos nuestros productos con IA de vanguardia sobre bases open source probadas." },
        { title: "Código abierto como núcleo", desc: "Impulsamos innovación, transparencia y colaboración, y contribuimos a los ecosistemas que usamos." },
        { title: "Escala empresarial", desc: "Arquitecturas diseñadas para crecer con fiabilidad y mantenibilidad, de startups a grandes empresas." },
      ],
    },
    deliver: {
      title: "El valors de LoBot",
      items: [
        "Herramientas de optimización logística para seguimiento y decisiones en tiempo real",
        "Soluciones de productividad que se integran con los flujos existentes",
        "Funciones con IA que automatizan tareas rutinarias y ofrecen insights inteligentes",
        "Un enfoque open source con desarrollo transparente",
        "Arquitecturas escalables que crecen con tu organización",
      ],
    },
    stack: { title: "Stack tecnológico", subtitle: "Tecnologías web modernas y frameworks open source probados." },
    milestones: {
      title: "El viaje meticuloso del LoBot",
      items: [
        { date: "Sep 2026", title: "Nace TecnoIndicator", desc: "Nuestra app insignia de pronóstico de precios de energía se publica como código abierto." },
        { date: "Oct 2026", title: "Se funda LoBot LLC", desc: "LoBot LLC se funda oficialmente." },
        { date: "Nov 2026", title: "LoBot acumuló más de 500 commits y más de 100 pull requests (PR)", desc: "Un buen primer paso para todos los ingenieros de LoBot que desarrollan los productos de la empresa." },
        { date: "Dic 2026", title: "LoBot TecnoIndicator v1.0 se lanza y queda completamente restablecido", desc: "La versión 1.0 ya está disponible y el servicio vuelve a estar operativo tras un accidente en la infraestructura de Vercel." },
        { date: "Dic 2026 – Presente", title: "Mejora continua", desc: "LoBot mejora continuamente TecnoIndicator y crea herramientas útiles similares para gerentes de negocio y logística." },
      ],
    },
    community: {
      title: "La comunidad open‑source de LoBot",
      subtitle: "Estadísticas en vivo de la organización LoBot-LLC en GitHub.",
      developers: "Desarrolladores (est.)",
      developersNote: "desarrolladores + agentes de IA",
      humans: "Contribuidores humanos",
      agents: "Agentes de IA y Bots",
      contributions: "Contribuciones",
      contributionsNote: "commits en los repositorios",
      pulls: "Pull requests",
      forks: "Forks",
      source: "Fuente: API de GitHub — actualizada cada hora.",
      mostActiveDeveloper: "Desarrollador Más Activo",
      mostActiveProject: "Proyecto más activo",
    },
    culture: {
      title: "Cultura de trabajo",
      items: [
        { title: "Ágil", desc: "Publicamos poco a poco, a menudo, y aprendemos de clientes reales continuamente." },
        { title: "Nativa en IA", desc: "Los agentes de IA trabajan como co-desarrolladores útiles, escribiendo y probando código con nosotros." },
        { title: "Centrada en las personas", desc: "La tecnología sirve a los responsables que enfrentan decisiones difíciles." },
        { title: "Transparencia", desc: "Código abierto, hojas de ruta abiertas y comunicación honesta por defecto." },
        { title: "Cercanos y amigables con el usuario", desc: "La comunidad LoBot siempre está cerca de los usuarios: cada comentario da forma a cada nueva versión de los productos LoBot." },
        { title: "Una gran comunidad internacional", desc: "Un equipo y una comunidad distribuidos en muchos idiomas y países distintos." },
        { title: "Innovación primero", desc: "Cuestionamos lo establecido y experimentamos con audacia para encontrar mejores soluciones." },
      ],
    },
  },
  blog: {
    eyebrow: "Blog",
    title: "Noticias, historias y novedades",
    subtitle: "Sigue el camino de LoBot LLC y las herramientas que creamos.",
    readMore: "Leer artículo",
    back: "Volver al blog",
    by: "Por",
    minRead: "min de lectura",
    empty: "Aún no hay publicaciones; vuelve pronto.",
    notFound: "Publicación no encontrada",
    tryTecnoIndicator: "Probar TecnoIndicator",
    applyNow: "¡Postúlate ahora!",
    references: "Referencias",
  },
  careers: {
    eyebrow: "Empleo en LoBot",
    title: "Crea las herramientas que ayudan al mundo a planificar su futuro",
    message:
      "Somos un equipo pequeño, ambicioso y nativo en IA con la misión de hacer accesible a todos la inteligencia de decisiones de nivel empresarial. Si te apasiona crear productos significativos, asumir resultados y colaborar tanto con personas como con IA, ¡este es el lugar perfecto para ti!",
    believe: {
      title: "En qué creemos",
      items: [
        { title: "La confianza es la prioridad principal", desc: "Con usuarios, comunidad y entre nosotros: la confianza se gana a diario y nunca se negocia." },
        { title: "Calidad sobre volumen", desc: "Siempre medimos el impacto en cómo operamos y entregamos." },
        { title: "La tecnología debe beneficiar a todos", desc: "Creamos herramientas accesibles que nivelan el terreno de juego." },
        { title: "Responsabilidad", desc: "Asumimos nuestras decisiones, errores y logros." },
        { title: "NO MÁS comportamiento monopolístico", desc: "Competimos con justicia, somos abiertos y nunca atrapamos a los usuarios." },
        { title: "Colaboración humano-IA", desc: "Los mejores resultados surgen cuando personas e IA trabajan juntas." },
      ],
    },
    operate: {
      title: "Cómo operamos",
      items: [
        { title: "Flexibilidad", desc: "Remoto, asíncrono y adaptado a tus mejores horas de trabajo." },
        { title: "Transparencia", desc: "Información abierta, decisiones abiertas y prioridades claras." },
        { title: "Agilidad", desc: "Ciclos cortos de la idea a producción, potenciados por IA." },
        { title: "Optimismo", desc: "Abordamos problemas complejos convencidos de que tienen solución." },
        { title: "Propiedad positiva", desc: "Todos pueden tomar la iniciativa y perseguir sus objetivos hasta el final." },
      ],
    },
    roles: {
      title: "Puestos para postularse",
      subtitle: "Todas las vacantes están abiertas a candidatos internacionales.",
      apply: "Postular",
      chooseOne: "Elige una especialidad:",
      chooseLevel: "Elige un nivel:",
      items: [
        { dept: "Tecnología", title: "Ingeniero/a de Software", desc: "Crea y escala productos con Next.js / TypeScript / Bun junto a agentes de IA.", tracks: ["Full-stack", "Backend", "Front-end"], levels: ["Junior", "Senior"] },
        { dept: "Tecnología", title: "Ingeniero/a DevOps", desc: "Administre nuestra infraestructura crítica para mantenerla activa - con herramientas como Vercel y Supabase.", tracks: [], levels: ["Junior", "Senior"] },
        { dept: "Operaciones", title: "Especialista de RR. HH.", desc: "Da forma a la contratación, el onboarding y una cultura humana y nativa en IA.", tracks: [], levels: ["Junior", "Senior"] },
        { dept: "Operaciones", title: "Coordinador/a de Relaciones Externas", desc: "Organice y coordine eventos conjuntos para el LoBot o con partes externas, y negocie términos con ellos.", tracks: [], levels: ["Junior", "Senior"] },
        { dept: "Investigación de Mercado", title: "Analista de Investigación de Mercado", desc: "Estudia los mercados de energía, logística y empresas para guiar la hoja de roadmap.", tracks: [], levels: ["Junior", "Senior"] },
        { dept: "MarCom", title: "Content Manager", desc: "Promociona la imagen de LoBot en blogs, redes sociales, documentación y otros canales.", tracks: [], levels: ["Junior", "Senior"] },
        { dept: "MarCom", title: "Diseñador/a Gráfico/a", desc: "Crea la identidad colorida de LoBot en nuestros productos, sitio web, redes sociales y otros canales de comunicación.", tracks: [], levels: ["Junior", "Senior"] },
      ],
      type: "Remoto / Híbrido",
    },
    hiring: {
      title: "Cómo contratamos",
      steps: [
        { title: "Envíanos tu CV", desc: "Envía un correo cordial a la dirección de la empresa con tu CV adjunto. Tu CV debe incluir pruebas demostrables de trabajo: proyectos, repositorios, portafolios, publicaciones o productos lanzados, y también por que te unes LoBot LLC." },
        { title: "Reúnete con la Junta Ejecutiva", desc: "Cuando recibas la notificación de que has sido aceptado/a, te reunirás directamente con nuestra Junta Ejecutiva (EBs), en línea o en persona. Escríbenos indicando qué modalidad usarás para la entrevista para que los EBs se preparen." },
      ],
    },
    cta: {
      title: "¡Postula ahora!",
      subtitle: "Envía tu CV (con pruebas de trabajo) a la dirección de abajo. Indica claramente el puesto al que te postulas en el asunto del correo.",
      button: "Enviar tu CV",
    },
  },
  policy: {
    eyebrow: "Política de la empresa",
    title: "Una política clara para todos empleados en LoBot",
    subtitle:
      "Estas normas mantienen un lugar de trabajo respetuoso, seguro y divertido, y hacen que la contratación sea transparente para cada candidato.",
    employees: {
      title: "Para todos los empleados internos",
      subtitle: "Aquí tienes las siguientes regulaciones que debes seguir:",
      items: [
        { title: "Sé respetuoso/a", desc: "Trata a todos con respeto, sin importar su origen, identidad o rol." },
        { title: "Completa las tareas a tiempo", desc: "Termina tus tareas asignadas a tiempo y asiste a los eventos de la empresa, en línea y presenciales." },
        { title: "Sin tabaco, vapeo ni drogas", desc: "NO fumes, vapees ni uses drogas en el trabajo ni en eventos de la empresa." },
        { title: "Sin armas ni violencia", desc: "NO traigas armas ni explosivos al trabajo y nunca uses violencia física contra nadie." },
        { title: "Sin hackeos", desc: "NO hackees los servicios de la empresa ni las credenciales personales de nadie." },
        { title: "Sin filtrar credenciales", desc: "NO filtres credenciales confidenciales, secretos ni accesos internos a nadie fuera de la empresa." },
        { title: "Mantén la diversión", desc: "Mantén un espíritu positivo y ayuda a que LoBot sea un gran lugar para trabajar." },
      ],
    },
    applicants: {
      title:
        "Para nuevos aspirantes",
      subtitle:
        "Elige el puesto que quieres. Cada requisito está separado y mapeado, así nada se pierde en un párrafo.",
      pickLabel:
        "Puestos abiertos ahora",
      pickHint:
        "Selecciona un puesto para ver qué necesita.",
      mapTitle:
        "Mapa de requisitos",
      mapHint:
        "Las cuatro ramas son las cuatro cosas que revisamos: tu CV, las reglas de todos, la prueba que exige este puesto y lo que viene después.",
      centerLabel:
        "Estás aplicando a",
      timelineTitle:
        "Cronograma de la candidatura",
      cvLabel:
        "Esenciales del CV",
      coreLabel:
        "Para todos",
      roleLabel:
        "Este puesto",
      processLabel:
        "Qué pasa después",
      applyCta:
        "Aplicar a este puesto",
      cv: [
        "Un CV en PDF con tu nombre completo y un correo que leas de verdad.",
        "El nombre del puesto en el asunto del correo.",
        "Enlaces que funcionen: repositorios, despliegues, portafolio, publicaciones.",
        "Una nota breve sobre por qué LoBot, con tus palabras.",
      ],
      core: [
        "Sé respetuoso en cada correo y en cada entrevista.",
        "Aplica a un solo puesto por correo.",
        "Envía solo lo que puedas demostrar: abrimos los enlaces.",
      ],
      steps: [
        { label: "Ronda 01", title: "Envía tu CV", desc: "Escríbenos al correo de la empresa con el puesto en el asunto." },
        { label: "Revisión", title: "Primera ronda", desc: "Abrimos cada enlace y comprobamos la prueba de trabajo que pide el puesto." },
        { label: "Ronda 02", title: "Junta Ejecutiva", desc: "Elige entrevista en línea o presencial; la presencial es en un café o restaurante que elegimos nosotros." },
        { label: "Resultado", title: "Respuesta final", desc: "Te escribimos el resultado de ambas rondas. La primera suele responder en una semana." },
      ],
      roles: [
        {
          dept: "Technology",
          title: "Software Engineer",
          icon: "code",
          items: [
            "Una URL de repositorio con al menos un proyecto real.",
            "Publica más de la mitad de tus proyectos de escritorio, web o móvil como productos finales usables.",
            "Productos finales: .exe para Windows y .flatpak para Linux, una URL web publicada, o un .apk para Android.",
            "Los proyectos fuera de esas tres categorías necesitan documentación excelente y rastreable de instalación, despliegue y uso.",
            "Los repositorios de API, MCP y otros protocolos están exentos de la regla de producto final.",
          ],
        },
        {
          dept: "Technology",
          title: "DevOps Engineer",
          icon: "pipeline",
          items: [
            "La misma regla de repositorio que ingeniería: al menos un proyecto desplegable.",
            "Muestra un pipeline, despliegue o incidente que tú mantuviste en pie.",
            "Nombra los proveedores que has operado: Vercel, Supabase, Cloudflare o cualquier VPS.",
            "Escribe cómo reproducirlo, porque lo intentaremos.",
          ],
        },
        {
          dept: "Operations",
          title: "HR Specialist",
          icon: "users",
          items: [
            "Dos organizaciones con las que hayas trabajado, con imágenes.",
            "Tu papel en cada una: contratación, incorporación o cultura.",
            "Un resultado medible, por ejemplo tiempo de contratación o retención del primer año.",
          ],
        },
        {
          dept: "Operations",
          title: "External Relations Coordinator",
          icon: "link",
          items: [
            "Dos organizaciones con las que hayas trabajado, con imágenes.",
            "Un evento o alianza que organizaste de principio a fin.",
            "Una negociación que dirigiste y cómo terminó.",
          ],
        },
        {
          dept: "Market Research",
          title: "Market Research Analyst",
          icon: "search",
          items: [
            "Dos regiones o plataformas que hayas investigado.",
            "Lo que aprendiste en cada una, un párrafo por estudio.",
            "Un repositorio con los datos: CSV o Markdown, más cualquier otro formato que hayas usado.",
          ],
        },
        {
          dept: "MarCom",
          title: "Content Manager",
          icon: "pen",
          items: [
            "Dos proyectos de contenido que hayas creado, con URLs.",
            "En qué canal se publicaron y qué lograron.",
            "Una muestra escrita por ti, no editada.",
          ],
        },
        {
          dept: "MarCom",
          title: "Graphic Designer",
          icon: "layers",
          items: [
            "Un proyecto de diseño, en cualquier formato.",
            "El brief que respondiste y la restricción que lo moldeó.",
            "Archivos o un enlace que podamos abrir sin cuenta.",
          ],
        },
      ],
    },
  },
  footer: {
    description:
      "LoBot LLC es una startup nativa en IA de Vietnam que crea soluciones empresariales innovadoras que permiten a las grandes empresas tomar decisiones estratégicas preparadas para el futuro.",
    resources: "Recursos",
    blogs: "Blogs",
    company: "Empresa",
    about: "Acerca",
    policy: "Política",
    careers: "Empleo",
    rights: "LoBot, LLC - Todos los derechos reservados",
    updated: "Última actualización:",
  },
  world: {
    label: "Motor 3D",
    auto: "Auto",
    full: "Completo",
    static: "Estático",
    webgl: "WebGL",
    lite: "WebGL ligero",
    dom: "Solo CSS",
  },
};

export default es;
