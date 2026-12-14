/**
 * Text of the home page in each language. Vietnamese lives at "/", every other language at
 * "/<code>/" (e.g. /ja/). Topic pages and the blog are Vietnamese only, so the other home pages
 * link straight into the app instead.
 */

export interface SiteChrome {
  /** Nav link to the topic list (/chu-de in Vietnamese, #topics elsewhere). */
  topics: string
  blog: string
  faq: string
  mainNav: string
  footerNav: string
  tagline: string
  signIn: string
  /** Short "start" button in the header. */
  try: string
  share: string
  shareTitle: string
  shareHint: string
  /** Text placed before the link when sharing. */
  shareText: string
  copyLink: string
  copied: string
  more: string
  language: string
  close: string
}

export interface HomeCopy {
  /** Path segment and app language code (?lang=). */
  code: string
  /** BCP 47 tag for <html lang> and hreflang. */
  hreflang: string
  /** Name of the language in itself, shown in the language menu. */
  label: string
  ogLocale: string
  /** Shown to visitors whose browser prefers this language while on another language's page. */
  suggest: string
  title: string
  description: string
  appDescription: string
  pill: string
  h1: string
  lead: string
  /** Main call to action (the app is free, so no "try" wording). */
  start: string
  runs: string
  /** Hero screenshot: the app's home screen (topics, owl, progress panel). */
  heroAlt: string
  /** Reading screen screenshot beside the steps. */
  readAlt: string
  featuresTitle: string
  features: [string, string][]
  stepsTitle: string
  steps: [string, string][]
  tryReading: string
  topicsTitle: string
  topicsLead: string
  faqTitle: string
  faq: [string, string][]
  ctaTitle: string
  ctaText: string
  chrome: SiteChrome
}

const vi: HomeCopy = {
  code: 'vi',
  hreflang: 'vi',
  label: 'Tiếng Việt',
  ogLocale: 'vi_VN',
  suggest: 'Xem trang này bằng tiếng Việt',
  title: 'English Fun: Luyện đọc, viết tiếng Anh và học từ vựng theo chủ đề',
  description: 'Học tiếng Anh miễn phí cho người lớn: luyện đọc hiểu, luyện viết bằng cách dịch sang tiếng Anh, học từ mới ngay trong bài và xây kho từ để ôn lại. 14 chủ đề, có bảng theo dõi tiến độ mỗi ngày.',
  appDescription: 'Ứng dụng luyện đọc, viết tiếng Anh theo chủ đề và xây kho từ vựng cá nhân cho người Việt.',
  pill: 'Miễn phí, không cần cài đặt',
  h1: 'Luyện đọc, viết tiếng Anh và xây kho từ vựng của riêng bạn',
  lead: 'English Fun giúp người lớn học tiếng Anh mỗi ngày 15 phút: đọc và dịch đoạn văn theo chủ đề, gặp từ mới ngay trong bài, lưu vào kho để ôn lại và xem chuỗi ngày học của mình dài thêm.',
  start: 'Bắt đầu học',
  runs: 'Chạy trên trình duyệt, máy tính và điện thoại.',
  heroAlt: 'Trang chủ English Fun: thẻ Ngẫu nhiên và 14 chủ đề, chú cú đồng hành, bảng tiến độ có lịch học và chuỗi ngày liên tiếp',
  readAlt: 'Màn hình luyện đọc của English Fun: đoạn văn tiếng Anh bên trái, bảng tra và lưu từ mới bên phải',
  featuresTitle: 'Mọi thứ bạn cần để tự học mỗi ngày',
  features: [
    [
      'Đọc hiểu theo chủ đề',
      'Đoạn văn ngắn theo chủ đề và trình độ từ A2 đến C1. Viết bản dịch của mình rồi so với bản mẫu, có nút nghe để luyện phát âm.',
    ],
    [
      'Viết và dịch',
      'Dịch một đoạn tiếng Việt sang tiếng Anh. AI chấm điểm, chỉ lỗi và gợi ý cách viết tự nhiên hơn.',
    ],
    [
      'Từ mới ngay trong bài',
      'Mỗi bài mới lồng vài từ trong kho của bạn để ôn, và thêm 2-3 từ mới được tô sáng. Bấm vào từ mới để đưa vào kho, nghĩa đã điền sẵn.',
    ],
    [
      'Kho từ của riêng bạn',
      'Kéo một từ sang bảng bên cạnh để xem nghĩa đúng với bài, phiên âm và lưu kèm câu gốc. Ôn bằng thẻ hoặc gõ lại, từ chưa nhớ được ôn trước.',
    ],
    [
      'Theo dõi tiến độ',
      'Lịch học 20 tuần, số ngày học, số bài và số từ đã lưu, chuỗi ngày liên tiếp và nhận xét trình độ giúp bạn giữ nhịp mỗi ngày.',
    ],
    [
      '14 chủ đề và chú cú đồng hành',
      'Từ công việc, du lịch đến tài chính, khoa học, hoặc chọn Ngẫu nhiên để đổi gió. Chú cú 3D đổi màu và mang đồ riêng theo từng chủ đề.',
    ],
  ],
  stepsTitle: 'Học thế nào?',
  steps: [
    ['Chọn chủ đề và trình độ', '14 chủ đề từ công việc, du lịch đến tài chính, khoa học, hoặc chọn Ngẫu nhiên. Trình độ từ A2 đến C1.'],
    ['Đọc hoặc viết', 'Mỗi bài chỉ vài phút. Gặp từ lạ thì bấm vào để tra nghĩa ngay.'],
    ['Lưu và ôn từ mới', 'Từ mới vào kho từ, rồi quay lại trong bài viết và bài ôn của những ngày sau.'],
  ],
  tryReading: 'Thử một bài đọc',
  topicsTitle: 'Từ vựng tiếng Anh theo chủ đề',
  topicsLead: 'Chọn một chủ đề để vào luyện ngay. Các chủ đề có ghi số từ mẫu còn có trang riêng với phiên âm, câu ví dụ và một đoạn đọc có bản dịch.',
  faqTitle: 'Câu hỏi thường gặp',
  faq: [
    [
      'English Fun có miễn phí không?',
      'Có, English Fun hoàn toàn miễn phí. Bạn có thể học ngay không cần tài khoản với các bài đọc và bài viết có sẵn. Đăng nhập để đồng bộ kho từ và tiến độ giữa các thiết bị, và dùng AI tạo bài mới, chấm bài viết.',
    ],
    [
      'Đăng nhập bằng cách nào?',
      'Bấm Đăng nhập và chọn tài khoản Google, không cần tạo mật khẩu mới. Kho từ, tiến độ và ngôn ngữ bạn chọn được lưu theo tài khoản.',
    ],
    [
      'App phù hợp với trình độ nào?',
      'Từ sơ cấp (A2) đến nâng cao (C1). Bạn chọn trình độ trước mỗi bài, và có thể đổi bất cứ lúc nào.',
    ],
    [
      'Kho từ hoạt động thế nào?',
      'Khi đọc, bạn bấm hoặc kéo một từ sang bảng bên cạnh để xem nghĩa, phiên âm và lưu vào kho. Kho từ có chế độ ôn bằng thẻ và gõ lại từ, ưu tiên những từ bạn chưa nhớ.',
    ],
    ['Có cần cài đặt gì không?', 'Không. English Fun chạy ngay trên trình duyệt, cả trên máy tính và điện thoại.'],
    [
      'Luyện viết trong app là gì?',
      'App đưa cho bạn một đoạn tiếng Việt có chứa các từ trong kho từ của bạn. Bạn dịch sang tiếng Anh, so với bản gốc, và khi đăng nhập thì AI chấm điểm và gợi ý cách sửa.',
    ],
  ],
  ctaTitle: 'Bắt đầu bài đọc đầu tiên',
  ctaText: 'Không cần tài khoản. Chọn chủ đề, đọc và lưu từ mới chỉ trong vài phút.',
  chrome: {
    topics: 'Chủ đề từ vựng',
    blog: 'Blog',
    faq: 'Câu hỏi',
    mainNav: 'Điều hướng chính',
    footerNav: 'Liên kết cuối trang',
    tagline: 'Luyện đọc, viết tiếng Anh và xây kho từ vựng của riêng bạn.',
    signIn: 'Đăng nhập',
    try: 'Học ngay',
    share: 'Chia sẻ',
    shareTitle: 'Chia sẻ trang này',
    shareHint: 'Gửi cho bạn bè cũng đang học tiếng Anh.',
    shareText: 'Luyện đọc, viết tiếng Anh và xây kho từ vựng của riêng bạn với English Fun:',
    copyLink: 'Sao chép link',
    copied: 'Đã sao chép',
    more: 'Khác',
    language: 'Ngôn ngữ',
    close: 'Đóng',
  },
}

