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
    "Danilo Moreira é o criador da LevelUp User. Aqui ele reúne produtos digitais, sites e ferramentas que desenvolve, da primeira ideia à publicação.",
    "Danilo Moreira is the creator of LevelUp User. Here he shares the digital products, websites and tools he builds, from the first idea to launch.",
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
        "projetos|portfólio|apps|aplicativos|trabalhos|cases|já fizeram|já fez|exemplos de trabalho|surpreenda-me",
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
        "quem é o Danilo|quem é você|quem é a LevelUp User|quem são vocês|quem criou|sobre vocês|sobre você|por trás|sobre o Danilo|biografia",
        "who is Danilo|who are you|who created|about you|about yourself|your background|behind LevelUp User|about Danilo|biography",
      ],
      ["Conheça quem está por trás da marca.", "Meet the person behind the brand."],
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
        "Pergunte pelas novidades, projetos, tecnologias e serviços, ou prepare um briefing.",
        "Ask about the latest updates, our work, technology and services, or put together a project brief.",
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
        "briefing|quero algo parecido|quero um site|orçamento|quanto custa|planejar um projeto",
        "brief|something similar|build me a website|quote|website cost|estimate|plan a new project",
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
