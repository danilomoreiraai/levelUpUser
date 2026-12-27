import type { Entry, Portfolio, Rule } from "./portfolio.js";

const l = (pt: string, en = pt) => ({ pt, en });
function entry(
  id: string,
  title: Entry["title"],
  description: Entry["description"],
  icon: string,
  tags: string[] = [],
  extra: Partial<Entry> = {},
): Entry {
  return { id, title, description, icon, tags, ...extra };
}
function skill(id: string, name: string, pt: string, en: string, category: string) {
  return entry(id, l(name), l(pt, en), id, [name, category]);
}
function profile(id: string, name: string, url: string, pt: string, en: string) {
  return entry(id, l(name), l(pt, en), id, [], { url });
}
function rule(id: string, phrases: string[], replies: string[], suggestions: string[] = []): Rule {
  const variants = (values: string[]) => ({
    pt: values[0]?.split("|") ?? [],
    en: values[1]?.split("|") ?? [],
  });
  return {
    id,
    phrases: variants(phrases),
    replies: variants(replies),
    suggestions: variants(suggestions),
  };
}
const shortcuts = [
  entry(
    "projects",
    l("Projetos", "Projects"),
    l("Quais projetos vocês desenvolveram?", "What projects have you built?"),
    "projects",
  ),
  entry(
    "skills",
    l("Skills"),
    l("Quais tecnologias vocês usam?", "Which technologies do you use?"),
    "skills",
  ),
  entry(
    "services",
    l("Serviços", "Services"),
    l("Quais serviços vocês oferecem?", "What services do you offer?"),
    "services",
  ),
  entry(
    "contacts",
    l("Contato", "Contact"),
    l("Como falo com o Danilo?", "How do I contact Danilo?"),
    "contacts",
  ),
  entry(
    "socials",
    l("Redes sociais", "Socials"),
    l("Onde acompanho vocês nas redes sociais?", "Where can I follow you on social media?"),
    "socials",
  ),
  entry(
    "about",
    l("Sobre", "About"),
    l("Quem está por trás da LevelUp User?", "Who is behind LevelUp User?"),
    "about",
  ),
  entry(
    "surprise",
    l("Surpreenda-me", "Surprise me"),
    l("Me mostre um projeto", "Show me a project"),
    "surprise",
  ),
];