const en: HomeCopy = {
  code: 'en',
  hreflang: 'en',
  label: 'English',
  ogLocale: 'en_US',
  suggest: 'View this page in English',
  title: 'English Fun: Practise English reading, writing and vocabulary by topic',
  description: 'Learn English for free as an adult: read short passages by topic, translate into English, meet new words inside each passage and build a word bank to review. 14 topics and a daily progress tracker.',
  appDescription:
    'An app for adults to practise English reading and writing by topic and build a personal word bank, in 10 languages.',
  pill: 'Free, nothing to install',
  h1: 'Practise English reading and writing, and build your own word bank',
  lead: 'English Fun helps adults learn English in 15 minutes a day: read and translate passages on topics you care about, meet new words right in the text, save them to review and watch your daily streak grow. Explanations come in your own language.',
  start: 'Start learning',
  runs: 'Works in your browser, on computers and phones.',
  heroAlt: 'English Fun home screen: a Random card and 14 topics, the owl companion, and a progress panel with a practice calendar and streak',
  readAlt: 'English Fun reading screen: an English passage on the left, a panel to look up and save new words on the right',
  featuresTitle: 'Everything you need to study on your own, every day',
  features: [
    [
      'Reading by topic',
      'Short passages that match your topic and level, from A2 to C1. Write your own translation, then compare it with a sample. Listen to the passage to practise pronunciation.',
    ],
    [
      'Writing and translation',
      'Translate a short passage from your language into English. AI scores your answer, points out mistakes and suggests more natural phrasing.',
    ],
    [
      'New words in every passage',
      'Each new passage works in a few words from your bank to review, plus 2-3 highlighted new words. Tap a new word to add it to your bank with its meaning filled in.',
    ],
    [
      'Your own word bank',
      'Drag a word to the side panel to see the meaning it has in the passage and its pronunciation, then save it with its sentence. Review with flashcards or by typing, with the words you forget first.',
    ],
    [
      'Track your progress',
      'A 20-week practice calendar, days studied, exercises done, words saved, your streak and a note on your level help you keep going every day.',
    ],
    [
      '14 topics and an owl companion',
      'From work and travel to money and science, or pick Random for a change. A little 3D owl changes colour and wears a different item for each topic.',
    ],
  ],
  stepsTitle: 'How it works',
  steps: [
    ['Pick a topic and level', '14 topics from work and travel to money and science, or pick Random. Levels from A2 to C1.'],
    ['Read or write', 'Each exercise takes a few minutes. Tap any unknown word to see what it means.'],
    ['Save and review new words', 'New words go into your word bank and come back in your writing and review sessions.'],
  ],
  tryReading: 'Try a reading exercise',
  topicsTitle: 'Practise English by topic',
  topicsLead: 'Choose a topic to open a reading exercise right away. Every passage comes with a translation in your language.',
  faqTitle: 'Frequently asked questions',
  faq: [
    [
      'Is English Fun free?',
      'Yes, English Fun is completely free. You can start right away without an account, with the built-in reading and writing exercises. Sign in to sync your word bank and progress across devices and use AI for new passages and feedback on your writing.',
    ],
    [
      'How do I sign in?',
      'Tap Sign in and choose your Google account, with no new password to create. Your word bank, progress and language are saved to your account.',
    ],
    ['What level is it for?', 'From elementary (A2) to advanced (C1). You choose the level before each exercise and can change it any time.'],
    [
      'How does the word bank work?',
      'While reading, tap or drag a word to the side panel to see its meaning and pronunciation, then save it. The word bank has flashcard and typing reviews, and the words you have not learned yet come up first.',
    ],
    ['Do I need to install anything?', 'No. English Fun runs in your browser, on both computers and phones.'],
    [
      'Which languages does it support?',
      'Word meanings, translations and feedback are available in Vietnamese, Spanish, Portuguese, French, German, Indonesian, Japanese, Korean, Chinese and Hindi. You choose your language when you open the app and can change it any time.',
    ],
  ],
  ctaTitle: 'Start your first reading exercise',
  ctaText: 'No account needed. Pick a topic, read, and save new words in just a few minutes.',
  chrome: {
    topics: 'Topics',
    blog: 'Blog',
    faq: 'FAQ',
    mainNav: 'Main navigation',
    footerNav: 'Footer links',
    tagline: 'Practise English reading and writing, and build your own word bank.',
    signIn: 'Sign in',
    try: 'Start',
    share: 'Share',
    shareTitle: 'Share this page',
    shareHint: 'Send it to friends who are learning English too.',
    shareText: 'Practise English reading and writing and build your own word bank with English Fun:',
    copyLink: 'Copy link',
    copied: 'Copied',
    more: 'More',
    language: 'Language',
    close: 'Close',
  },
}

const es: HomeCopy = {
  code: 'es',
  hreflang: 'es',
  label: 'Español',
  ogLocale: 'es_ES',
  suggest: 'Ver esta página en español',
  title: 'English Fun: practica lectura, escritura y vocabulario en inglés por temas',
  description: 'Aprende inglés gratis siendo adulto: lee textos cortos por tema, traduce al inglés, descubre palabras nuevas en cada texto y crea tu banco de palabras para repasar. 14 temas y seguimiento diario de tu progreso.',
  appDescription: 'Una app para practicar lectura y escritura en inglés por temas y crear tu propio banco de palabras, en español.',
  pill: 'Gratis, sin instalar nada',
  h1: 'Practica lectura y escritura en inglés y crea tu propio banco de palabras',
  lead: 'English Fun ayuda a los adultos a aprender inglés 15 minutos al día: lee y traduce textos sobre temas que te interesan, descubre palabras nuevas en el propio texto, guárdalas para repasar y mira crecer tu racha diaria. Las explicaciones llegan en español.',
  start: 'Empezar a aprender',
  runs: 'Funciona en el navegador, en el ordenador y en el móvil.',
  heroAlt: 'Pantalla de inicio de English Fun: tarjeta Aleatorio y 14 temas, el búho que te acompaña y un panel de progreso con calendario y racha',
  readAlt: 'Pantalla de lectura de English Fun: un texto en inglés a la izquierda y un panel para buscar y guardar palabras a la derecha',
  featuresTitle: 'Todo lo que necesitas para estudiar por tu cuenta cada día',
  features: [
    [
      'Lectura por temas',
      'Textos cortos según tu tema y nivel, de A2 a C1. Escribe tu propia traducción y compárala con un modelo. Escucha el texto para practicar la pronunciación.',
    ],
    [
      'Escritura y traducción',
      'Traduce un texto corto del español al inglés. La IA puntúa tu respuesta, señala los errores y sugiere frases más naturales.',
    ],
    [
      'Palabras nuevas en cada texto',
      'Cada texto nuevo incluye algunas palabras de tu banco para repasar y 2-3 palabras nuevas resaltadas. Toca una palabra nueva para añadirla a tu banco con su significado ya puesto.',
    ],
    [
      'Tu propio banco de palabras',
      'Arrastra una palabra al panel lateral para ver el significado que tiene en el texto y su pronunciación, y guárdala con su frase. Repasa con tarjetas o escribiendo, empezando por las que olvidas.',
    ],
    [
      'Sigue tu progreso',
      'Un calendario de 20 semanas, días de estudio, ejercicios hechos, palabras guardadas, tu racha y una nota sobre tu nivel te ayudan a mantener el ritmo cada día.',
    ],
    [
      '14 temas y un búho que te acompaña',
      'Del trabajo y los viajes al dinero y la ciencia, o elige Aleatorio para variar. Un pequeño búho en 3D cambia de color y lleva un objeto distinto en cada tema.',
    ],
  ],
  stepsTitle: '¿Cómo funciona?',
  steps: [
    ['Elige un tema y un nivel', '14 temas, del trabajo y los viajes al dinero y la ciencia, o elige Aleatorio. Niveles de A2 a C1.'],
    ['Lee o escribe', 'Cada ejercicio dura unos minutos. Toca cualquier palabra desconocida para ver qué significa.'],
    ['Guarda y repasa', 'Las palabras nuevas van a tu banco y vuelven a aparecer en tus ejercicios de escritura y repaso.'],
  ],
  tryReading: 'Probar una lectura',
  topicsTitle: 'Practica inglés por temas',
  topicsLead: 'Elige un tema para abrir un ejercicio de lectura al instante. Cada texto tiene su traducción al español.',
  faqTitle: 'Preguntas frecuentes',
  faq: [
    [
      '¿English Fun es gratis?',
      'Sí, English Fun es totalmente gratis. Puedes empezar sin cuenta con los ejercicios de lectura y escritura incluidos. Inicia sesión para sincronizar tu banco de palabras y tu progreso entre dispositivos y usar la IA para textos nuevos y correcciones.',
    ],
    [
      '¿Cómo inicio sesión?',
      'Toca Iniciar sesión y elige tu cuenta de Google, sin crear una contraseña nueva. Tu banco de palabras, tu progreso y tu idioma se guardan en tu cuenta.',
    ],
    ['¿Para qué nivel es?', 'Desde elemental (A2) hasta avanzado (C1). Eliges el nivel antes de cada ejercicio y puedes cambiarlo cuando quieras.'],
    [
      '¿Cómo funciona el banco de palabras?',
      'Mientras lees, toca o arrastra una palabra al panel lateral para ver su significado y pronunciación, y guárdala. El banco tiene repaso con tarjetas y escribiendo, y primero aparecen las palabras que aún no dominas.',
    ],
    ['¿Tengo que instalar algo?', 'No. English Fun funciona en el navegador, tanto en el ordenador como en el móvil.'],
    [
      '¿En qué idiomas está?',
      'Los significados, las traducciones y las correcciones están en español, vietnamita, portugués, francés, alemán, indonesio, japonés, coreano, chino e hindi. Eliges tu idioma al abrir la app y puedes cambiarlo cuando quieras.',
    ],
  ],
  ctaTitle: 'Empieza tu primera lectura',
  ctaText: 'Sin cuenta. Elige un tema, lee y guarda palabras nuevas en pocos minutos.',
  chrome: {
    topics: 'Temas',
    blog: 'Blog',
    faq: 'Preguntas',
    mainNav: 'Navegación principal',
    footerNav: 'Enlaces del pie de página',
    tagline: 'Practica lectura y escritura en inglés y crea tu propio banco de palabras.',
    signIn: 'Iniciar sesión',
    try: 'Empezar',
    share: 'Compartir',
    shareTitle: 'Compartir esta página',
    shareHint: 'Envíala a amigos que también estén aprendiendo inglés.',
    shareText: 'Practica lectura y escritura en inglés y crea tu propio banco de palabras con English Fun:',
    copyLink: 'Copiar enlace',
    copied: 'Copiado',
    more: 'Más',
    language: 'Idioma',
    close: 'Cerrar',
  },
}

