import { expect, it } from "vitest";
import { initialPortfolio } from "@/data/portfolio";
import { answer } from "./conversation";

const questions = [
  ["about", "Quem é Danilo Moreira?", "Who is Danilo Moreira?"],
  ["about", "O que o Danilo faz?", "What does Danilo do?"],
  ["career", "Qual é a sua trajetória?", "Walk me through your career"],
  ["career", "Em quais empresas trabalhou?", "Where have you worked?"],
  ["career", "Tem experiência em liderança?", "Any leadership experience?"],
  ["career", "Já trabalhou na Editora Moderna?", "Tell me about DataForce"],
  ["apple", "O que fazia na Apple?", "What did you do at Apple?"],
  ["apple", "Já trabalhou com inteligência artificial?", "Do you have AI experience?"],
  ["apple", "Você trabalhou com a Siri?", "Did you test Apple Intelligence?"],
  ["credentials", "Onde estudou?", "Where did you study?"],
  ["credentials", "Tem diploma?", "What degree do you have?"],
  ["credentials", "Quais certificações tem?", "Any certificates?"],
  ["credentials", "Fez cursos na Rocketseat?", "Google AI Professional Certificate"],
  ["curiosity", "Qual sua pós-graduação?", "Tell me about your MBA"],
  ["curiosity", "Educação física?", "Physical education?"],
  ["languages", "Quais idiomas fala?", "What languages do you speak?"],
  ["languages", "Fala inglês?", "Is he fluent in English?"],
  ["qualifications", "Já fez automação de testes?", "Do you have QA experience?"],
  ["qualifications", "Tem experiência com Docker?", "How do you use Playwright?"],
  ["qualifications", "Trabalha com banco de dados?", "Any experience with SQL?"],
  ["qualifications", "Sabe Linux?", "What about DevOps?"],
  ["resume", "Tem currículo?", "Can I get your CV?"],
  ["availability", "Está disponível para trabalhar?", "Are you open to work?"],
  ["availability", "Aceita freelance?", "Do you take freelance work?"],
  ["availability", "Trabalha remoto?", "Are you available for remote work?"],
  ["current", "Onde trabalha hoje?", "Where do you work now?"],
  ["location", "Onde mora?", "Where are you based?"],
  ["duration", "Quantos anos de experiência?", "How many years of experience?"],
  ["projects", "Tem algum jogo?", "Show me a game"],
  ["projects", "Oráculo das Deusas", "What is Altar dos Ciclos?"],
  ["projects", "Como funciona o Skip The Trip?", "What is Skip The Trip?"],
  ["services", "Tem gerador de QR code?", "QR code generator"],
  ["updates", "últimas novidades", "last update?"],
  ["code", "Onde vejo seu código fonte?", "Show me your public repositories"],
  ["code", "Me conta sobre o Financy", "What is posRocket?"],
  ["socials", "Qual é seu Instagram?", "Can I see your GitHub?"],
  ["privacy", "Como funciona o assistente?", "Do you store my messages?"],
  ["clarify", "Danilo tem planos para o futuro?", "What are Danilo’s long-term goals?"],
  ["current", "Ainda trabalha na Apple?", "Is he still at Apple?"],
  ["development", "Você faz sites?", "Can you build an app?"],
  ["development", "Você programa?", "What can Danilo build?"],
  ["availability", "Quanto cobra?", "What are your rates?"],
  ["privacy", "Você é um robô?", "Are you a bot?"],
  ["challenge", "Qual foi seu maior desafio?", "Tell me about a technical challenge"],
  ["code", "Onde vejo o código?", "Can I see your projects on GitHub?"],
  ["unlistedTech", "Você usa Python?", "Do you use Python?"],
  ["demos", "Onde posso testar?", "How do I see the demos?"],
  ["fallback", "Previsão do tempo amanhã", "What's the weather today?"],
  ["fallback", "Me ensina a cozinhar", "Write me a poem"],
];
it.each(
  questions.flatMap(
    ([intent, pt, en]) =>
      [
        [intent, pt, "pt"],
        [intent, en, "en"],
      ] as const,
  ),
)("%s answers %s", (intent, prompt, locale) => {
  const reply = answer(prompt, locale === "pt" ? "pt" : "en", initialPortfolio, {});
  expect(reply.intent).toBe(intent);
  expect(reply.locale).toBe(locale);
  expect(reply.text.trim()).not.toBe("");
});