export const initialPortfolio: Portfolio = {
  brand: "LevelUp User",
  owner: "Danilo Moreira",
  portrait: "",
  greeting: l("{period}! Somos a", "{period} from"),
  intro: l("O que você quer construir com a gente?", "What would you like to build together?"),
  bio: l(
    "Danilo Moreira é bacharel em Ciência da Computação pela FMU e criador da LevelUp User. Aqui ele reúne produtos digitais, sites e ferramentas que desenvolve, da primeira ideia à publicação.",
    "Danilo Moreira holds a BSc in Computer Science from FMU and created LevelUp User. Here he shares the digital products, websites and tools he builds, from the first idea to launch.",
  ),
  projects: [
    entry(
      "levelup",
      l("LevelUp User"),
      l(
        "Um portfólio interativo para explorar projetos, descobrir tecnologias e conversar sobre uma ideia.",
        "An interactive portfolio for exploring projects, discovering technology and discussing your next idea.",
      ),
      "home",
      ["React", "TypeScript", "Vite", "Tailwind CSS", "React Router", "Sentry"],
      { url: "https://levelupuser.com", status: "live" },
    ),
    entry(
      "skip",
      l("Skip The Trip"),
      l(
        "App para consultar e informar a disponibilidade de banheiros em tempo real. Desenvolvi, testei e entreguei o projeto em produção interna na Apple. Outra equipe assumiu a manutenção.",
        "A web app for checking and reporting restroom availability in real time. I built, tested and deployed it internally at Apple. Another team now maintains it.",
      ),
      "trip",
      ["Mobile", "Real-time", "Accessibility", "React", "TypeScript"],
      { status: "live" },
    ),
    entry(
      "astro",
      l("Juliana Manduca"),
      l(
        "Site de consultas astrológicas com uma área interativa em desenvolvimento. O Céu em Você reúne o Oráculo das Deusas e as leituras simbólicas do Altar dos Ciclos.",
        "An astrology consultation website with an interactive space in development. O Céu em Você brings together the Oráculo das Deusas and symbolic readings from the Altar dos Ciclos.",
      ),
      "moon",
      ["React", "Vite", "SEO"],
      { url: "https://julianamanduca.com.br", status: "active" },
    ),
    entry(
      "treino",
      l("O Meu Treino"),
      l(
        "Ideia pausada de um aplicativo para planejar treinos semanais e acompanhar a evolução pessoal.",
        "A paused app concept for planning weekly workouts and tracking personal progress.",
      ),
      "fitness",
      ["Fitness", "Product Concept", "UX", "Planning"],
      { status: "planned" },
    ),
    entry(
      "rental",
      l("Fast Rental"),
      l(
        "Uma proposta de marketplace para simplificar a busca, a reserva e a gestão de aluguéis.",
        "A rental marketplace concept designed to simplify discovery, booking and management.",
      ),
      "car",
      ["Rental", "Marketplace", "Product Concept", "Workflow"],
      { status: "planned" },
    ),
    entry(
      "tenet",
      l("TENET MMO (Mythology Multiverse Online)"),
      l(
        "RPG de ação isométrico para navegador. No protótipo, o jogador alterna posturas de combate com espada, coleta itens e organiza o inventário.",
        "An isometric action RPG for the browser. In the prototype, players switch sword-fighting stances, collect items and manage their inventory.",
      ),
      "globe",
      ["TypeScript", "Canvas 2D", "RPG"],
      { status: "active" },
    ),
  ],
  skills: [
    skill(
      "react",
      "React",
      "Interfaces interativas baseadas em componentes reutilizáveis.",
      "Interactive interfaces built with reusable components.",
      "Frontend",
    ),
    skill(
      "typescript",
      "TypeScript",
      "Tipos para conectar dados e interfaces com segurança.",
      "Typed contracts between data and user interfaces.",
      "Frontend",
    ),
    skill(
      "vite",
      "Vite",
      "Ferramentas de desenvolvimento e builds otimizados para a web.",
      "Development tooling and optimized builds for the web.",
      "Tooling",
    ),
    skill(
      "tailwind",
      "Tailwind CSS",
      "Layouts responsivos e estilos consistentes em todos os dispositivos.",
      "Responsive layouts and consistent styling across devices.",
      "Design",
    ),
    skill(
      "router",
      "React Router",
      "Navegação, rotas e transições em aplicações React.",
      "Navigation, routes and transitions within React apps.",
      "Frontend",
    ),
    skill(
      "sentry",
      "Sentry",
      "Monitoramento de erros e desempenho em produção.",
      "Production error reporting and performance monitoring.",
      "Tooling",
    ),
  ],
  services: [
    entry(
      "linkPage",
      l("Página de links", "Personalized Link Page"),
      l(
        "Sua marca, seus serviços e suas redes em uma página personalizada.",
        "A custom page for your brand, bringing links, services and social profiles together.",
      ),
      "link",
      [],
      { status: "live" },
    ),
    entry(
      "urlShortener",
      l("Encurtador de URL", "URL Shortener"),
      l(
        "Crie e gerencie links curtos e fáceis de compartilhar.",
        "Create compact, shareable links that are easy to manage and remember.",
      ),
      "globe",
      [],
      { status: "planned" },
    ),
    entry(
      "qrCode",
      l("Gerador de QR Code", "QR Code Generator"),
      l(
        "Transforme links e textos em códigos QR para baixar.",
        "Turn links and text into downloadable QR codes in a few simple steps.",
      ),
      "qr",
      [],
      { status: "planned" },
    ),
  ],
  contacts: [
    profile(
      "linkedin",
      "LinkedIn",
      "https://www.linkedin.com/in/danilomoreiraai/",
      "Projetos, parcerias e contato profissional.",
      "Projects, partnerships and professional inquiries.",
    ),
    profile(
      "instagram",
      "Instagram",
      "https://www.instagram.com/danilomoreiraai",
      "Bastidores de projetos e novidades.",
      "Project updates and behind the scenes.",
    ),
    profile(
      "github",
      "GitHub",
      "https://github.com/danilomoreiraai",
      "Código e repositórios públicos.",
      "Code and public repositories.",
    ),
    profile(
      "youtube",
      "YouTube",
      "https://www.youtube.com/@danilomoreiraai",
      "Vídeos e demonstrações.",
      "Videos and demos.",
    ),
    profile(
      "tiktok",
      "TikTok",
      "https://www.tiktok.com/@danilomoreiraai",
      "Vídeos curtos de Danilo.",
      "Short videos by Danilo.",
    ),
    profile(
      "x",
      "X",
      "https://x.com/danilomoreiraai",
      "Publicações e conversas.",
      "Posts and conversations.",
    ),
  ],
  shortcuts,
  guides: [
    entry(
      "live",
      l("Conheça as entregas", "Explore shipped work"),
      l("Quais projetos já foram entregues?", "Which projects have already shipped?"),
      "surprise",
      ["projects"],
    ),
    entry(
      "stack",
      l("Explore a stack", "Discover the stack"),
      l("Quais projetos usam React?", "Which projects use React?"),
      "skills",
      ["skills"],
    ),
    entry(
      "brief",
      l("Prepare um briefing", "Plan a new project"),
      l("Quero montar um briefing", "Help me write a project brief"),
      "brief",
      ["contacts"],
    ),
    entry(
      "active",
      l("Em desenvolvimento", "In development"),
      l("No que vocês estão trabalhando?", "What are you working on?"),
      "projects",
      ["projects"],
    ),
    entry(
      "contact",
      l("Fale com o Danilo", "Talk to Danilo"),
      l("Como entrar em contato?", "How can I get in touch?"),
      "contacts",
      ["contacts"],
    ),
    entry(
      "team",
      l("Sobre a marca", "Meet the brand"),
      l("Quem criou a LevelUp User?", "Who created LevelUp User?"),
      "about",
      ["about"],
    ),
  ],
  rules: [
    rule(
      "projects",
      [
        "projeto|projetos|portfólio|apps|aplicativos|trabalhos|cases|já fizeram|já fez|exemplos de trabalho|surpreenda-me",
        "projects|portfolio|apps|work|case studies|have you built|have you made|surprise me",
      ],
      [
        "Aqui estão os projetos da nossa seleção.|Estes são os trabalhos que encontrei.",
        "Here are the projects in our collection.|Here's what I found in our portfolio.",
      ],
      ["Só os entregues|Quais usam React?", "Only shipped projects|Which use React?"],
    ),
    rule(
      "skills",
      [
        "competências|habilidades|tecnologias|skills|stack|linguagens|ferramentas|conhecimentos",
        "skills|technologies|stack|expertise|programming languages|tools|work with|tech stack",
      ],
      [
        "Estas são as tecnologias usadas nos nossos projetos.",
        "These are the technologies behind our projects.",
      ],
      ["Quais usam TypeScript?", "Which ones use TypeScript?"],
    ),
    rule(
      "contacts",
      [
        "contato|falar com|entrar em contato|falo com|contratar|conversar com|encontrar o Danilo|mandar mensagem|mando uma mensagem|whatsapp|telefone|email|e-mail|parceria",
        "contact|get in touch|reach out|hire|talk to|reach you|send you a message|can we chat|whatsapp|phone number|email|partnership",
      ],
      [
        "Para conversar com o Danilo sobre um projeto, recomendo o LinkedIn.",
        "LinkedIn is the best place to talk to Danilo about your project.",
      ],
      ["Montar um briefing|Redes sociais", "Create a brief|Social media"],
    ),
    rule(
      "socials",
      [
        "redes sociais|redes|perfis|seguir|acompanho|acompanhar|twitter",
        "social media|socials|profiles|follow|social networks|post updates|twitter",
      ],
      ["Você encontra o Danilo nestas redes.", "Here's where you can follow Danilo."],
    ),
    rule(
      "services",
      ["serviços|soluções|oferecem|oferece", "services|solutions|offer"],
      ["Veja o que oferecemos e o que está a caminho.", "Explore our services and upcoming tools."],
    ),
    rule(
      "about",
      [
        "quem é o Danilo|quem é Danilo|quem é você|quem é a LevelUp User|quem são vocês|quem criou|sobre vocês|sobre você|por trás|sobre o Danilo|sobre Danilo|biografia|o que o Danilo faz|o que ele faz|qual sua profissão|qual sua área|o que você faz|quem é ele|apresentação do Danilo|me fale do Danilo|danilo moreira",
        "who is Danilo|who are you|who created|about you|about yourself|your background|behind LevelUp User|about Danilo|biography|what does Danilo do|what do you do for a living|what does he do|what do you do|introduce yourself|tell me about him",
      ],
      [
        "O trabalho dele combina qualidade de dados para IA, testes de software e desenvolvimento web.",
        "His work brings together AI data quality, software testing and web development.",
      ],
      [
        "O que ele fazia na Apple?|Carreira do Danilo|Quais são as certificações dele?|Curiosidade sobre o Danilo|Fora do trabalho",
        "What did he do at Apple?|Danilo's career|What certifications does he have?|A fun fact about Danilo|Outside work",
      ],
    ),
    rule(
      "apple",
      [
        "Apple|Siri|Apple Intelligence|AIML Data Analyst|IA|inteligência artificial|dados de IA|experiência com IA|trabalhou com IA|machine learning|aprendizado de máquina",
        "Apple|Siri|Apple Intelligence|AIML Data Analyst|AI|artificial intelligence|AI experience|AI data|machine learning|work with AI|experience with AI",
      ],
      [
        "Danilo foi AIML Data Analyst na Apple, em Cork. Ele testou recursos de Siri e Apple Intelligence em dispositivos Apple. Um pedido pode ser transcrito corretamente e ainda assim ser mal interpretado. Ele comparava a resposta com o pedido original e avaliava fatores como intenção, vocabulário regional e contexto.",
        "Danilo was an AIML Data Analyst at Apple in Cork. He tested Siri and Apple Intelligence features on Apple devices. A request can be transcribed accurately and still be misunderstood. His work involved comparing the response with the original request and assessing intent, regional vocabulary and context.",
      ],
      [
        "O que ele fazia antes da Apple?|Quais são as qualificações dele?",
        "What did he do before Apple?|What are his qualifications?",
      ],
    ),
    rule(
      "career",
      [
        "carreira|trajetória|percurso profissional|experiência|experiências|onde trabalhou|onde ele trabalhou|empresas|liderança|gestão de equipes|coordenação de equipes|cargos anteriores|histórico profissional|experiência profissional|experiência do Danilo|experiência dele|antes da Apple|DataForce|TransPerfect|Editora Moderna",
        "career|career path|experience|leadership|team management|previous roles|companies|where have you worked|where did you work|professional background|work history|work experience|professional experience|his experience|before Apple|DataForce|TransPerfect|Editora Moderna",
      ],
      [
        "Danilo trabalhou com qualidade de dados de IA na Apple, em Cork. Antes disso, atuou na DataForce by TransPerfect com anotação e controle de qualidade para reconhecimento de fala e assistentes virtuais. Na Editora Moderna, coordenou equipes e fornecedores para entregar sites e ferramentas educacionais, incluindo recursos para o PNLD. Também tem experiência em operações de TI, monitoramento de redes e triagem de incidentes.",
        "Danilo worked on AI data quality at Apple in Cork. Before that, he worked at DataForce by TransPerfect on annotation and quality assurance for speech recognition and virtual assistants. At Editora Moderna, he coordinated teams and vendors to deliver websites and educational tools, including resources for Brazil’s national textbook programme. He also has experience in IT operations, network monitoring and incident triage.",
      ],
      [
        "Quais são as qualificações dele?|Qual é a formação dele?",
        "What are his qualifications?|What is his educational background?",
      ],
    ),
    rule(
      "qualifications",
      [
        "qualificações|competências do Danilo|habilidades do Danilo|habilidades dele|diferencial|especialidade|pontos fortes|QA|qualidade de software|testes automatizados|testes|infraestrutura|suporte técnico|Git|automação|banco de dados|bancos de dados|já fez automação de testes|testes de software|automação de testes|DevOps|Docker|Grafana|SQL|PostgreSQL|Playwright|GitHub Actions|Vitest|Linux|Bash|Active Directory|CI/CD",
        "qualifications|Danilo's skills|his skills|what sets you apart|technical strengths|QA|strengths|testing|automated tests|quality assurance|Git|IT support|database|databases|software testing|test automation|DevOps|Docker|Grafana|SQL|PostgreSQL|Playwright|GitHub Actions|Vitest|Linux|Bash|Active Directory|CI/CD",
      ],
      [
        "Danilo combina avaliação de dados de IA, testes de software e operações de TI. No Skip The Trip, usou TypeScript, Vitest e PostgreSQL para testar relatórios simultâneos, reenvios e registros expirados. Também configurou deploys com Docker, painéis no Grafana e verificações de restauração de backups. Na LevelUp User, usa Git, GitHub Actions e Playwright para automatizar testes e verificar a navegação. Sua experiência em TI inclui SQL, Linux, Bash e Active Directory.",
        "Danilo combines AI data evaluation, software testing and IT operations. On Skip The Trip, he used TypeScript, Vitest and PostgreSQL to test simultaneous reports, retries and expired records. He also set up Docker deployments, Grafana dashboards and backup restoration checks. On LevelUp User, he uses Git, GitHub Actions and Playwright to automate tests and verify navigation. His IT background includes SQL, Linux, Bash and Active Directory.",
      ],
      [
        "Quais são as certificações dele?|Skip The Trip",
        "What certifications does he have?|Skip The Trip",
      ],
    ),
    rule(
      "credentials",
      [
        "formação|faculdade|diploma|onde estudou|onde você estudou|onde ele estudou|ciência da computação|cursos|universidade|FMU|qual curso|Coursera|graduação|certificação|certificações|certificados|certificado|Rocketseat|Google AI Professional Certificate|o que ele estudou",
        "educational background|education|degree|courses|where did you study|university|computer science|college|Coursera|FMU|certification|certifications|certificates|Rocketseat|Google AI Professional Certificate|what did he study",
      ],
      [
        "Danilo tem bacharelado em Ciência da Computação pela FMU. Concluiu uma formação de 360 horas na Rocketseat em desenvolvimento web full stack, DevOps e IA, além do Google AI Professional Certificate, pela Coursera.",
        "Danilo has a BSc in Computer Science from FMU. He completed a 360-hour Rocketseat programme in full-stack web development, DevOps and AI, as well as the Google AI Professional Certificate through Coursera.",
      ],
      [
        "Carreira do Danilo|Quais idiomas ele fala?",
        "Danilo's career|What languages does he speak?",
      ],
    ),
    rule(
      "languages",
      [
        "fala espanhol|idiomas|idioma|línguas|nível de inglês|inglês fluente|língua materna|fala inglês|fala português",
        "spoken languages|speak Spanish|languages|fluent in English|English level|first language|speak English|speak Portuguese",
      ],
      [
        "O idioma nativo do Danilo é o português brasileiro, e ele fala inglês fluentemente.",
        "Danilo is a native Brazilian Portuguese speaker and speaks fluent English.",
      ],
      ["Fora do trabalho", "Outside work"],
    ),
    rule(
      "personal",
      [
        "fora do trabalho|tempo livre|lado pessoal|hobby|hobbies|interesses|do que ele gosta|viagens",
        "outside work|outside of work|free time|personal interests|hobby|hobbies|interests|what does he enjoy|travel photos",
      ],
      [
        "Nas redes, Danilo compartilha registros de viagens e passeios, de castelos em Cork a ruas e paisagens na Dinamarca. Ele também publica em português sobre ferramentas de IA. Em um vídeo sobre o Ontology Anything, explica como conectar informações espalhadas em PDFs, imagens, áudios e vídeos.",
        "On social media, Danilo shares photos from trips and days out, from castles in Cork to streets and landscapes in Denmark. He also posts about AI tools in Portuguese. In one video about Ontology Anything, he explains how it connects information across PDFs, images, audio and video.",
      ],
      [
        "Curiosidade sobre o Danilo|Tem Instagram?|O que ele fazia na Apple?",
        "A fun fact about Danilo|What's your Instagram?|What did he do at Apple?",
      ],
    ),
    rule(
      "curiosity",
      [
        "curiosidade sobre o Danilo|curiosidade sobre Danilo|curiosidade sobre você|curiosidade|formação fora da tecnologia|qualificações fora de tecnologia|educação física|pós-graduação|MBA|fisiologia do exercício|prescrição do treinamento",
        "a fun fact about Danilo|fun fact|something surprising about Danilo|education outside tech|qualifications outside tech|physical education|postgraduate qualification|postgraduate studies|MBA|exercise physiology|training prescription",
      ],
      [
        "Além de Ciência da Computação, Danilo é bacharel em Educação Física pela FMU, com graduação concluída em 2023. Em 2025, concluiu o MBA em Fisiologia do Exercício e Prescrição do Treinamento pelo Centro Universitário de Tecnologia de Curitiba (UniFatec), uma pós-graduação lato sensu de 360 horas. O curso incluiu avaliação de força, fisiologia neuromuscular e prescrição de treino para corrida.",
        "Danilo holds a bachelor’s degree in Physical Education from FMU, completed in 2023, alongside his Computer Science degree. In 2025, he completed a 360-hour postgraduate MBA in Exercise Physiology and Training Prescription at Centro Universitário de Tecnologia de Curitiba (UniFatec). The programme covered strength assessment, neuromuscular physiology and running training prescription.",
      ],
      ["Fora do trabalho|Carreira do Danilo", "Outside work|Danilo's career"],
    ),
    rule(
      "current",
      [
        "tá trabalhando|está trabalhando atualmente|onde trabalha|onde ele trabalha|onde o Danilo trabalha|onde você trabalha|trabalha onde|emprego|emprego atual|cargo atual|trabalha hoje|trabalha atualmente|ainda trabalha na Apple|ainda está na Apple|ainda está trabalhando na Apple|qual é o cargo dele",
        "where do you work|are you employed|where does he work|where does Danilo work|current employer|current job|current role|still at Apple|still work at Apple|still works at Apple|what is his role",
      ],
      [
        "Danilo encerrou sua passagem pela Apple, onde trabalhou com Siri e Apple Intelligence. O portfólio não informa um emprego atual.",
        "Danilo left Apple after working on Siri and Apple Intelligence. His current employer is not listed here.",
      ],
      ["LinkedIn|Carreira do Danilo", "LinkedIn|Danilo's career"],
    ),
    rule(
      "location",
      [
        "onde mora|onde você mora|onde ele mora|onde o Danilo mora|onde fica|localização|em que cidade|qual cidade|Cork",
        "where are you based|where is he based|where is Danilo based|where do you live|where does he live|location|which city|Cork",
      ],
      [
        "Danilo trabalhou em Cork, na Irlanda. Para confirmar onde ele está hoje ou combinar um encontro, fale com ele pelo LinkedIn.",
        "Danilo worked in Cork, Ireland. For his current location or an in-person meeting, contact him on LinkedIn.",
      ],
      ["LinkedIn|Carreira do Danilo", "LinkedIn|Danilo's career"],
    ),
    rule(
      "availability",
      [
        "quanto cobra|preço|valor do projeto|aceita trabalho|disponível|disponibilidade|freelance|freelancer|freela|freelas|remoto|remota|vaga|oportunidade|oportunidades|proposta de trabalho|buscando emprego|aceita projetos|pretensão salarial|valor hora",
        "what are your rates|pricing|how much do you charge|available|availability|freelance|freelancer|remote|open to work|open to opportunities|open to new opportunities|job offer|looking for work|taking on clients|hourly rate|salary expectations",
      ],
      [
        "Para confirmar disponibilidade e condições, envie ao Danilo pelo LinkedIn o escopo, o prazo e se o trabalho é remoto ou presencial.",
        "To check availability and terms, send Danilo the scope, timeline and work location or remote arrangements on LinkedIn.",
      ],
      ["LinkedIn|Montar um briefing", "LinkedIn|Create a brief"],
    ),
    rule(
      "duration",
      [
        "anos de experiência|anos de carreira|quanto tempo trabalhou|há quanto tempo",
        "years of experience|years experience|how long have you|how long did you|how long has he",
      ],
      [
        "O portfólio não informa a duração de cada cargo. A trajetória inclui operações de TI, coordenação de projetos educacionais e avaliação de dados de IA.",
        "The portfolio does not list the length of each role. Danilo’s background spans IT operations, educational project coordination and AI data evaluation.",
      ],
      ["LinkedIn|Carreira do Danilo", "LinkedIn|Danilo's career"],
    ),
    rule(
      "resume",
      ["currículo|curriculum|CV|curriculo vitae", "resume|résumé|CV|curriculum vitae"],
      [
        "Danilo reúne experiência em qualidade de dados de IA, desenvolvimento web e operações de TI. Peça a versão mais recente do currículo pelo LinkedIn.",
        "Danilo has experience in AI data quality, web development and IT operations. Request his latest CV on LinkedIn.",
      ],
      ["LinkedIn|Formação|Qualificações", "LinkedIn|Education|Qualifications"],
    ),
    rule(
      "code",
      [
        "projetos no GitHub|repositórios|repositório|onde vejo o código|código fonte|código aberto|código no GitHub|o que tem no GitHub|Financy|posRocket|GraphQL|Prisma|SQLite|CS50",
        "projects on GitHub|repositories|repos|source code|open source|code samples|what is on GitHub|Financy|posRocket|GraphQL|Prisma|SQLite|CS50",
      ],
      [
        "No GitHub, o Financy organiza receitas e despesas com React, GraphQL, Prisma e SQLite. O posRocket é um encurtador de URLs. O repositório CS50 reúne exercícios do curso.",
        "On GitHub, Financy tracks income and expenses using React, GraphQL, Prisma and SQLite. posRocket shortens URLs. The CS50 repository contains coursework.",
      ],
      ["GitHub|Quais projetos usam React?", "GitHub|Which projects use React?"],
    ),
    rule(
      "privacy",
      [
        "privacidade|cookies|guarda minhas mensagens|salva minhas mensagens|é um robô|é uma IA|você é real|como funciona o assistente|como esse site funciona|como funciona esse site",
        "privacy|cookies|save my messages|store my messages|are you a bot|are you real|how does the assistant work|how does this site work",
      ],
      [
        "O assistente interpreta as perguntas no navegador usando regras do portfólio. Você pode gerenciar o histórico na barra lateral e rever as preferências de cookies.",
        "The assistant matches questions to portfolio rules in your browser. You can manage history in the sidebar and review cookie preferences.",
      ],
      ["Ajuda|Novidades", "Help|Updates"],
    ),
    rule(
      "development",
      [
        "faz sites|cria sites|desenvolve sites|faz aplicativos|programa|programar|programação|full stack|fullstack|frontend|backend|front end|back end|desenvolvedor|desenvolvimento web|desenvolvimento de software|programador|aplicações web|landing pages|APIs",
        "build websites|make websites|build an app|build apps|what can Danilo build|do you code|programming|developer|full stack|fullstack|frontend|backend|front end|back end|web development|software development|programmer|web applications|landing pages|APIs",
      ],
      [
        "Danilo desenvolve sites, aplicativos e APIs. No Financy, conectou uma interface React a uma API GraphQL com Fastify e Prisma. No Skip The Trip, usou TypeScript e PostgreSQL para registrar e consultar a disponibilidade de banheiros.",
        "Danilo builds websites, apps and APIs. For Financy, he connected a React interface to a GraphQL API using Fastify and Prisma. For Skip The Trip, he used TypeScript and PostgreSQL to record and display restroom availability.",
      ],
      ["Financy|Skip The Trip|Montar um briefing", "Financy|Skip The Trip|Create a brief"],
    ),
    rule(
      "challenge",
      [
        "desafio|desafios|problema técnico|problema que resolveu|problema que você resolveu|exemplo de teste|concorrência",
        "challenge|challenges|problem you solved|technical problem|problem solving|test example|concurrency",
      ],
      [
        "Um desafio do Skip The Trip foi manter os avisos de disponibilidade consistentes. Danilo testou o que acontecia quando duas pessoas enviavam avisos ao mesmo tempo, quando um pedido era reenviado e quando um registro expirava.",
        "One challenge in Skip The Trip was keeping availability reports consistent. Danilo tested simultaneous submissions, retries and expired reports.",
      ],
      ["Skip The Trip|Automação de testes", "Skip The Trip|Test automation"],
    ),
    rule(
      "demos",
      [
        "demonstração|demonstrações|demos|onde posso testar|onde posso ver os projetos",
        "demo|demos|where can I try|where can I see the projects",
      ],
      [
        "Abra Projetos e selecione um cartão para ver os detalhes e os links públicos disponíveis. O Skip The Trip foi entregue para uso interno na Apple.",
        "Open Apps and select a project card to see details and any public links. Skip The Trip was delivered for internal use at Apple.",
      ],
      ["Projetos|GitHub", "Projects|GitHub"],
    ),
    rule(
      "unlistedTech",
      [
        "Python|Java|PHP|Angular|Kotlin|Swift|C#|Rust|Ruby|Vue|AWS|Azure|Kubernetes",
        "Python|Java|PHP|Angular|Kotlin|Swift|C#|Rust|Ruby|Vue|AWS|Azure|Kubernetes",
      ],
      [
        "Não encontrei um exemplo dessa tecnologia nos projetos em destaque. Posso mostrar exemplos com React e TypeScript ou indicar o GitHub para consultar mais repositórios.",
        "I don’t have a featured example using that technology. I can show React and TypeScript projects or point you to GitHub for more repositories.",
      ],
      ["Quais usam React?|GitHub", "Which projects use React?|GitHub"],
    ),
    rule(
      "clarify",
      [
        "rotina|dia a dia|planos para o futuro|recrutadores|estágio|candidato|estudos|especialidade|tecnologia|trabalha|trabalhou|trabalhar|desenvolvimento|profissional|recrutamento|recrutador|entrevista|perfil profissional|área de atuação|objetivo profissional|trabalho do Danilo|área profissional|contratação|empresa|profissão|curricular|soft skills|pontos fracos|defeitos|metas profissionais",
        "daily routine|long term goals|employer|job|employment|hiring|internship|candidate|specialty|development|freelancing|professional profile|recruiter|interview|career goals|professional goals|professional interests|soft skills|weaknesses|professional challenges|recruitment",
      ],
      [
        "Para conhecer o perfil profissional do Danilo, escolha uma área. Posso detalhar a carreira, a formação ou exemplos de projetos.",
        "Which part of Danilo’s professional profile would help you most? I can cover his career, education or project examples.",
      ],
      ["Carreira|Formação|Projetos", "Career|Education|Projects"],
    ),
    rule(
      "updates",
      [
        "atualizações|atualização|novidades|novidade|o que tem de novo|que há de novo|que tem de novo|que tem de novidade|o que mudou|o que mudou recentemente|mudanças recentes|últimas mudanças|o que você fez de novo|o que você fez recentemente|o que o danilo fez recentemente|o que foi atualizado|o que você atualizou|o que há de novo|novos projetos|projetos recentes|últimos projetos",
        "updates|update|news|what's new|what is new|anything new|what changed|what's changed|recent changes|latest changes|what's the latest|recent projects|latest projects|what have you been working on lately|what have you done recently",
      ],
      [
        "Novidades do portfólio · 27 de dezembro de 2026\n\nSkip The Trip foi entregue em produção interna na Apple. Outra equipe assumiu a manutenção.\n\nJuliana Manduca ganhou o espaço O Céu em Você, com o Oráculo das Deusas e o Altar dos Ciclos.\n\nTENET MMO entrou no portfólio. O protótipo já permite alternar posturas de combate com espada e coletar itens.\n\nO Meu Treino está pausado na fase de ideia.",
        "Portfolio updates · 27 December 2026\n\nSkip The Trip went live internally at Apple. Another team now maintains it.\n\nJuliana Manduca added O Céu em Você, featuring the Oráculo das Deusas and Altar dos Ciclos.\n\nTENET MMO joined the portfolio. Players can already switch sword-fighting stances and collect items in the prototype.\n\nO Meu Treino is on hold at the concept stage.",
      ],
      ["TENET MMO|Juliana Manduca|Skip The Trip", "TENET MMO|Juliana Manduca|Skip The Trip"],
    ),
    rule(
      "help",
      [
        "ajuda|como funciona|comandos|posso perguntar",
        "help|how does this work|commands|can I ask",
      ],
      [
        "Pergunte sobre a carreira do Danilo, novidades, projetos e serviços, ou prepare um briefing.",
        "Ask about Danilo’s career, recent updates, projects and services, or put together a project brief.",
      ],
    ),
    rule(
      "hello",
      ["oi|olá|bom dia|boa tarde|boa noite", "hi|hello|hey|good morning|good evening"],
      [
        "Olá! Quer conhecer nossos projetos ou conversar sobre uma ideia?|Oi! O que você gostaria de descobrir hoje?",
        "Hello! Want to explore our work or discuss an idea?|Hi! What would you like to discover today?",
      ],
    ),
    rule(
      "thanks",
      ["valeu|obrigado|obrigada", "thanks|thank you"],
      [
        "Por nada! Se quiser, posso te ajudar a montar um briefing.",
        "You're welcome! I can also help you put together a brief.",
      ],
    ),
    rule(
      "brief",
      [
        "briefing|quero algo parecido|quero um site|orçamento|quanto custa|planejar um projeto|preciso de um app|quero um aplicativo|quero um app|preciso de um site",
        "brief|something similar|build me a website|quote|website cost|estimate|plan a new project|i need an app|i need a website",
      ],
      ["Vamos montar um resumo para enviar ao Danilo.", "Let's put together a brief for Danilo."],
    ),
    rule(
      "fallback",
      [],
      [
        "Posso ajudar com o portfólio da LevelUp User. Você quer ver um projeto ou falar com o Danilo?|Ainda não encontrei isso no portfólio. Que tal explorar os serviços disponíveis?",
        "I can help with the LevelUp User portfolio. Would you like to see a project or talk to Danilo?|I couldn't find that in our portfolio. Would you like to explore our services?",
      ],
    ),
  ],
};