const pt: HomeCopy = {
  code: 'pt',
  hreflang: 'pt',
  label: 'Português',
  ogLocale: 'pt_BR',
  suggest: 'Ver esta página em português',
  title: 'English Fun: pratique leitura, escrita e vocabulário em inglês por temas',
  description: 'Aprenda inglês de graça sendo adulto: leia textos curtos por tema, traduza para o inglês, descubra palavras novas em cada texto e monte seu banco de palavras para revisar. 14 temas e acompanhamento diário do progresso.',
  appDescription: 'Um app para praticar leitura e escrita em inglês por temas e montar seu próprio banco de palavras, em português.',
  pill: 'Grátis, sem instalar nada',
  h1: 'Pratique leitura e escrita em inglês e monte seu próprio banco de palavras',
  lead: 'O English Fun ajuda adultos a aprender inglês 15 minutos por dia: leia e traduza textos sobre temas do seu interesse, descubra palavras novas no próprio texto, salve-as para revisar e veja sua sequência diária crescer. As explicações vêm em português.',
  start: 'Começar a aprender',
  runs: 'Funciona no navegador, no computador e no celular.',
  heroAlt: 'Tela inicial do English Fun: cartão Aleatório e 14 temas, a coruja que acompanha você e um painel de progresso com calendário e sequência',
  readAlt: 'Tela de leitura do English Fun: um texto em inglês à esquerda e um painel para consultar e salvar palavras à direita',
  featuresTitle: 'Tudo o que você precisa para estudar sozinho todos os dias',
  features: [
    [
      'Leitura por tema',
      'Textos curtos de acordo com o seu tema e nível, de A2 a C1. Escreva sua tradução e compare com um modelo. Ouça o texto para treinar a pronúncia.',
    ],
    [
      'Escrita e tradução',
      'Traduza um texto curto do português para o inglês. A IA dá uma nota, aponta os erros e sugere frases mais naturais.',
    ],
    [
      'Palavras novas em cada texto',
      'Cada texto novo inclui algumas palavras do seu banco para revisar e 2-3 palavras novas destacadas. Toque numa palavra nova para adicioná-la ao banco com o significado já preenchido.',
    ],
    [
      'Seu próprio banco de palavras',
      'Arraste uma palavra para o painel lateral para ver o significado que ela tem no texto e a pronúncia, e salve-a com a frase. Revise com cartões ou digitando, começando pelas que você esquece.',
    ],
    [
      'Acompanhe seu progresso',
      'Um calendário de 20 semanas, dias de estudo, exercícios feitos, palavras salvas, sua sequência e uma nota sobre seu nível ajudam você a manter o ritmo todos os dias.',
    ],
    [
      '14 temas e uma coruja companheira',
      'Do trabalho e das viagens ao dinheiro e à ciência, ou escolha Aleatório para variar. Uma pequena coruja em 3D muda de cor e usa um item diferente em cada tema.',
    ],
  ],
  stepsTitle: 'Como funciona?',
  steps: [
    ['Escolha um tema e um nível', '14 temas, do trabalho e das viagens ao dinheiro e à ciência, ou escolha Aleatório. Níveis de A2 a C1.'],
    ['Leia ou escreva', 'Cada exercício leva poucos minutos. Toque em qualquer palavra desconhecida para ver o que significa.'],
    ['Salve e revise', 'As palavras novas vão para o seu banco e voltam nos exercícios de escrita e revisão dos próximos dias.'],
  ],
  tryReading: 'Testar uma leitura',
  topicsTitle: 'Pratique inglês por temas',
  topicsLead: 'Escolha um tema para abrir um exercício de leitura na hora. Cada texto vem com tradução para o português.',
  faqTitle: 'Perguntas frequentes',
  faq: [
    [
      'O English Fun é grátis?',
      'Sim, o English Fun é totalmente gratuito. Você pode começar sem conta com os exercícios de leitura e escrita incluídos. Entre na sua conta para sincronizar seu banco de palavras e seu progresso entre dispositivos e usar a IA para textos novos e correções.',
    ],
    [
      'Como faço para entrar?',
      'Toque em Entrar e escolha sua conta do Google, sem criar uma senha nova. Seu banco de palavras, seu progresso e seu idioma ficam salvos na sua conta.',
    ],
    ['Para qual nível ele serve?', 'Do básico (A2) ao avançado (C1). Você escolhe o nível antes de cada exercício e pode mudar quando quiser.'],
    [
      'Como funciona o banco de palavras?',
      'Durante a leitura, toque ou arraste uma palavra para o painel lateral para ver o significado e a pronúncia, e salve. O banco tem revisão com cartões e digitação, e as palavras que você ainda não domina aparecem primeiro.',
    ],
    ['Preciso instalar alguma coisa?', 'Não. O English Fun funciona no navegador, no computador e no celular.'],
    [
      'Em quais idiomas ele está disponível?',
      'Significados, traduções e correções estão em português, vietnamita, espanhol, francês, alemão, indonésio, japonês, coreano, chinês e hindi. Você escolhe seu idioma ao abrir o app e pode trocar quando quiser.',
    ],
  ],
  ctaTitle: 'Comece sua primeira leitura',
  ctaText: 'Sem conta. Escolha um tema, leia e salve palavras novas em poucos minutos.',
  chrome: {
    topics: 'Temas',
    blog: 'Blog',
    faq: 'Perguntas',
    mainNav: 'Navegação principal',
    footerNav: 'Links do rodapé',
    tagline: 'Pratique leitura e escrita em inglês e monte seu próprio banco de palavras.',
    signIn: 'Entrar',
    try: 'Começar',
    share: 'Compartilhar',
    shareTitle: 'Compartilhar esta página',
    shareHint: 'Envie para amigos que também estão aprendendo inglês.',
    shareText: 'Pratique leitura e escrita em inglês e monte seu próprio banco de palavras com o English Fun:',
    copyLink: 'Copiar link',
    copied: 'Copiado',
    more: 'Mais',
    language: 'Idioma',
    close: 'Fechar',
  },
}

