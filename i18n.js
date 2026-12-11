(function () {
  const STORAGE_KEY = "innova-boutique-language";
  const supported = ["es", "en", "fr"];
  let locale = window.INNOVA_LANGUAGE?.locale || (supported.includes(localStorage.getItem(STORAGE_KEY))
    ? localStorage.getItem(STORAGE_KEY)
    : "es");

  const en = {
    "Inicia sesión en Mi cuenta para descargar tu PDF.": "Sign in to My account to download your PDF.",
    "Completa el registro de Mi cuenta.": "Complete your My account registration.",
    "Innova Boutique, inicio": "Innova Boutique home",
    "Campaña Akoni Eyewear": "Akoni Eyewear campaign",
    "Campaña Silhouette Iconic Shades 4093": "Silhouette Iconic Shades 4093 campaign",
    "Campaña editorial Balmain Eyewear": "Balmain Eyewear campaign",
    "Campaña editorial Alfred Kerbs": "Alfred Kerbs campaign",
    "Campaña original MARÉA de JISCO": "JISCO MARÉA campaign",
    "Campaña de producto Silhouette sobre fondo blanco": "Silhouette frames on a white background",
    "Montura Silhouette Urban LITE": "Silhouette Urban LITE frame",

    "Idioma": "Language",
    "Abrir Akoni": "Open Akoni",
    "Abrir JISCO": "Open JISCO",
    "Abrir el catálogo de Silhouette": "Open the Silhouette catalogue",
    "Abrir el inicio de Balmain": "Open the Balmain homepage",
    "Abrir el catálogo de Alfred Kerbs": "Open the Alfred Kerbs catalogue",
    "Actualización en curso": "Update in progress",
    "Estamos preparando una nueva experiencia.": "A new experience is on its way.",
    "Actualizamos nuestra boutique para presentar las colecciones de Akoni, Silhouette, Balmain Eyewear, JISCO y Alfred Kerbs con una experiencia más completa.": "We are updating our boutique to bring you a richer experience of the Akoni, Silhouette, Balmain Eyewear, JISCO and Alfred Kerbs collections.",
    "Volvemos muy pronto.": "We’ll be back soon.",
    "Distribución profesional por Innova Eyewear": "Professional distribution by Innova Eyewear",
    "Miami · Barcelona · París · Austria": "Miami · Barcelona · Paris · Austria",
    "02 · Austria": "02 · Austria",
    "02 · AUSTRIA": "02 · AUSTRIA",
    "05 · Barcelona": "05 · Barcelona",
    "05 · BARCELONA": "05 · BARCELONA",
    "La marca": "The brand",
    "Blog": "Journal",
    "París": "Paris",
    "Óptica · Sol · © Akoni Eyewear": "Optical · Sunglasses · © Akoni Eyewear",
    "Cinco firmas.": "Five houses.",
    "Mínimo de 50 piezas en total, combinando cualquiera de las cinco marcas.": "Minimum order: 50 pieces in total, in any combination of the five brands.",
    "Explora cada catálogo y reúne tus referencias en una sola selección para consultar con Innova. El mínimo es de 50 piezas en total, de una marca o combinando las cinco.": "Explore each catalogue and bring your chosen frames together in one selection for Innova to review. The minimum is 50 pieces in total, from one brand or a mix of brands.",
    "Alcanza 50 piezas en total, de una sola marca o combinando varias.": "Reach 50 pieces in total, from a single brand or a mix of brands.",
    "Innova Boutique trabaja exclusivamente con ópticas y empresas del sector. Combina modelos, colores y marcas hasta alcanzar un mínimo global de 50 piezas por pedido.": "Innova Boutique supplies optical professionals only. Combine models, colours and brands to reach a total minimum of 50 pieces per order.",
    "Completa 50 piezas en total.": "Reach a total of 50 pieces.",
    "Se suma al mínimo global del pedido.": "Counts towards the total order minimum.",
    "marca incluida": "brand included",
    "marcas incluidas": "brands included",
    "Código no reconocido. Se mantiene el mínimo global de 50 piezas.": "Code not recognised. The 50-piece total order minimum still applies.",
    "SELECCIÓN PROFESIONAL": "PROFESSIONAL SELECTION",
    "Tu pedido multimarcas comienza en cada catálogo.": "Start your selection in any brand catalogue.",
    "Entra en Alfred Kerbs, Balmain, Silhouette, JISCO o Akoni y añade las referencias que quieras revisar con Innova.": "Explore Alfred Kerbs, Balmain, Silhouette, JISCO or Akoni and add the frames you would like to discuss with Innova.",
    "Explorar marcas →": "Explore brands →",
    "Código de pedido especial": "Special order code",
    "Código especial y condiciones": "Special code and terms",
    "Introduce tu código": "Enter your code",
    "Aplicar": "Apply",
    "Quitar cupón": "Remove code",
    "Con un código autorizado puedes preparar un pedido de cualquier cantidad. Sujeto a confirmación comercial.": "An authorised code lets you prepare a selection of any quantity, subject to commercial approval.",
    "Código aplicado: puedes descargar el PDF con cualquier cantidad. Pedido sujeto a confirmación de Innova.": "Code applied. You can download the PDF with any quantity, subject to confirmation by Innova.",
    "Pulsa Aplicar para activar el código.": "Select Apply to activate your code.",
    "Código no reconocido. Se mantienen los mínimos habituales.": "Minimum order: 50 pieces in total, across all brands.",
    "Código aplicado. Pedido de cualquier cantidad listo para preparar y consultar con Innova.": "Code applied. Your selection is ready to send to Innova for review, with no minimum quantity.",
    "Pedido especial: sin mínimo de piezas. Disponibilidad y condiciones sujetas a confirmación comercial.": "Special order: no minimum quantity. Availability and terms are subject to commercial confirmation.",
    "Pedido especial · sujeto a confirmación": "Special order · subject to confirmation",
    "50 piezas mínimas en Alfred Kerbs, Balmain y Silhouette. JISCO y Akoni sin mínimo configurado.": "Minimum order: 50 pieces in total, across all brands.",
    "Añade productos a la selección.": "Add products to your selection.",
    "Contactar a Innova para enviar el PDF →": "Contact Innova to send your PDF →",
    "Preparando imágenes y datos del pedido…": "Preparing product images and order details…",
    "nombre y apellido": "full name",
    "empresa": "company",
    "nombre de la óptica": "optical practice name",
    "correo profesional": "professional email",
    "teléfono": "phone number",
    "ciudad": "city",
    "país": "country",
    "AKONI": "AKONI",
    "01 · Suiza / Japón": "01 · Switzerland / Japan",
    "01 · SUIZA / JAPÓN": "01 · SWITZERLAND / JAPAN",
    "02 · Austria": "02 · Austria",
    "02 · AUSTRIA": "02 · AUSTRIA",
    "03 · París": "03 · Paris",
    "03 · PARÍS": "03 · PARIS",
    "04 · Mediterráneo": "04 · Mediterranean",
    "04 · MEDITERRÁNEO": "04 · MEDITERRANEAN",
    "Suiza · Japón": "Switzerland · Japan",
    "Novedades": "New arrivals",
    "Explorar Akoni": "Explore Akoni",
    "Precisión suiza y artesanía japonesa en monturas de diseño y detalles excepcionales.": "Swiss precision and Japanese artistry in designer frames with exceptional details.",
    "Cinco firmas. Una visión extraordinaria.": "Five houses. One extraordinary vision.",
    "Cinco formas de entender la mirada.": "Five ways to see the world.",
    "Una relación comercial. Cinco universos de marca.": "One commercial relationship. Five brand universes.",
    "JISCO y Akoni no tienen mínimo configurado.": "Minimum order: 50 pieces in total, across all brands.",
    "50 piezas mínimas en Alfred Kerbs, Balmain y Silhouette. JISCO y Akoni sin mínimo configurado.": "Minimum order: 50 pieces in total, across all brands.",
    "Nuevo": "New",
    "Nueva colección · nueve modelos ópticos": "New collection · nine optical models",
    "Óptica · Nuevo": "Optical · New",
    "Innova Boutique · Luxury Eyewear Portfolio": "Innova Boutique · Luxury Eyewear Portfolio",
    "INNOVA EYEWEAR · DISTRIBUCIÓN PROFESIONAL DE MARCAS DE LUJO": "INNOVA EYEWEAR · PROFESSIONAL DISTRIBUTION OF LUXURY BRANDS",
    "Boutique": "Boutique",
    "Marcas y colecciones": "Brands and collections",
    "Óptica": "Optical",
    "Sol": "Sun",
    "Gafas graduadas": "Eyeglasses",
    "Gafas de sol": "Sunglasses",
    "PEDIDO GLOBAL": "MULTI-BRAND SELECTION",
    "50 piezas mínimas por cada marca incluida.": "Minimum order: 50 pieces in total, across all brands.",
    "Abrir selección →": "Open selection →",
    "Cómo comprar": "How to prepare your selection",
    "Mi selección": "My selection",
    "Menú": "Menu",
    "Cerrar": "Close",
    "INNOVA BOUTIQUE · LUXURY EYEWEAR": "INNOVA BOUTIQUE · LUXURY EYEWEAR",
    "Tres firmas.": "Three brands.",
    "Cuatro firmas.": "Four brands.",
    "Una visión": "One extraordinary",
    "extraordinaria.": "vision.",
    "Una puerta de entrada profesional a colecciones de diseño, ingeniería y carácter para ópticas, cadenas y departamentos especializados.": "Privileged access to collections defined by design, engineering and character, created for optical practices, groups and specialist departments.",
    "Explorar las marcas": "Explore the brands",
    "Preparar selección": "Prepare selection",
    "COLECCIONES INNOVA BOUTIQUE": "INNOVA BOUTIQUE COLLECTIONS",
    "Elige una firma.": "Choose a brand.",
    "Acerca la mirada.": "Take a closer look.",
    "Pasa el cursor para ver cada firma en primer plano y haz clic sobre la imagen para abrir su catálogo.": "Hover to bring each brand into focus, then click the image to open its catalogue.",
    "Óptica · Sol": "Optical · Sun",
    "Cuatro colecciones": "Four collections",
    "Óptica · Sol · Atelier": "Optical · Sun · Atelier",
    "SELECCIÓN DE PRODUCTO": "PRODUCT SELECTION",
    "Tres formas de entender la mirada.": "Three approaches to eyewear.",
    "Cuatro formas de entender la mirada.": "Four approaches to eyewear.",
    "Mediterráneo": "Mediterranean",
    "Óptica · Sol · © JISCO Eyewear": "Optical · Sun · © JISCO Eyewear",
    "Imagen original © JISCO Eyewear": "Original image © JISCO Eyewear",
    "Vídeo original © JISCO Eyewear": "Original video © JISCO Eyewear",
    "Diseño mediterráneo, color y materia. Distribución profesional para Centroamérica y Latinoamérica.": "Mediterranean design, colour and material. Professional distribution for Central America and Latin America.",
    "Explorar JISCO": "Explore JISCO",
    "Acerca cada montura para revisar su silueta y entra con un clic en el catálogo completo de la firma.": "Examine each frame in detail, then open the brand’s complete catalogue with one click.",
    "Acetatos expresivos, color y proporción para una selección óptica contemporánea.": "Expressive acetate, colour and proportion for a contemporary optical assortment.",
    "Explorar Alfred Kerbs": "Explore Alfred Kerbs",
    "Óptica · Acetato": "Optical · Acetate",
    "Arquitectura de alta costura, metales de precisión y monturas con presencia inmediata.": "Couture architecture, precision metalwork and frames with immediate presence.",
    "Explorar Balmain": "Explore Balmain",
    "Ligereza, titanio de alta tecnología y precisión visual en todos los ángulos.": "Lightness, high-tech titanium and visual precision from every angle.",
    "Explorar Silhouette": "Explore Silhouette",
    "Titanio de alta tecnología": "High-tech titanium",
    "Titanio · SPX®+": "Titanium · SPX®+",
    "PORTFOLIO INNOVA BOUTIQUE": "INNOVA BOUTIQUE PORTFOLIO",
    "El lujo no responde a una sola definición.": "Luxury has more than one definition.",
    "Cada firma ocupa un territorio propio. Juntas construyen una propuesta completa para clientes que reconocen el diseño, el oficio y la innovación.": "Each brand occupies its own territory. Together they create a complete proposition for clients who recognize design, craftsmanship and innovation.",
    "BARCELONA · EXPRESIÓN CONTEMPORÁNEA": "BARCELONA · CONTEMPORARY EXPRESSION",
    "Acetatos con identidad, proporciones expresivas y una mirada mediterránea que convierte la montura en gesto personal.": "Distinctive acetate, expressive proportions and a Mediterranean outlook that turns every frame into a personal statement.",
    "Entrar al catálogo": "Open catalogue",
    "PARIS · COUTURE EYEWEAR": "PARIS · COUTURE EYEWEAR",
    "Arquitectura, presencia y códigos de alta costura para una selección óptica de impacto y reconocimiento inmediato.": "Architecture, presence and couture codes for a high-impact optical assortment with instant recognition.",
    "AUSTRIA · LIGHTNESS & INNOVATION": "AUSTRIA · LIGHTNESS & INNOVATION",
    "Ingeniería ultraligera, titanio de alta tecnología y precisión sin tornillos para una experiencia óptica excepcional.": "Ultralight engineering, high-tech titanium and screwless precision for an exceptional optical experience.",
    "La expresión más ligera del portfolio.": "The lightest expression in the portfolio.",
    "Una firma para ópticas que buscan precisión, confort y una estética depurada. Silhouette aporta ingeniería austríaca y monturas ultraligeras a una selección profesional contemporánea.": "A brand for optical businesses seeking precision, comfort and a refined aesthetic. Silhouette brings Austrian engineering and ultralight frames to a contemporary professional assortment.",
    "Explorar la colección Silhouette": "Explore the Silhouette collection",
    "Descubrir el modelo": "Discover the model",
    "UNA SOLA SELECCIÓN PROFESIONAL": "ONE PROFESSIONAL SELECTION",
    "Combina marcas.": "Combine brands.",
    "Conserva la precisión.": "Keep the precision.",
    "Explora cada catálogo de forma independiente y reúne las referencias elegidas en un único pedido profesional. Cada marca incluida debe alcanzar un mínimo de 50 piezas.": "Minimum order: 50 pieces in total, across all brands.",
    "Explora cada catálogo de forma independiente y reúne las referencias elegidas en un único pedido profesional. Alfred Kerbs, Balmain y Silhouette requieren 50 piezas por marca; JISCO no tiene mínimo configurado.": "Minimum order: 50 pieces in total, across all brands.",
    "Explora": "Explore",
    "Accede al universo completo de cada firma.": "Access the complete universe of each brand.",
    "Selecciona": "Select",
    "Añade modelos, colores y cantidades desde cada catálogo.": "Add models, colourways and quantities from each catalogue.",
    "Completa el mínimo": "Meet the minimum",
    "Alcanza 50 piezas dentro de cada marca que quieras incluir.": "Minimum order: 50 pieces in total, across all brands.",
    "Alcanza 50 piezas en Alfred Kerbs, Balmain o Silhouette. JISCO no tiene mínimo configurado.": "Minimum order: 50 pieces in total, across all brands.",
    "Envía": "Submit",
    "Descarga el PDF para revisión comercial de Innova.": "Download the PDF for Innova’s commercial validation.",
    "Abrir mi selección": "Open my selection",
    "DISTRIBUCIÓN PROFESIONAL": "PROFESSIONAL DISTRIBUTION",
    "Una relación comercial. Tres universos de marca.": "One commercial relationship. Three brand universes.",
    "Una relación comercial. Cuatro universos de marca.": "One commercial relationship. Four brand universes.",
    "Innova Eyewear acompaña la selección, disponibilidad, condiciones comerciales y coordinación del pedido para ópticas, cadenas retail y departamentos ópticos.": "Innova Eyewear supports product selection, availability, commercial terms and order coordination for optical practices, groups and optical departments.",
    "Correo": "Email",
    "Marcas": "Brands",
    "Equipo comercial": "Commercial team",
    "COMPRA PROFESIONAL": "PROFESSIONAL SELECTION",
    "Exclusivo para ópticas": "Exclusively for optical businesses",
    "Innova Boutique trabaja exclusivamente con ópticas y empresas del sector. Selecciona modelos y cantidades hasta completar un mínimo mayorista de 50 piezas en cada marca incluida.": "Minimum order: 50 pieces in total, across all brands.",
    "Innova Boutique trabaja exclusivamente con ópticas y empresas del sector. Selecciona modelos y cantidades; Alfred Kerbs, Balmain y Silhouette requieren 50 piezas por marca, mientras JISCO queda sujeto a confirmación comercial sin mínimo configurado.": "Minimum order: 50 pieces in total, across all brands.",
    "Después descarga el pedido en PDF. Innova valida la óptica, la disponibilidad, las condiciones comerciales y el transporte antes de confirmar.": "Then download the selection PDF. Innova validates the professional account, availability, commercial terms and transport before confirming an order.",
    "Explorar los catálogos": "Explore the catalogues",
    "Abrir mi pedido": "Open my selection",
    "Ver el proceso de compra": "View the selection process",
    "Selección multimarcas": "Multi-brand selection",
    "Datos de la óptica o empresa": "Optical practice or company details",
    "Estos datos se incluirán en el PDF profesional enviado a Innova Eyewear.": "These details will be included in the professional PDF sent to Innova Eyewear.",
    "Nombre y apellido *": "Full name *",
    "Empresa / razón social *": "Company / legal name *",
    "Nombre de la óptica *": "Optical-practice name *",
    "Correo profesional *": "Professional email *",
    "Teléfono (+ código del país) *": "Phone (+ country code) *",
    "Ciudad *": "City *",
    "País *": "Country *",
    "Observaciones": "Notes",
    "Total": "Total",
    "piezas ·": "pieces ·",
    "marcas listas": "brands ready",
    "marca lista": "brand ready",
    "50 piezas mínimas por marca.": "Minimum order: 50 pieces in total, across all brands.",
    "50 piezas mínimas por marca, excepto JISCO.": "Minimum order: 50 pieces in total, across all brands.",
    "50 piezas mínimas por marca, excepto JISCO, sin mínimo configurado.": "Minimum order: 50 pieces in total, across all brands.",
    "Mínimos comerciales completados para las marcas que los requieren.": "Minimum order: 50 pieces in total, across all brands.",
    "Sin mínimo configurado · sujeto a confirmación comercial": "Minimum order: 50 pieces in total, across all brands.",
    "piezas": "pieces",
    "pieza": "piece",
    "1 pieza": "1 piece",
    "Descargar pedido en PDF": "Download selection PDF",
    "Este campo es obligatorio.": "This field is required.",
    "El correo profesional es obligatorio.": "Professional email is required.",
    "Usa un correo completo, por ejemplo nombre@empresa.com.": "Use a complete email, for example name@company.com.",
    "El teléfono es obligatorio.": "Phone number is required.",
    "Incluye +, el código del país y al menos 7 dígitos.": "Include +, the country code and at least 7 digits.",
    "Pedido completo y listo para preparar.": "Selection ready for commercial review.",
    "Mínimo comercial completado en todas las marcas.": "Minimum order: 50 pieces in total, across all brands.",
    "Selección profesional": "Professional selection",
    "Cantidad": "Quantity",
    "Mínimo completado": "Minimum completed",
    "Preparando PDF…": "Preparing PDF…",
    "PDF descargado. Envíalo al equipo comercial de Innova Eyewear.": "PDF downloaded. Send it to the Innova Eyewear commercial team.",
    "No se pudo preparar el PDF. Inténtalo nuevamente.": "The PDF could not be prepared. Please try again.",
    "Ver catálogo completo": "View complete catalog",
    "Producto anterior": "Previous product",
    "Producto siguiente": "Next product",
    "Abrir menú": "Open menu",
    "Navegación principal": "Main navigation",
    "Abrir catálogo por marca": "Open catalog by brand",
    "Marcas y monturas disponibles": "Available brands and frames",
    "Ayuda comercial de Innova Eyewear": "Innova Eyewear commercial help",
    "Cerrar ayuda": "Close help",
    "Cerrar selección": "Close selection"
  };

  const fr = {
    "Inicia sesión en Mi cuenta para descargar tu PDF.": "Connectez-vous à Mon compte pour télécharger votre PDF.",
    "Completa el registro de Mi cuenta.": "Terminez votre inscription dans Mon compte.",
    "Innova Boutique, inicio": "Accueil Innova Boutique",
    "Campaña Akoni Eyewear": "Campagne Akoni Eyewear",
    "Campaña Silhouette Iconic Shades 4093": "Campagne Silhouette Iconic Shades 4093",
    "Campaña editorial Balmain Eyewear": "Campagne Balmain Eyewear",
    "Campaña editorial Alfred Kerbs": "Campagne Alfred Kerbs",
    "Campaña original MARÉA de JISCO": "Campagne JISCO MARÉA",
    "Campaña de producto Silhouette sobre fondo blanco": "Montures Silhouette sur fond blanc",
    "Montura Silhouette Urban LITE": "Monture Silhouette Urban LITE",

    "Idioma": "Langue",
    "Abrir Akoni": "Ouvrir Akoni",
    "Abrir JISCO": "Ouvrir JISCO",
    "Abrir el catálogo de Silhouette": "Ouvrir le catalogue Silhouette",
    "Abrir el inicio de Balmain": "Ouvrir l’accueil Balmain",
    "Abrir el catálogo de Alfred Kerbs": "Ouvrir le catalogue Alfred Kerbs",
    "Actualización en curso": "Mise à jour en cours",
    "Estamos preparando una nueva experiencia.": "Une nouvelle expérience se prépare.",
    "Actualizamos nuestra boutique para presentar las colecciones de Akoni, Silhouette, Balmain Eyewear, JISCO y Alfred Kerbs con una experiencia más completa.": "Nous faisons évoluer notre boutique pour vous faire découvrir plus en détail les collections Akoni, Silhouette, Balmain Eyewear, JISCO et Alfred Kerbs.",
    "Volvemos muy pronto.": "À très bientôt.",
    "Distribución profesional por Innova Eyewear": "Distribution professionnelle par Innova Eyewear",
    "Miami · Barcelona · París · Austria": "Miami · Barcelone · Paris · Autriche",
    "02 · Austria": "02 · Autriche",
    "02 · AUSTRIA": "02 · AUTRICHE",
    "05 · Barcelona": "05 · Barcelone",
    "05 · BARCELONA": "05 · BARCELONE",
    "La marca": "La marque",
    "Blog": "Journal",
    "París": "Paris",
    "Óptica · Sol · © Akoni Eyewear": "Optique · Solaire · © Akoni Eyewear",
    "Cinco firmas.": "Cinq maisons.",
    ...en,
    "Mínimo de 50 piezas en total, combinando cualquiera de las cinco marcas.": "Minimum de commande : 50 pièces au total, toutes marques confondues.",
    "Explora cada catálogo y reúne tus referencias en una sola selección para consultar con Innova. El mínimo es de 50 piezas en total, de una marca o combinando las cinco.": "Explorez chaque catalogue et réunissez les montures de votre choix dans une seule sélection à soumettre à Innova. Le minimum est de 50 pièces au total, d’une seule marque ou de plusieurs marques.",
    "Alcanza 50 piezas en total, de una sola marca o combinando varias.": "Atteignez 50 pièces au total, d’une seule marque ou de plusieurs marques.",
    "Innova Boutique trabaja exclusivamente con ópticas y empresas del sector. Combina modelos, colores y marcas hasta alcanzar un mínimo global de 50 piezas por pedido.": "Innova Boutique s’adresse exclusivement aux opticiens et aux professionnels du secteur. Combinez modèles, couleurs et marques pour atteindre un minimum de 50 pièces par commande.",
    "Completa 50 piezas en total.": "Atteignez 50 pièces au total.",
    "Se suma al mínimo global del pedido.": "Compte dans le minimum global de la commande.",
    "marca incluida": "marque incluse",
    "marcas incluidas": "marques incluses",
    "Código no reconocido. Se mantiene el mínimo global de 50 piezas.": "Code non reconnu. Le minimum global de 50 pièces reste applicable.",
    "SELECCIÓN PROFESIONAL": "SÉLECTION PROFESSIONNELLE",
    "Tu pedido multimarcas comienza en cada catálogo.": "Commencez votre sélection dans le catalogue de votre choix.",
    "Entra en Alfred Kerbs, Balmain, Silhouette, JISCO o Akoni y añade las referencias que quieras revisar con Innova.": "Découvrez Alfred Kerbs, Balmain, Silhouette, JISCO ou Akoni et ajoutez les références que vous souhaitez examiner avec Innova.",
    "Explorar marcas →": "Découvrir les marques →",
    "Código de pedido especial": "Code de commande spéciale",
    "Código especial y condiciones": "Code spécial et conditions",
    "Introduce tu código": "Saisissez votre code",
    "Aplicar": "Appliquer",
    "Quitar cupón": "Retirer le code",
    "Con un código autorizado puedes preparar un pedido de cualquier cantidad. Sujeto a confirmación comercial.": "Un code autorisé vous permet de préparer une sélection sans quantité minimale, sous réserve de validation commerciale.",
    "Código aplicado: puedes descargar el PDF con cualquier cantidad. Pedido sujeto a confirmación de Innova.": "Code appliqué. Vous pouvez télécharger le PDF sans quantité minimale, sous réserve de confirmation par Innova.",
    "Pulsa Aplicar para activar el código.": "Cliquez sur Appliquer pour activer votre code.",
    "Código no reconocido. Se mantienen los mínimos habituales.": "Minimum de commande : 50 pièces au total, toutes marques confondues.",
    "Código aplicado. Pedido de cualquier cantidad listo para preparar y consultar con Innova.": "Code appliqué. Votre sélection est prête à être soumise à Innova, sans quantité minimale.",
    "Pedido especial: sin mínimo de piezas. Disponibilidad y condiciones sujetas a confirmación comercial.": "Commande spéciale : aucune quantité minimale. La disponibilité et les conditions commerciales restent à confirmer.",
    "Pedido especial · sujeto a confirmación": "Commande spéciale · sous réserve de confirmation",
    "50 piezas mínimas en Alfred Kerbs, Balmain y Silhouette. JISCO y Akoni sin mínimo configurado.": "Minimum de commande : 50 pièces au total, toutes marques confondues.",
    "Añade productos a la selección.": "Ajoutez des produits à votre sélection.",
    "Contactar a Innova para enviar el PDF →": "Contacter Innova pour envoyer le PDF →",
    "Preparando imágenes y datos del pedido…": "Préparation des images et des informations de la commande…",
    "nombre y apellido": "nom et prénom",
    "empresa": "entreprise",
    "nombre de la óptica": "nom du magasin d’optique",
    "correo profesional": "e-mail professionnel",
    "teléfono": "numéro de téléphone",
    "ciudad": "ville",
    "país": "pays",
    "AKONI": "AKONI",
    "Novedades": "Nouveautés",
    "Explorar Akoni": "Explorer Akoni",
    "Precisión suiza y artesanía japonesa en monturas de diseño y detalles excepcionales.": "Précision suisse et savoir-faire japonais dans des montures aux détails d’exception.",
    "Cinco firmas. Una visión extraordinaria.": "Cinq maisons. Une vision extraordinaire.",
    "Cinco formas de entender la mirada.": "Cinq façons de voir le monde.",
    "Una relación comercial. Cinco universos de marca.": "Une relation commerciale. Cinq univers de marque.",
    "JISCO y Akoni no tienen mínimo configurado.": "Minimum de commande : 50 pièces au total, toutes marques confondues.",
    "50 piezas mínimas en Alfred Kerbs, Balmain y Silhouette. JISCO y Akoni sin mínimo configurado.": "Minimum de commande : 50 pièces au total, toutes marques confondues.",
    "01 · Suiza / Japón": "01 · Suisse / Japon",
    "01 · SUIZA / JAPÓN": "01 · SUISSE / JAPON",
    "02 · Austria": "02 · Autriche",
    "02 · AUSTRIA": "02 · AUTRICHE",
    "03 · París": "03 · Paris",
    "03 · PARÍS": "03 · PARIS",
    "04 · Mediterráneo": "04 · Méditerranée",
    "04 · MEDITERRÁNEO": "04 · MÉDITERRANÉE",
    "Suiza · Japón": "Suisse · Japon",
    "Nuevo": "Nouveau",
    "Nueva colección · nueve modelos ópticos": "Nouvelle collection · neuf modèles optiques",
    "Óptica · Nuevo": "Optique · Nouveau",
    "INNOVA EYEWEAR · DISTRIBUCIÓN PROFESIONAL DE MARCAS DE LUJO": "INNOVA EYEWEAR · DISTRIBUTION PROFESSIONNELLE DE MARQUES DE LUXE",
    "Marcas y colecciones": "Marques et collections",
    "Óptica": "Optique",
    "Sol": "Solaire",
    "Gafas graduadas": "Lunettes de vue",
    "Gafas de sol": "Lunettes de soleil",
    "PEDIDO GLOBAL": "SÉLECTION MULTIMARQUE",
    "50 piezas mínimas por cada marca incluida.": "Minimum de commande : 50 pièces au total, toutes marques confondues.",
    "Abrir selección →": "Ouvrir la sélection →",
    "Cómo comprar": "Comment préparer votre sélection",
    "Mi selección": "Ma sélection",
    "Menú": "Menu",
    "Cerrar": "Fermer",
    "Tres firmas.": "Trois marques.",
    "Cuatro firmas.": "Quatre marques.",
    "Una visión": "Une vision",
    "extraordinaria.": "extraordinaire.",
    "Una puerta de entrada profesional a colecciones de diseño, ingeniería y carácter para ópticas, cadenas y departamentos especializados.": "Un accès privilégié à des collections où se rencontrent design, ingénierie et caractère, conçu pour les opticiens, enseignes et départements spécialisés.",
    "Explorar las marcas": "Explorer les marques",
    "Preparar selección": "Préparer la sélection",
    "COLECCIONES INNOVA BOUTIQUE": "COLLECTIONS INNOVA BOUTIQUE",
    "Elige una firma.": "Choisissez une marque.",
    "Acerca la mirada.": "Regardez de plus près.",
    "Pasa el cursor para ver cada firma en primer plano y haz clic sobre la imagen para abrir su catálogo.": "Survolez chaque marque pour la mettre au premier plan, puis cliquez sur l’image pour ouvrir son catalogue.",
    "Óptica · Sol": "Montures optiques · Lunettes de soleil",
    "Cuatro colecciones": "Quatre collections",
    "Óptica · Sol · Atelier": "Montures optiques · Lunettes de soleil · Atelier",
    "SELECCIÓN DE PRODUCTO": "SÉLECTION DE PRODUITS",
    "Tres formas de entender la mirada.": "Trois signatures. Trois visions de la lunetterie.",
    "Cuatro formas de entender la mirada.": "Quatre visions de la lunetterie.",
    "Mediterráneo": "Méditerranée",
    "Óptica · Sol · © JISCO Eyewear": "Optique · Solaire · © JISCO Eyewear",
    "Imagen original © JISCO Eyewear": "Image originale © JISCO Eyewear",
    "Vídeo original © JISCO Eyewear": "Vidéo originale © JISCO Eyewear",
    "Diseño mediterráneo, color y materia. Distribución profesional para Centroamérica y Latinoamérica.": "Design méditerranéen, couleur et matière. Distribution professionnelle en Amérique centrale et latine.",
    "Explorar JISCO": "Explorer JISCO",
    "Acerca cada montura para revisar su silueta y entra con un clic en el catálogo completo de la firma.": "Examinez chaque monture de plus près, puis accédez au catalogue complet de la marque en un clic.",
    "Acetatos expresivos, color y proporción para una selección óptica contemporánea.": "Acétates expressifs, coloris et proportions au service d’un assortiment optique contemporain.",
    "Explorar Alfred Kerbs": "Explorer Alfred Kerbs",
    "Óptica · Acetato": "Montures optiques · Acétate",
    "Arquitectura de alta costura, metales de precisión y monturas con presencia inmediata.": "Architecture couture, métaux de précision et montures à la présence immédiate.",
    "Explorar Balmain": "Explorer Balmain",
    "Ligereza, titanio de alta tecnología y precisión visual en todos los ángulos.": "Légèreté, titane high-tech et précision visuelle sous tous les angles.",
    "Explorar Silhouette": "Explorer Silhouette",
    "Titanio de alta tecnología": "Titane high-tech",
    "Titanio · SPX®+": "Titane · SPX®+",
    "PORTFOLIO INNOVA BOUTIQUE": "PORTEFEUILLE INNOVA BOUTIQUE",
    "El lujo no responde a una sola definición.": "Le luxe ne se définit pas d’une seule manière.",
    "Cada firma ocupa un territorio propio. Juntas construyen una propuesta completa para clientes que reconocen el diseño, el oficio y la innovación.": "Chaque marque occupe son propre territoire. Ensemble, elles composent une proposition complète pour les clients sensibles au design, au savoir-faire et à l’innovation.",
    "BARCELONA · EXPRESIÓN CONTEMPORÁNEA": "BARCELONE · EXPRESSION CONTEMPORAINE",
    "Acetatos con identidad, proporciones expresivas y una mirada mediterránea que convierte la montura en gesto personal.": "Des acétates de caractère, des proportions expressives et une sensibilité méditerranéenne qui font de la monture une signature personnelle.",
    "Entrar al catálogo": "Accéder au catalogue",
    "PARIS · COUTURE EYEWEAR": "PARIS · LUNETTERIE COUTURE",
    "Arquitectura, presencia y códigos de alta costura para una selección óptica de impacto y reconocimiento inmediato.": "Architecture, présence et codes de la haute couture pour un assortiment optique à fort impact et immédiatement reconnaissable.",
    "AUSTRIA · LIGHTNESS & INNOVATION": "AUTRICHE · LÉGÈRETÉ ET INNOVATION",
    "Ingeniería ultraligera, titanio de alta tecnología y precisión sin tornillos para una experiencia óptica excepcional.": "Ingénierie ultralégère, titane high-tech et précision sans vis pour une expérience optique exceptionnelle.",
    "La expresión más ligera del portfolio.": "L’expression la plus légère du portefeuille.",
    "Una firma para ópticas que buscan precisión, confort y una estética depurada. Silhouette aporta ingeniería austríaca y monturas ultraligeras a una selección profesional contemporánea.": "Une marque destinée aux opticiens qui recherchent précision, confort et esthétique épurée. Silhouette apporte l’ingénierie autrichienne et des montures ultralégères à un assortiment professionnel contemporain.",
    "Explorar la colección Silhouette": "Explorer la collection Silhouette",
    "Descubrir el modelo": "Découvrir le modèle",
    "UNA SOLA SELECCIÓN PROFESIONAL": "UNE SEULE SÉLECTION PROFESSIONNELLE",
    "Combina marcas.": "Associez les marques.",
    "Conserva la precisión.": "Conservez une sélection cohérente.",
    "Explora cada catálogo de forma independiente y reúne las referencias elegidas en un único pedido profesional. Cada marca incluida debe alcanzar un mínimo de 50 piezas.": "Minimum de commande : 50 pièces au total, toutes marques confondues.",
    "Explora cada catálogo de forma independiente y reúne las referencias elegidas en un único pedido profesional. Alfred Kerbs, Balmain y Silhouette requieren 50 piezas por marca; JISCO no tiene mínimo configurado.": "Minimum de commande : 50 pièces au total, toutes marques confondues.",
    "Explora": "Explorez",
    "Accede al universo completo de cada firma.": "Accédez à l’univers complet de chaque marque.",
    "Selecciona": "Sélectionnez",
    "Añade modelos, colores y cantidades desde cada catálogo.": "Ajoutez des modèles, des coloris et les quantités souhaitées depuis chaque catalogue.",
    "Completa el mínimo": "Atteignez le minimum",
    "Alcanza 50 piezas dentro de cada marca que quieras incluir.": "Minimum de commande : 50 pièces au total, toutes marques confondues.",
    "Alcanza 50 piezas en Alfred Kerbs, Balmain o Silhouette. JISCO no tiene mínimo configurado.": "Minimum de commande : 50 pièces au total, toutes marques confondues.",
    "Envía": "Transmettez",
    "Descarga el PDF para revisión comercial de Innova.": "Téléchargez le PDF pour validation commerciale par Innova.",
    "Abrir mi selección": "Ouvrir ma sélection",
    "DISTRIBUCIÓN PROFESIONAL": "DISTRIBUTION PROFESSIONNELLE",
    "Una relación comercial. Tres universos de marca.": "Une relation commerciale. Trois univers de marque.",
    "Una relación comercial. Cuatro universos de marca.": "Une relation commerciale. Quatre univers de marque.",
    "Innova Eyewear acompaña la selección, disponibilidad, condiciones comerciales y coordinación del pedido para ópticas, cadenas retail y departamentos ópticos.": "Innova Eyewear accompagne la sélection des produits, la disponibilité, les conditions commerciales et la coordination des commandes pour les opticiens, enseignes et départements optiques.",
    "Correo": "E-mail",
    "Marcas": "Marques",
    "Equipo comercial": "Équipe commerciale",
    "COMPRA PROFESIONAL": "SÉLECTION PROFESSIONNELLE",
    "Exclusivo para ópticas": "Réservé aux professionnels de l’optique",
    "Innova Boutique trabaja exclusivamente con ópticas y empresas del sector. Selecciona modelos y cantidades hasta completar un mínimo mayorista de 50 piezas en cada marca incluida.": "Minimum de commande : 50 pièces au total, toutes marques confondues.",
    "Innova Boutique trabaja exclusivamente con ópticas y empresas del sector. Selecciona modelos y cantidades; Alfred Kerbs, Balmain y Silhouette requieren 50 piezas por marca, mientras JISCO queda sujeto a confirmación comercial sin mínimo configurado.": "Minimum de commande : 50 pièces au total, toutes marques confondues.",
    "Después descarga el pedido en PDF. Innova valida la óptica, la disponibilidad, las condiciones comerciales y el transporte antes de confirmar.": "Téléchargez ensuite le dossier de sélection au format PDF. Innova valide le compte professionnel, la disponibilité, les conditions commerciales et le transport avant de formaliser toute commande.",
    "Explorar los catálogos": "Explorer les catalogues",
    "Abrir mi pedido": "Ouvrir ma sélection",
    "Ver el proceso de compra": "Voir le parcours de sélection",
    "Selección multimarcas": "Sélection multimarque",
    "Datos de la óptica o empresa": "Coordonnées de l’opticien ou de l’entreprise",
    "Estos datos se incluirán en el PDF profesional enviado a Innova Eyewear.": "Ces informations seront incluses dans le PDF professionnel envoyé à Innova Eyewear.",
    "Nombre y apellido *": "Nom et prénom *",
    "Empresa / razón social *": "Entreprise / raison sociale *",
    "Nombre de la óptica *": "Nom du magasin d’optique *",
    "Correo profesional *": "E-mail professionnel *",
    "Teléfono (+ código del país) *": "Téléphone (+ indicatif pays) *",
    "Ciudad *": "Ville *",
    "País *": "Pays *",
    "Observaciones": "Remarques",
    "piezas ·": "pièces ·",
    "marcas listas": "marques prêtes",
    "marca lista": "marque prête",
    "50 piezas mínimas por marca.": "Minimum de commande : 50 pièces au total, toutes marques confondues.",
    "50 piezas mínimas por marca, excepto JISCO.": "Minimum de commande : 50 pièces au total, toutes marques confondues.",
    "50 piezas mínimas por marca, excepto JISCO, sin mínimo configurado.": "Minimum de commande : 50 pièces au total, toutes marques confondues.",
    "Mínimos comerciales completados para las marcas que los requieren.": "Minimum de commande : 50 pièces au total, toutes marques confondues.",
    "Sin mínimo configurado · sujeto a confirmación comercial": "Minimum de commande : 50 pièces au total, toutes marques confondues.",
    "piezas": "pièces",
    "pieza": "pièce",
    "1 pieza": "1 pièce",
    "Descargar pedido en PDF": "Télécharger la sélection en PDF",
    "Este campo es obligatorio.": "Ce champ est obligatoire.",
    "El correo profesional es obligatorio.": "L’e-mail professionnel est obligatoire.",
    "Usa un correo completo, por ejemplo nombre@empresa.com.": "Saisissez une adresse complète, par exemple nom@entreprise.com.",
    "El teléfono es obligatorio.": "Le numéro de téléphone est obligatoire.",
    "Incluye +, el código del país y al menos 7 dígitos.": "Indiquez +, l’indicatif pays et au moins 7 chiffres.",
    "Pedido completo y listo para preparar.": "Sélection prête pour validation commerciale.",
    "Mínimo comercial completado en todas las marcas.": "Minimum de commande : 50 pièces au total, toutes marques confondues.",
    "Selección profesional": "Sélection professionnelle",
    "Cantidad": "Quantité",
    "Mínimo completado": "Minimum atteint",
    "Preparando PDF…": "Préparation du PDF…",
    "PDF descargado. Envíalo al equipo comercial de Innova Eyewear.": "PDF téléchargé. Envoyez-le à l’équipe commerciale d’Innova Eyewear.",
    "No se pudo preparar el PDF. Inténtalo nuevamente.": "Le PDF n’a pas pu être généré. Veuillez réessayer.",
    "Ver catálogo completo": "Voir le catalogue complet",
    "Producto anterior": "Produit précédent",
    "Producto siguiente": "Produit suivant",
    "Abrir menú": "Ouvrir le menu",
    "Navegación principal": "Navigation principale",
    "Abrir catálogo por marca": "Ouvrir le catalogue par marque",
    "Marcas y monturas disponibles": "Marques et montures disponibles",
    "Ayuda comercial de Innova Eyewear": "Aide commerciale Innova Eyewear",
    "Cerrar ayuda": "Fermer l’aide",
    "Cerrar selección": "Fermer la sélection"
  };

  const dictionaries = { en, fr };
  const textSources = new WeakMap();
  const attributeSources = new WeakMap();
  let observer;
  let frame = 0;

  function translateCore(source, target = locale) {
    if (target === "es" || !source) return source;
    const exact = dictionaries[target][source];
    if (exact) return exact;

    // Translate complete validation messages from their Spanish source, rather than
    // translating just the prefix and leaving the rest in another language.
    const unavailable = "No se puede descargar todavía. ";
    if (source.startsWith(unavailable)) {
      const prefix = target === "en" ? "The PDF cannot be downloaded yet. " : "Le PDF ne peut pas encore être téléchargé. ";
      return prefix + source.slice(unavailable.length).split(/(?<=\.)\s+/).map(part => translateCore(part, target)).join(" ");
    }
    const review = source.match(/^Revisa: (.+)\.$/);
    if (review) {
      const fields = review[1].split(", ").map(field => translateCore(field, target)).join(", ");
      return `${target === "en" ? "Check: " : "Vérifiez : "}${fields}.`;
    }

    const replacements = target === "en"
      ? [
          [/^(\d+(?:\/\d+)?) piezas$/, "$1 pieces"],
          [/^Mínimo global: (\d+)\/50 piezas$/, "Order minimum: $1/50 pieces"],
          [/^Mínimo global completado: (\d+) piezas$/, "Order minimum met: $1 pieces"],
          [/^Falta 1 pieza$/, "1 piece remaining"],
          [/^Faltan (\d+) piezas$/, "$1 pieces remaining"],
          [/^Completa 50 piezas en (.+)\.$/, "Reach a total of 50 pieces."],
          [/^Revisa: (.+)\.$/, "Review: $1."],
          [/^No se puede descargar todavía\.\s*/, "The PDF cannot be downloaded yet. "],
          [/^Pendiente: /, "Pending: "],
          [/^Quitar (.+)$/, "Remove $1"]
        ]
      : [
          [/^(\d+(?:\/\d+)?) piezas$/, "$1 pièces"],
          [/^Mínimo global: (\d+)\/50 piezas$/, "Minimum global : $1/50 pièces"],
          [/^Mínimo global completado: (\d+) piezas$/, "Minimum global atteint : $1 pièces"],
          [/^Falta 1 pieza$/, "1 pièce restante"],
          [/^Faltan (\d+) piezas$/, "$1 pièces restantes"],
          [/^Completa 50 piezas en (.+)\.$/, "Atteignez 50 pièces au total."],
          [/^Revisa: (.+)\.$/, "Vérifiez : $1."],
          [/^No se puede descargar todavía\.\s*/, "Le PDF ne peut pas encore être téléchargé. "],
          [/^Pendiente: /, "En attente : "],
          [/^Quitar (.+)$/, "Retirer $1"]
        ];
    return replacements.reduce((value, entry) => value.replace(entry[0], entry[1]), source);
  }

  function preserveWhitespace(source, target = locale) {
    const leading = source.match(/^\s*/)?.[0] || "";
    const trailing = source.match(/\s*$/)?.[0] || "";
    const core = source.trim().replace(/\s+/g, " ");
    return `${leading}${translateCore(core, target)}${trailing}`;
  }

  function skipText(node) {
    const parent = node.parentElement;
    return !parent || Boolean(parent.closest("script, style, noscript, svg, [data-no-translate]"));
  }

  function translateTextNode(node) {
    if (skipText(node)) return;
    const current = node.nodeValue || "";
    let record = textSources.get(node);
    if (!record || (current !== record.rendered && current !== record.source)) {
      record = { source: current, rendered: current };
      textSources.set(node, record);
    }
    const translated = preserveWhitespace(record.source);
    record.rendered = translated;
    if (translated !== current) node.nodeValue = translated;
  }

  function translateAttributes(element) {
    const names = ["placeholder", "aria-label", "title", "alt", "content"];
    let sources = attributeSources.get(element);
    if (!sources) {
      sources = new Map();
      attributeSources.set(element, sources);
    }
    names.forEach((name) => {
      const current = element.getAttribute(name);
      if (current === null) return;
      let record = sources.get(name);
      if (!record || (current !== record.rendered && current !== record.source)) {
        record = { source: current, rendered: current };
        sources.set(name, record);
      }
      const translated = translateCore(record.source);
      record.rendered = translated;
      if (translated !== current) element.setAttribute(name, translated);
    });
  }

  function translateDocument() {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node = walker.nextNode();
    while (node) {
      translateTextNode(node);
      node = walker.nextNode();
    }
    document.querySelectorAll("[placeholder], [aria-label], [title], [alt], meta[name='description']").forEach(translateAttributes);
    document.documentElement.lang = locale;
    document.querySelectorAll("[data-language]").forEach((button) => {
      const active = button.dataset.language === locale;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    window.dispatchEvent(new CustomEvent("innova:languagechange", { detail: { locale } }));
  }

  function scheduleTranslation() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      frame = 0;
      translateDocument();
    });
  }

  function setLocale(nextLocale) {
    if (!supported.includes(nextLocale)) return;
    locale = nextLocale;
    localStorage.setItem(STORAGE_KEY, locale);
    window.INNOVA_LANGUAGE?.set(locale);
    scheduleTranslation();
  }

  document.querySelectorAll("[data-language]").forEach((button) => {
    button.addEventListener("click", () => setLocale(button.dataset.language));
  });

  window.INNOVA_I18N = {
    get locale() { return locale; },
    setLocale,
    t: (source, target) => translateCore(source, target || locale),
    translateDocument: scheduleTranslation
  };

  translateDocument();
  observer = new MutationObserver(scheduleTranslation);
  observer.observe(document.body, {
    childList: true,
    subtree: true,
    characterData: true,
    attributes: true,
    attributeFilter: ["placeholder", "aria-label", "title", "alt"]
  });
})();