const fr: HomeCopy = {
  code: 'fr',
  hreflang: 'fr',
  label: 'Français',
  ogLocale: 'fr_FR',
  suggest: 'Voir cette page en français',
  title: 'English Fun : lecture, écriture et vocabulaire anglais par thème',
  description: 'Apprenez l\'anglais gratuitement en tant qu\'adulte : lisez des textes courts par thème, traduisez vers l\'anglais, découvrez des mots nouveaux dans chaque texte et construisez votre banque de mots à réviser. 14 thèmes et suivi quotidien de vos progrès.',
  appDescription:
    "Une application pour pratiquer la lecture et l'écriture en anglais par thème et se constituer une banque de mots personnelle, en français.",
  pill: 'Gratuit, rien à installer',
  h1: "Pratiquez la lecture et l'écriture en anglais, et créez votre propre banque de mots",
  lead: 'English Fun aide les adultes à apprendre l\'anglais 15 minutes par jour : lisez et traduisez des textes sur des thèmes qui vous intéressent, découvrez des mots nouveaux dans le texte, gardez-les pour les réviser et regardez votre série de jours grandir. Les explications sont en français.',
  start: 'Commencer à apprendre',
  runs: 'Fonctionne dans le navigateur, sur ordinateur et sur téléphone.',
  heroAlt: 'Écran d\'accueil d\'English Fun : carte Au hasard et 14 thèmes, la chouette qui vous accompagne et un panneau de progression avec calendrier et série',
  readAlt: "Écran de lecture d'English Fun : un texte en anglais à gauche, un panneau pour chercher et enregistrer les mots à droite",
  featuresTitle: 'Tout ce dont vous avez besoin pour apprendre seul, chaque jour',
  features: [
    [
      'Lecture par thème',
      'Des textes courts selon votre thème et votre niveau, de A2 à C1. Écrivez votre traduction puis comparez-la à un modèle. Écoutez le texte pour travailler la prononciation.',
    ],
    [
      'Écriture et traduction',
      'Traduisez un court texte du français vers l\'anglais. L\'IA note votre réponse, relève les erreurs et propose des tournures plus naturelles.',
    ],
    [
      'Des mots nouveaux dans chaque texte',
      'Chaque nouveau texte reprend quelques mots de votre banque pour les réviser et ajoute 2 ou 3 mots nouveaux surlignés. Touchez un mot nouveau pour l\'ajouter à votre banque, avec sa traduction déjà remplie.',
    ],
    [
      'Votre propre banque de mots',
      'Glissez un mot vers le panneau latéral pour voir le sens qu\'il a dans le texte et sa prononciation, puis enregistrez-le avec sa phrase. Révisez avec des cartes ou en tapant, en commençant par les mots oubliés.',
    ],
    [
      'Suivez vos progrès',
      'Un calendrier de 20 semaines, les jours d\'étude, les exercices faits, les mots enregistrés, votre série et un avis sur votre niveau vous aident à garder le rythme chaque jour.',
    ],
    [
      '14 thèmes et une chouette compagne',
      'Du travail et des voyages à l\'argent et aux sciences, ou choisissez Au hasard pour changer. Une petite chouette en 3D change de couleur et porte un objet différent pour chaque thème.',
    ],
  ],
  stepsTitle: 'Comment ça marche ?',
  steps: [
    ['Choisissez un thème et un niveau', '14 thèmes, du travail et des voyages à l\'argent et aux sciences, ou choisissez Au hasard. Niveaux de A2 à C1.'],
    ['Lisez ou écrivez', 'Chaque exercice prend quelques minutes. Touchez un mot inconnu pour voir ce qu’il veut dire.'],
    ['Enregistrez et révisez', 'Les mots nouveaux rejoignent votre banque et reviennent dans vos exercices d’écriture et de révision.'],
  ],
  tryReading: 'Essayer une lecture',
  topicsTitle: "Pratiquez l'anglais par thème",
  topicsLead: 'Choisissez un thème pour ouvrir un exercice de lecture tout de suite. Chaque texte est accompagné de sa traduction en français.',
  faqTitle: 'Questions fréquentes',
  faq: [
    [
      'English Fun est-il gratuit ?',
      'Oui, English Fun est entièrement gratuit. Vous pouvez commencer sans compte avec les exercices de lecture et d\'écriture intégrés. Connectez-vous pour synchroniser votre banque de mots et vos progrès entre vos appareils et utiliser l\'IA pour de nouveaux textes et la correction de vos écrits.',
    ],
    [
      'Comment me connecter ?',
      'Touchez Se connecter et choisissez votre compte Google, sans nouveau mot de passe à créer. Votre banque de mots, vos progrès et votre langue sont enregistrés sur votre compte.',
    ],
    ['Pour quel niveau ?', "Du niveau élémentaire (A2) au niveau avancé (C1). Vous choisissez le niveau avant chaque exercice et pouvez le changer à tout moment."],
    [
      'Comment fonctionne la banque de mots ?',
      "Pendant la lecture, touchez ou faites glisser un mot vers le panneau latéral pour voir son sens et sa prononciation, puis enregistrez-le. La banque propose des révisions par cartes et par saisie, en commençant par les mots que vous ne maîtrisez pas encore.",
    ],
    ['Faut-il installer quelque chose ?', 'Non. English Fun fonctionne dans le navigateur, sur ordinateur comme sur téléphone.'],
    [
      'Quelles langues sont disponibles ?',
      "Les définitions, traductions et corrections existent en français, vietnamien, espagnol, portugais, allemand, indonésien, japonais, coréen, chinois et hindi. Vous choisissez votre langue en ouvrant l'application et pouvez la changer à tout moment.",
    ],
  ],
  ctaTitle: 'Commencez votre première lecture',
  ctaText: 'Sans compte. Choisissez un thème, lisez et enregistrez de nouveaux mots en quelques minutes.',
  chrome: {
    topics: 'Thèmes',
    blog: 'Blog',
    faq: 'Questions',
    mainNav: 'Navigation principale',
    footerNav: 'Liens de bas de page',
    tagline: "Pratiquez la lecture et l'écriture en anglais, et créez votre propre banque de mots.",
    signIn: 'Se connecter',
    try: 'Commencer',
    share: 'Partager',
    shareTitle: 'Partager cette page',
    shareHint: "Envoyez-la à des amis qui apprennent aussi l'anglais.",
    shareText: "Pratiquez la lecture et l'écriture en anglais et créez votre banque de mots avec English Fun :",
    copyLink: 'Copier le lien',
    copied: 'Copié',
    more: 'Plus',
    language: 'Langue',
    close: 'Fermer',
  },
}

const de: HomeCopy = {
  code: 'de',
  hreflang: 'de',
  label: 'Deutsch',
  ogLocale: 'de_DE',
  suggest: 'Diese Seite auf Deutsch ansehen',
  title: 'English Fun: Englisch lesen, schreiben und Vokabeln lernen nach Themen',
  description: 'Englisch kostenlos lernen als Erwachsener: kurze Texte nach Themen lesen, ins Englische übersetzen, neue Wörter direkt im Text entdecken und eine eigene Wortsammlung zum Wiederholen aufbauen. 14 Themen und tägliche Fortschrittsanzeige.',
  appDescription: 'Eine App, mit der Erwachsene Englisch lesen und schreiben nach Themen üben und einen eigenen Wortschatz aufbauen, auf Deutsch erklärt.',
  pill: 'Kostenlos, keine Installation',
  h1: 'Englisch lesen und schreiben üben und deinen eigenen Wortschatz aufbauen',
  lead: 'English Fun hilft Erwachsenen, jeden Tag 15 Minuten Englisch zu lernen: Texte zu Themen, die dich interessieren, lesen und übersetzen, neue Wörter direkt im Text entdecken, zum Wiederholen speichern und zusehen, wie deine Tagesserie wächst. Erklärungen gibt es auf Deutsch.',
  start: 'Jetzt lernen',
  runs: 'Läuft im Browser, auf Computer und Smartphone.',
  heroAlt: 'Startseite von English Fun: Karte Zufällig und 14 Themen, die Eule als Begleiterin und eine Fortschrittsanzeige mit Lernkalender und Serie',
  readAlt: 'Lesebildschirm von English Fun: links ein englischer Text, rechts ein Bereich zum Nachschlagen und Speichern neuer Wörter',
  featuresTitle: 'Alles, was du zum täglichen Selbstlernen brauchst',
  features: [
    [
      'Lesen nach Themen',
      'Kurze Texte passend zu Thema und Niveau, von A2 bis C1. Schreib deine eigene Übersetzung und vergleiche sie mit einem Muster. Hör dir den Text an, um die Aussprache zu üben.',
    ],
    [
      'Schreiben und Übersetzen',
      'Übersetze einen kurzen Text aus dem Deutschen ins Englische. Die KI bewertet deine Antwort, zeigt Fehler und schlägt natürlichere Formulierungen vor.',
    ],
    [
      'Neue Wörter in jedem Text',
      'Jeder neue Text enthält einige Wörter aus deiner Sammlung zum Wiederholen und 2-3 hervorgehobene neue Wörter. Tippe auf ein neues Wort, um es mit bereits ausgefüllter Bedeutung zu speichern.',
    ],
    [
      'Deine eigene Wortsammlung',
      'Zieh ein Wort in die Seitenleiste, um seine Bedeutung im Text und die Aussprache zu sehen, und speichere es mit dem Satz. Wiederhole mit Karteikarten oder durch Eintippen, vergessene Wörter zuerst.',
    ],
    [
      'Fortschritt im Blick',
      'Ein Lernkalender über 20 Wochen, Lerntage, erledigte Übungen, gespeicherte Wörter, deine Serie und eine Einschätzung deines Niveaus helfen dir, jeden Tag dranzubleiben.',
    ],
    [
      '14 Themen und eine Eule als Begleiterin',
      'Von Arbeit und Reisen bis zu Geld und Wissenschaft, oder wähle Zufällig zur Abwechslung. Eine kleine 3D-Eule wechselt die Farbe und trägt zu jedem Thema ein eigenes Accessoire.',
    ],
  ],
  stepsTitle: "So funktioniert's",
  steps: [
    ['Thema und Niveau wählen', '14 Themen von Arbeit und Reisen bis zu Geld und Wissenschaft, oder wähle Zufällig. Niveaus von A2 bis C1.'],
    ['Lesen oder schreiben', 'Jede Übung dauert nur ein paar Minuten. Tippe auf ein unbekanntes Wort, um seine Bedeutung zu sehen.'],
    ['Speichern und wiederholen', 'Neue Wörter landen in deinem Wortschatz und tauchen in späteren Schreib- und Wiederholungsübungen wieder auf.'],
  ],
  tryReading: 'Leseübung ausprobieren',
  topicsTitle: 'Englisch üben nach Themen',
  topicsLead: 'Wähle ein Thema, um sofort eine Leseübung zu öffnen. Zu jedem Text gibt es eine deutsche Übersetzung.',
  faqTitle: 'Häufige Fragen',
  faq: [
    [
      'Ist English Fun kostenlos?',
      'Ja, English Fun ist komplett kostenlos. Du kannst ohne Konto sofort mit den eingebauten Lese- und Schreibübungen loslegen. Melde dich an, um Wortsammlung und Fortschritt auf allen Geräten zu synchronisieren und die KI für neue Texte und Feedback zu nutzen.',
    ],
    [
      'Wie melde ich mich an?',
      'Tippe auf Anmelden und wähle dein Google-Konto, ohne ein neues Passwort anzulegen. Wortsammlung, Fortschritt und Sprache werden in deinem Konto gespeichert.',
    ],
    ['Für welches Niveau ist es?', 'Von Grundstufe (A2) bis fortgeschritten (C1). Du wählst das Niveau vor jeder Übung und kannst es jederzeit ändern.'],
    [
      'Wie funktioniert der Wortschatz?',
      'Beim Lesen tippst oder ziehst du ein Wort in die Seitenleiste, siehst Bedeutung und Aussprache und speicherst es. Der Wortschatz hat Wiederholungen mit Karteikarten und Eintippen, und Wörter, die du noch nicht kannst, kommen zuerst.',
    ],
    ['Muss ich etwas installieren?', 'Nein. English Fun läuft im Browser, auf dem Computer wie auf dem Smartphone.'],
    [
      'Welche Sprachen gibt es?',
      'Bedeutungen, Übersetzungen und Feedback gibt es auf Deutsch, Vietnamesisch, Spanisch, Portugiesisch, Französisch, Indonesisch, Japanisch, Koreanisch, Chinesisch und Hindi. Du wählst deine Sprache beim Öffnen der App und kannst sie jederzeit ändern.',
    ],
  ],
  ctaTitle: 'Starte deine erste Leseübung',
  ctaText: 'Ohne Konto. Thema wählen, lesen und in wenigen Minuten neue Wörter speichern.',
  chrome: {
    topics: 'Themen',
    blog: 'Blog',
    faq: 'Fragen',
    mainNav: 'Hauptnavigation',
    footerNav: 'Links in der Fußzeile',
    tagline: 'Englisch lesen und schreiben üben und deinen eigenen Wortschatz aufbauen.',
    signIn: 'Anmelden',
    try: 'Loslegen',
    share: 'Teilen',
    shareTitle: 'Diese Seite teilen',
    shareHint: 'Schick sie Freunden, die auch Englisch lernen.',
    shareText: 'Englisch lesen und schreiben üben und den eigenen Wortschatz aufbauen mit English Fun:',
    copyLink: 'Link kopieren',
    copied: 'Kopiert',
    more: 'Mehr',
    language: 'Sprache',
    close: 'Schließen',
  },
}

const id: HomeCopy = {
  code: 'id',
  hreflang: 'id',
  label: 'Bahasa Indonesia',
  ogLocale: 'id_ID',
  suggest: 'Lihat halaman ini dalam Bahasa Indonesia',
  title: 'English Fun: Latihan membaca, menulis, dan kosakata bahasa Inggris per topik',
  description: 'Belajar bahasa Inggris gratis untuk orang dewasa: baca teks pendek per topik, terjemahkan ke bahasa Inggris, temukan kata baru di setiap teks dan bangun bank kata untuk diulang. 14 topik dan pantauan kemajuan harian.',
  appDescription: 'Aplikasi untuk berlatih membaca dan menulis bahasa Inggris per topik serta membangun bank kata pribadi, dalam bahasa Indonesia.',
  pill: 'Gratis, tanpa perlu instal',
  h1: 'Latihan membaca dan menulis bahasa Inggris, dan bangun bank kata milikmu sendiri',
  lead: 'English Fun membantu orang dewasa belajar bahasa Inggris 15 menit sehari: baca dan terjemahkan teks tentang topik yang kamu sukai, temukan kata baru langsung di teks, simpan untuk diulang, dan lihat rentetan harianmu bertambah. Penjelasan dalam bahasa Indonesia.',
  start: 'Mulai belajar',
  runs: 'Berjalan di browser, di komputer maupun ponsel.',
  heroAlt: 'Layar beranda English Fun: kartu Acak dan 14 topik, burung hantu pendamping, serta panel kemajuan dengan kalender belajar dan rentetan hari',
  readAlt: 'Layar membaca English Fun: teks bahasa Inggris di kiri, panel untuk mencari dan menyimpan kata baru di kanan',
  featuresTitle: 'Semua yang kamu perlukan untuk belajar mandiri setiap hari',
  features: [
    [
      'Membaca per topik',
      'Teks pendek sesuai topik dan levelmu, dari A2 sampai C1. Tulis terjemahanmu sendiri lalu bandingkan dengan contoh. Dengarkan teksnya untuk melatih pelafalan.',
    ],
    [
      'Menulis dan menerjemahkan',
      'Terjemahkan teks pendek dari bahasa Indonesia ke bahasa Inggris. AI memberi nilai, menunjukkan kesalahan, dan menyarankan kalimat yang lebih alami.',
    ],
    [
      'Kata baru di setiap teks',
      'Setiap teks baru memuat beberapa kata dari bank katamu untuk diulang, plus 2-3 kata baru yang ditandai. Ketuk kata baru untuk menyimpannya ke bank kata dengan arti yang sudah terisi.',
    ],
    [
      'Bank kata milikmu sendiri',
      'Seret kata ke panel samping untuk melihat artinya di dalam teks dan pelafalannya, lalu simpan bersama kalimatnya. Ulang dengan kartu atau dengan mengetik, kata yang sering lupa muncul duluan.',
    ],
    [
      'Pantau kemajuanmu',
      'Kalender belajar 20 minggu, jumlah hari belajar, latihan selesai, kata tersimpan, rentetan harian, dan catatan tentang levelmu membantumu tetap konsisten setiap hari.',
    ],
    [
      '14 topik dan burung hantu pendamping',
      'Dari pekerjaan dan perjalanan sampai keuangan dan sains, atau pilih Acak untuk variasi. Burung hantu 3D kecil berganti warna dan memakai benda berbeda untuk setiap topik.',
    ],
  ],
  stepsTitle: 'Cara kerjanya',
  steps: [
    ['Pilih topik dan level', '14 topik dari pekerjaan dan perjalanan sampai keuangan dan sains, atau pilih Acak. Level dari A2 sampai C1.'],
    ['Membaca atau menulis', 'Setiap latihan hanya beberapa menit. Ketuk kata yang belum kamu tahu untuk langsung melihat artinya.'],
    ['Simpan dan ulangi', 'Kata baru masuk ke bank kata dan muncul lagi di latihan menulis dan pengulangan berikutnya.'],
  ],
  tryReading: 'Coba latihan membaca',
  topicsTitle: 'Latihan bahasa Inggris per topik',
  topicsLead: 'Pilih topik untuk langsung membuka latihan membaca. Setiap teks dilengkapi terjemahan bahasa Indonesia.',
  faqTitle: 'Pertanyaan umum',
  faq: [
    [
      'Apakah English Fun gratis?',
      'Ya, English Fun sepenuhnya gratis. Kamu bisa langsung mulai tanpa akun dengan latihan membaca dan menulis yang tersedia. Masuk untuk menyinkronkan bank kata dan kemajuanmu di semua perangkat serta memakai AI untuk teks baru dan koreksi tulisan.',
    ],
    [
      'Bagaimana cara masuk?',
      'Ketuk Masuk dan pilih akun Google-mu, tanpa perlu membuat kata sandi baru. Bank kata, kemajuan, dan bahasamu tersimpan di akunmu.',
    ],
    ['Cocok untuk level apa?', 'Dari dasar (A2) sampai mahir (C1). Kamu memilih level sebelum setiap latihan dan bisa menggantinya kapan saja.'],
    [
      'Bagaimana cara kerja bank kata?',
      'Saat membaca, ketuk atau seret kata ke panel samping untuk melihat arti dan pelafalannya, lalu simpan. Bank kata punya mode ulangan dengan kartu dan mengetik, dan kata yang belum kamu kuasai muncul lebih dulu.',
    ],
    ['Apakah perlu memasang aplikasi?', 'Tidak. English Fun berjalan di browser, di komputer maupun ponsel.'],
    [
      'Bahasa apa saja yang tersedia?',
      'Arti kata, terjemahan, dan koreksi tersedia dalam bahasa Indonesia, Vietnam, Spanyol, Portugis, Prancis, Jerman, Jepang, Korea, Mandarin, dan Hindi. Kamu memilih bahasa saat membuka aplikasi dan bisa menggantinya kapan saja.',
    ],
  ],
  ctaTitle: 'Mulai latihan membaca pertamamu',
  ctaText: 'Tanpa akun. Pilih topik, baca, dan simpan kata baru hanya dalam beberapa menit.',
  chrome: {
    topics: 'Topik',
    blog: 'Blog',
    faq: 'Tanya jawab',
    mainNav: 'Navigasi utama',
    footerNav: 'Tautan bagian bawah',
    tagline: 'Latihan membaca dan menulis bahasa Inggris, dan bangun bank kata milikmu sendiri.',
    signIn: 'Masuk',
    try: 'Mulai',
    share: 'Bagikan',
    shareTitle: 'Bagikan halaman ini',
    shareHint: 'Kirim ke teman yang juga sedang belajar bahasa Inggris.',
    shareText: 'Latihan membaca dan menulis bahasa Inggris dan bangun bank kata sendiri dengan English Fun:',
    copyLink: 'Salin tautan',
    copied: 'Tersalin',
    more: 'Lainnya',
    language: 'Bahasa',
    close: 'Tutup',
  },
}

const ja: HomeCopy = {
  code: 'ja',
  hreflang: 'ja',
  label: '日本語',
  ogLocale: 'ja_JP',
  suggest: 'このページを日本語で見る',
  title: 'English Fun：テーマ別に英語のリーディング・ライティング・単語を練習',
  description: '大人のための無料の英語学習アプリ。テーマ別の短い英文を読み、英語に訳し、文章の中で新しい単語に出会い、自分の単語帳を作って復習できます。14のテーマと毎日の学習記録つき。',
  appDescription: 'テーマ別に英語のリーディングとライティングを練習し、自分だけの単語帳を作れる大人向けアプリ。説明は日本語。',
  pill: '無料、インストール不要',
  h1: '英語のリーディングとライティングを練習して、自分だけの単語帳を作ろう',
  lead: 'English Fun は1日15分で英語を学べる大人向けアプリです。興味のあるテーマの英文を読んで訳し、文章の中で新しい単語に出会い、保存して復習。連続学習日数が伸びていくのも楽しみに。説明はすべて日本語です。',
  start: '学習を始める',
  runs: 'ブラウザで動くので、パソコンでもスマホでも使えます。',
  heroAlt: 'English Fun のホーム画面：ランダムカードと14のテーマ、相棒のフクロウ、学習カレンダーと連続日数が見える進捗パネル',
  readAlt: 'English Fun のリーディング画面。左に英文、右に単語を調べて保存するパネル',
  featuresTitle: '毎日ひとりで学ぶために必要なものがそろっています',
  features: [
    [
      'テーマ別リーディング',
      'テーマとレベル（A2〜C1）に合った短い英文。自分で訳してから見本と比べられます。音声を聞いて発音の練習も。',
    ],
    [
      'ライティングと翻訳',
      '日本語の短い文章を英語に訳します。AI が採点し、間違いを指摘して、より自然な言い回しを提案します。',
    ],
    [
      '英文の中で新しい単語',
      '新しい英文には単語帳の単語がいくつか入っていて復習でき、さらに2〜3語の新しい単語がハイライトされます。タップすると意味つきで単語帳に追加できます。',
    ],
    [
      '自分だけの単語帳',
      '単語を横のパネルにドラッグすると、その文での意味と発音が表示され、例文ごと保存できます。カードやタイピングで復習でき、忘れやすい単語から出てきます。',
    ],
    [
      '学習の記録',
      '20週間の学習カレンダー、学習日数、練習数、保存した単語数、連続日数、レベルについてのひとことで、毎日のペースを保てます。',
    ],
    [
      '14のテーマと相棒のフクロウ',
      '仕事や旅行からお金や科学まで。気分を変えたいときはランダムも。小さな3Dのフクロウがテーマごとに色を変え、違うアイテムを身につけます。',
    ],
  ],
  stepsTitle: '使い方',
  steps: [
    ['テーマとレベルを選ぶ', '仕事や旅行からお金や科学まで14のテーマ、またはランダム。レベルは A2〜C1。'],
    ['読む、または書く', '1回の練習は数分です。わからない単語はタップするだけで意味がわかります。'],
    ['保存して復習する', '新しい単語は単語帳に入り、その後のライティングや復習で繰り返し出てきます。'],
  ],
  tryReading: 'リーディングを試す',
  topicsTitle: 'テーマ別に英語を練習',
  topicsLead: 'テーマを選ぶとすぐにリーディング練習が始まります。どの英文にも日本語訳がついています。',
  faqTitle: 'よくある質問',
  faq: [
    [
      'English Fun は無料ですか？',
      'はい、English Fun は完全に無料です。アカウントなしでも、用意されたリーディングとライティングの練習をすぐに始められます。ログインすると単語帳と学習記録を端末間で同期でき、AI による新しい英文の作成や添削も使えます。',
    ],
    [
      'ログイン方法は？',
      '「ログイン」をタップして Google アカウントを選ぶだけで、新しいパスワードは不要です。単語帳、学習記録、言語の設定はアカウントに保存されます。',
    ],
    ['どのレベル向けですか？', '初級（A2）から上級（C1）までです。練習ごとにレベルを選べて、いつでも変更できます。'],
    [
      '単語帳はどう使いますか？',
      '英文を読みながら単語をタップするか横のパネルにドラッグすると、意味と発音が表示され、保存できます。カードとタイピングで復習でき、まだ覚えていない単語が優先して出てきます。',
    ],
    ['インストールは必要ですか？', 'いいえ。English Fun はブラウザで動き、パソコンでもスマホでも使えます。'],
    [
      '対応している言語は？',
      '単語の意味、翻訳、添削は日本語、ベトナム語、スペイン語、ポルトガル語、フランス語、ドイツ語、インドネシア語、韓国語、中国語、ヒンディー語に対応しています。言語はアプリを開くときに選べて、いつでも変更できます。',
    ],
  ],
  ctaTitle: '最初のリーディングを始めよう',
  ctaText: 'アカウントは不要です。テーマを選んで読み、数分で新しい単語を保存できます。',
  chrome: {
    topics: 'テーマ',
    blog: 'ブログ',
    faq: 'よくある質問',
    mainNav: 'メインナビゲーション',
    footerNav: 'フッターのリンク',
    tagline: '英語のリーディングとライティングを練習して、自分だけの単語帳を作ろう。',
    signIn: 'ログイン',
    try: '始める',
    share: '共有',
    shareTitle: 'このページを共有',
    shareHint: '英語を勉強している友だちに送りましょう。',
    shareText: 'English Fun で英語のリーディングとライティングを練習して、自分だけの単語帳を作ろう：',
    copyLink: 'リンクをコピー',
    copied: 'コピーしました',
    more: 'その他',
    language: '言語',
    close: '閉じる',
  },
}

const ko: HomeCopy = {
  code: 'ko',
  hreflang: 'ko',
  label: '한국어',
  ogLocale: 'ko_KR',
  suggest: '이 페이지를 한국어로 보기',
  title: 'English Fun: 주제별 영어 읽기, 쓰기, 단어 연습',
  description: '성인을 위한 무료 영어 학습: 주제별 짧은 글을 읽고, 영어로 번역하고, 글 속에서 새 단어를 만나고, 나만의 단어장을 만들어 복습하세요. 14개 주제와 매일의 학습 기록.',
  appDescription: '주제별로 영어 읽기와 쓰기를 연습하고 나만의 단어장을 만드는 성인용 앱. 설명은 한국어로 제공됩니다.',
  pill: '무료, 설치 필요 없음',
  h1: '영어 읽기와 쓰기를 연습하고 나만의 단어장을 만드세요',
  lead: 'English Fun은 성인이 하루 15분씩 영어를 배우도록 돕습니다. 관심 있는 주제의 글을 읽고 번역하고, 글 속에서 새 단어를 만나 저장해 복습하고, 연속 학습 일수가 늘어나는 것을 확인하세요. 설명은 한국어로 제공됩니다.',
  start: '학습 시작하기',
  runs: '브라우저에서 바로 실행되며 컴퓨터와 휴대폰 모두 지원합니다.',
  heroAlt: 'English Fun 홈 화면: 랜덤 카드와 14개 주제, 함께하는 부엉이, 학습 달력과 연속 학습 일수가 있는 진도 패널',
  readAlt: 'English Fun 읽기 화면: 왼쪽에 영어 지문, 오른쪽에 단어를 찾고 저장하는 패널',
  featuresTitle: '매일 혼자 공부하는 데 필요한 모든 것',
  features: [
    [
      '주제별 읽기',
      '주제와 수준(A2~C1)에 맞는 짧은 글. 직접 번역한 뒤 예시 번역과 비교하세요. 글을 들으며 발음도 연습할 수 있습니다.',
    ],
    [
      '쓰기와 번역',
      '짧은 한국어 글을 영어로 번역합니다. AI가 점수를 매기고 실수를 짚어 주며 더 자연스러운 표현을 제안합니다.',
    ],
    [
      '글마다 만나는 새 단어',
      '새 글에는 복습할 단어장 단어 몇 개와 강조 표시된 새 단어 2~3개가 들어 있습니다. 새 단어를 누르면 뜻이 채워진 채로 단어장에 추가됩니다.',
    ],
    [
      '나만의 단어장',
      '단어를 옆 패널로 끌어오면 글 속에서의 뜻과 발음을 보고 문장과 함께 저장할 수 있습니다. 카드나 입력으로 복습하고, 자주 잊는 단어가 먼저 나옵니다.',
    ],
    [
      '학습 진도 확인',
      '20주 학습 달력, 학습한 날, 완료한 연습, 저장한 단어, 연속 학습 일수와 수준에 대한 한마디가 매일 꾸준히 하도록 도와줍니다.',
    ],
    [
      '14개 주제와 함께하는 부엉이',
      '업무와 여행부터 금융과 과학까지, 기분 전환이 필요하면 랜덤를 고르세요. 작은 3D 부엉이가 주제마다 색을 바꾸고 다른 소품을 착용합니다.',
    ],
  ],
  stepsTitle: '이렇게 공부해요',
  steps: [
    ['주제와 수준 고르기', '업무와 여행부터 금융과 과학까지 14개 주제, 또는 랜덤. 수준은 A2부터 C1까지.'],
    ['읽거나 쓰기', '한 번에 몇 분이면 충분합니다. 모르는 단어는 누르기만 하면 뜻을 볼 수 있어요.'],
    ['저장하고 복습하기', '새 단어는 단어장에 들어가고 이후 쓰기와 복습에서 다시 나옵니다.'],
  ],
  tryReading: '읽기 연습 해 보기',
  topicsTitle: '주제별 영어 연습',
  topicsLead: '주제를 고르면 바로 읽기 연습이 열립니다. 모든 글에 한국어 번역이 있습니다.',
  faqTitle: '자주 묻는 질문',
  faq: [
    [
      'English Fun은 무료인가요?',
      '네, English Fun은 완전히 무료입니다. 계정 없이도 기본 제공되는 읽기와 쓰기 연습을 바로 시작할 수 있습니다. 로그인하면 단어장과 학습 진도가 기기 간에 동기화되고, AI로 새 글을 만들고 쓰기 피드백을 받을 수 있습니다.',
    ],
    [
      '어떻게 로그인하나요?',
      '로그인을 누르고 Google 계정을 선택하면 됩니다. 새 비밀번호를 만들 필요가 없습니다. 단어장, 학습 진도, 언어 설정은 계정에 저장됩니다.',
    ],
    ['어떤 수준에 맞나요?', '초급(A2)부터 고급(C1)까지입니다. 연습할 때마다 수준을 고를 수 있고 언제든 바꿀 수 있습니다.'],
    [
      '단어장은 어떻게 쓰나요?',
      '글을 읽다가 단어를 누르거나 옆 패널로 끌어오면 뜻과 발음이 나오고 저장할 수 있습니다. 카드와 타이핑으로 복습하며, 아직 외우지 못한 단어가 먼저 나옵니다.',
    ],
    ['설치해야 하나요?', '아니요. English Fun은 브라우저에서 실행되며 컴퓨터와 휴대폰 모두에서 쓸 수 있습니다.'],
    [
      '어떤 언어를 지원하나요?',
      '단어 뜻, 번역, 첨삭은 한국어, 베트남어, 스페인어, 포르투갈어, 프랑스어, 독일어, 인도네시아어, 일본어, 중국어, 힌디어로 제공됩니다. 앱을 열 때 언어를 고르고 언제든 바꿀 수 있습니다.',
    ],
  ],
  ctaTitle: '첫 읽기 연습을 시작하세요',
  ctaText: '계정은 필요 없습니다. 주제를 고르고, 읽고, 몇 분 만에 새 단어를 저장하세요.',
  chrome: {
    topics: '주제',
    blog: '블로그',
    faq: '자주 묻는 질문',
    mainNav: '주요 메뉴',
    footerNav: '하단 링크',
    tagline: '영어 읽기와 쓰기를 연습하고 나만의 단어장을 만드세요.',
    signIn: '로그인',
    try: '시작하기',
    share: '공유',
    shareTitle: '이 페이지 공유',
    shareHint: '영어를 공부하는 친구에게 보내 보세요.',
    shareText: 'English Fun으로 영어 읽기와 쓰기를 연습하고 나만의 단어장을 만들어 보세요:',
    copyLink: '링크 복사',
    copied: '복사됨',
    more: '더 보기',
    language: '언어',
    close: '닫기',
  },
}

const zh: HomeCopy = {
  code: 'zh',
  hreflang: 'zh-Hans',
  label: '简体中文',
  ogLocale: 'zh_CN',
  suggest: '用简体中文查看此页面',
  title: 'English Fun：按主题练习英语阅读、写作和词汇',
  description: '面向成年人的免费英语学习应用：按主题阅读短文，翻译成英语，在文章中认识新单词，建立自己的单词本随时复习。14个主题，每天记录学习进度。',
  appDescription: '一款面向成年人的应用，按主题练习英语阅读和写作，建立自己的单词本，讲解使用中文。',
  pill: '免费，无需安装',
  h1: '练习英语阅读和写作，建立属于你自己的单词本',
  lead: 'English Fun 帮助成年人每天花15分钟学英语：阅读并翻译你感兴趣的主题短文，在文中认识新单词，保存下来复习，看着连续学习天数不断增长。所有讲解都用中文。',
  start: '开始学习',
  runs: '在浏览器中运行，电脑和手机都能用。',
  heroAlt: 'English Fun 首页：随机卡片和14个主题、陪伴学习的猫头鹰，以及带学习日历和连续天数的进度面板',
  readAlt: 'English Fun 阅读界面：左边是英语短文，右边是查词和保存生词的面板',
  featuresTitle: '每天自学所需的一切',
  features: [
    [
      '按主题阅读',
      '符合你的主题和水平（A2 到 C1）的短文。先写下自己的翻译，再与参考译文对比。还可以听朗读练习发音。',
    ],
    [
      '写作与翻译',
      '把一段中文短文翻译成英语。AI 会打分、指出错误，并建议更自然的表达。',
    ],
    [
      '每篇短文都有新单词',
      '每篇新短文会融入几个单词本里的词供你复习，并加入2到3个高亮的新单词。点一下新单词，就能连同释义加入单词本。',
    ],
    [
      '你自己的单词本',
      '把单词拖到旁边的面板，查看它在文中的意思和发音，并连同例句一起保存。用卡片或拼写来复习，容易忘的词优先出现。',
    ],
    [
      '跟踪学习进度',
      '20周学习日历、学习天数、完成练习数、已保存单词数、连续天数和对你水平的点评，帮助你每天保持节奏。',
    ],
    [
      '14个主题和猫头鹰伙伴',
      '从工作、旅行到理财、科学，想换换口味就选随机。一只小小的3D猫头鹰会随主题变换颜色，并戴上不同的小物件。',
    ],
  ],
  stepsTitle: '怎么学？',
  steps: [
    ['选择主题和水平', '从工作、旅行到理财、科学共14个主题，或选择随机。水平从 A2 到 C1。'],
    ['阅读或写作', '每次练习只需几分钟。遇到生词点一下就能看到意思。'],
    ['保存并复习生词', '生词会进入单词本，并在之后的写作和复习中反复出现。'],
  ],
  tryReading: '试试阅读练习',
  topicsTitle: '按主题练习英语',
  topicsLead: '选择一个主题即可马上开始阅读练习。每篇短文都配有中文译文。',
  faqTitle: '常见问题',
  faq: [
    [
      'English Fun 免费吗？',
      '是的，English Fun 完全免费。无需账号即可马上使用内置的阅读和写作练习。登录后，单词本和学习进度会在设备之间同步，还可以用 AI 生成新短文和批改写作。',
    ],
    [
      '如何登录？',
      '点击“登录”并选择你的 Google 账号即可，无需创建新密码。你的单词本、学习进度和语言设置都会保存在账号中。',
    ],
    ['适合什么水平？', '从初级（A2）到高级（C1）。每次练习前都可以选择水平，随时可以更改。'],
    [
      '单词本怎么用？',
      '阅读时点击单词或把它拖到旁边的面板，就能看到释义和发音并保存。单词本支持卡片和拼写复习，还没记住的词会优先出现。',
    ],
    ['需要安装吗？', '不需要。English Fun 在浏览器中运行，电脑和手机都能用。'],
    [
      '支持哪些语言？',
      '单词释义、译文和批改支持中文、越南语、西班牙语、葡萄牙语、法语、德语、印尼语、日语、韩语和印地语。打开应用时选择你的语言，之后随时可以更改。',
    ],
  ],
  ctaTitle: '开始你的第一次阅读练习',
  ctaText: '无需账号。选一个主题，阅读，几分钟就能保存新单词。',
  chrome: {
    topics: '主题',
    blog: '博客',
    faq: '常见问题',
    mainNav: '主导航',
    footerNav: '页脚链接',
    tagline: '练习英语阅读和写作，建立属于你自己的单词本。',
    signIn: '登录',
    try: '开始学习',
    share: '分享',
    shareTitle: '分享此页面',
    shareHint: '发给同样在学英语的朋友。',
    shareText: '用 English Fun 练习英语阅读和写作，建立自己的单词本：',
    copyLink: '复制链接',
    copied: '已复制',
    more: '更多',
    language: '语言',
    close: '关闭',
  },
}

const hi: HomeCopy = {
  code: 'hi',
  hreflang: 'hi',
  label: 'हिन्दी',
  ogLocale: 'hi_IN',
  suggest: 'यह पेज हिन्दी में देखें',
  title: 'English Fun: विषय के अनुसार अंग्रेज़ी पढ़ना, लिखना और शब्दावली सीखें',
  description: 'वयस्कों के लिए मुफ़्त में अंग्रेज़ी सीखें: विषय के अनुसार छोटे पाठ पढ़ें, अंग्रेज़ी में अनुवाद करें, हर पाठ में नए शब्द जानें और दोहराने के लिए अपना शब्द-कोश बनाएँ। 14 विषय और रोज़ की प्रगति का हिसाब।',
  appDescription: 'वयस्कों के लिए एक ऐप, जिसमें विषय के अनुसार अंग्रेज़ी पढ़ने-लिखने का अभ्यास करें और अपना शब्द-कोश बनाएँ, हिन्दी में समझाया गया।',
  pill: 'मुफ़्त, कुछ इंस्टॉल नहीं करना',
  h1: 'अंग्रेज़ी पढ़ने और लिखने का अभ्यास करें, और अपना शब्द-कोश बनाएँ',
  lead: 'English Fun वयस्कों को रोज़ 15 मिनट में अंग्रेज़ी सीखने में मदद करता है: अपनी पसंद के विषयों पर पाठ पढ़ें और अनुवाद करें, पाठ में ही नए शब्द जानें, उन्हें दोहराने के लिए सहेजें और अपनी रोज़ की लगातार सीखने की लड़ी बढ़ती देखें। समझाइश हिन्दी में मिलती है।',
  start: 'सीखना शुरू करें',
  runs: 'ब्राउज़र में चलता है, कंप्यूटर और फ़ोन दोनों पर।',
  heroAlt: 'English Fun की होम स्क्रीन: \'कोई भी\' कार्ड और 14 विषय, साथ देने वाला उल्लू, और अभ्यास कैलेंडर व लगातार दिनों वाला प्रगति पैनल',
  readAlt: 'English Fun की पढ़ने वाली स्क्रीन: बाईं ओर अंग्रेज़ी पाठ, दाईं ओर नए शब्द देखने और सहेजने का पैनल',
  featuresTitle: 'रोज़ खुद पढ़ाई करने के लिए ज़रूरी सब कुछ',
  features: [
    [
      'विषय के अनुसार पढ़ना',
      'आपके विषय और स्तर (A2 से C1) के हिसाब से छोटे पाठ। अपना अनुवाद लिखें, फिर नमूने से मिलाएँ। उच्चारण के अभ्यास के लिए पाठ सुनें।',
    ],
    [
      'लिखना और अनुवाद',
      'हिन्दी के छोटे पाठ का अंग्रेज़ी में अनुवाद करें। AI अंक देता है, गलतियाँ बताता है और ज़्यादा स्वाभाविक वाक्य सुझाता है।',
    ],
    [
      'हर पाठ में नए शब्द',
      'हर नए पाठ में दोहराने के लिए आपके शब्द-कोश के कुछ शब्द होते हैं, साथ ही 2-3 हाइलाइट किए गए नए शब्द। किसी नए शब्द पर टैप करें और वह अर्थ के साथ आपके शब्द-कोश में जुड़ जाएगा।',
    ],
    [
      'आपका अपना शब्द-कोश',
      'किसी शब्द को बगल के पैनल में खींचें, पाठ में उसका अर्थ और उच्चारण देखें, और उसे वाक्य के साथ सहेजें। कार्ड या टाइप करके दोहराएँ, भूले हुए शब्द पहले आते हैं।',
    ],
    [
      'अपनी प्रगति देखें',
      '20 हफ़्तों का अभ्यास कैलेंडर, पढ़ाई के दिन, किए गए अभ्यास, सहेजे गए शब्द, लगातार दिनों की लड़ी और आपके स्तर पर टिप्पणी, रोज़ लगे रहने में मदद करते हैं।',
    ],
    [
      '14 विषय और साथी उल्लू',
      'काम और यात्रा से लेकर पैसे और विज्ञान तक, या बदलाव के लिए \'कोई भी\' चुनें। एक छोटा 3D उल्लू हर विषय के साथ रंग बदलता है और अलग चीज़ पहनता है।',
    ],
  ],
  stepsTitle: 'कैसे सीखें?',
  steps: [
    ['विषय और स्तर चुनें', 'काम और यात्रा से लेकर पैसे और विज्ञान तक 14 विषय, या \'कोई भी\' चुनें। स्तर A2 से C1 तक।'],
    ['पढ़ें या लिखें', 'हर अभ्यास बस कुछ मिनट का है। किसी अनजान शब्द पर टैप करें और तुरंत अर्थ देखें।'],
    ['सहेजें और दोहराएँ', 'नए शब्द आपके शब्द-कोश में जाते हैं और आगे के लिखने और दोहराने के अभ्यास में फिर आते हैं।'],
  ],
  tryReading: 'पढ़ने का अभ्यास आज़माएँ',
  topicsTitle: 'विषय के अनुसार अंग्रेज़ी का अभ्यास',
  topicsLead: 'कोई विषय चुनें और तुरंत पढ़ने का अभ्यास शुरू करें। हर पाठ के साथ हिन्दी अनुवाद है।',
  faqTitle: 'अक्सर पूछे जाने वाले सवाल',
  faq: [
    [
      'क्या English Fun मुफ़्त है?',
      'हाँ, English Fun पूरी तरह मुफ़्त है। आप बिना अकाउंट के पहले से दिए गए पढ़ने और लिखने के अभ्यास तुरंत शुरू कर सकते हैं। साइन इन करने पर आपका शब्द-कोश और प्रगति सभी डिवाइस पर सिंक होते हैं और आप नए पाठ और लेखन की जाँच के लिए AI का इस्तेमाल कर सकते हैं।',
    ],
    [
      'साइन इन कैसे करें?',
      'साइन इन पर टैप करें और अपना Google अकाउंट चुनें, नया पासवर्ड बनाने की ज़रूरत नहीं। आपका शब्द-कोश, प्रगति और भाषा आपके अकाउंट में सहेजे जाते हैं।',
    ],
    ['यह किस स्तर के लिए है?', 'शुरुआती (A2) से उन्नत (C1) तक। हर अभ्यास से पहले आप स्तर चुनते हैं और कभी भी बदल सकते हैं।'],
    [
      'शब्द-कोश कैसे काम करता है?',
      'पढ़ते समय किसी शब्द पर टैप करें या उसे बगल के पैनल में खींचें, उसका अर्थ और उच्चारण देखें और सहेजें। शब्द-कोश में कार्ड और टाइपिंग से दोहराने की सुविधा है, और जो शब्द अभी याद नहीं हुए वे पहले आते हैं।',
    ],
    ['क्या कुछ इंस्टॉल करना होगा?', 'नहीं। English Fun ब्राउज़र में चलता है, कंप्यूटर और फ़ोन दोनों पर।'],
    [
      'कौन-कौन सी भाषाएँ उपलब्ध हैं?',
      'शब्दों के अर्थ, अनुवाद और सुझाव हिन्दी, वियतनामी, स्पैनिश, पुर्तगाली, फ़्रेंच, जर्मन, इंडोनेशियाई, जापानी, कोरियाई और चीनी में मिलते हैं। ऐप खोलते समय अपनी भाषा चुनें और कभी भी बदलें।',
    ],
  ],
  ctaTitle: 'अपना पहला पढ़ने का अभ्यास शुरू करें',
  ctaText: 'अकाउंट की ज़रूरत नहीं। विषय चुनें, पढ़ें और कुछ ही मिनटों में नए शब्द सहेजें।',
  chrome: {
    topics: 'विषय',
    blog: 'ब्लॉग',
    faq: 'सवाल-जवाब',
    mainNav: 'मुख्य नेविगेशन',
    footerNav: 'फ़ुटर लिंक',
    tagline: 'अंग्रेज़ी पढ़ने और लिखने का अभ्यास करें, और अपना शब्द-कोश बनाएँ।',
    signIn: 'साइन इन',
    try: 'शुरू करें',
    share: 'शेयर करें',
    shareTitle: 'यह पेज शेयर करें',
    shareHint: 'उन दोस्तों को भेजें जो अंग्रेज़ी सीख रहे हैं।',
    shareText: 'English Fun के साथ अंग्रेज़ी पढ़ने और लिखने का अभ्यास करें और अपना शब्द-कोश बनाएँ:',
    copyLink: 'लिंक कॉपी करें',
    copied: 'कॉपी हो गया',
    more: 'और',
    language: 'भाषा',
    close: 'बंद करें',
  },
}

/** Vietnamese first (the original site at "/"), then English, then the app's language order. */
export const HOMES: HomeCopy[] = [vi, en, es, pt, fr, de, id, ja, ko, zh, hi]

export const VI = vi

/** Address of a language's home page. */
export const homePath = (h: HomeCopy) => (h.code === 'vi' ? '/' : `/${h.code}/`)

/** The app in guest mode, opened in this language. English has no app language, so the app asks. */
export const tryUrl = (h: HomeCopy) => (h.code === 'en' ? '/app/?guest=1' : `/app/?guest=1&lang=${h.code}`)
