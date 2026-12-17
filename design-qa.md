# Revisão visual do portfólio LevelUp User

A comparação usa a estrutura das referências e a identidade própria da LevelUp User. A aplicação usa Inter, fundo grafite, destaque verde-menta, ícones de linha e retrato profissional. As telas mantêm a barra lateral, a hierarquia de navegação, o compositor translúcido e as grades de três colunas. Paleta, arte, moldura, ícones, texto e número de cartões são adaptações deliberadas.

| Referência em `../referencias` | Tela renderizada | Comparativo local |
| --- | --- | --- |
| `main.png` | Início | `comparativos/home.webp` |
| `Screenshot 2026-12-12 at 07.32.52.png` | Apps | `comparativos/projects.webp` |
| `Screenshot 2026-12-12 at 07.30.45.png` | Contatos e redes | `comparativos/contact.webp` |
| `Screenshot 2026-12-12 at 07.31.49.png` | Explorar | `comparativos/explore.webp` |
| `Screenshot 2026-12-12 at 07.32.12.png` | Guias | `comparativos/guides.webp` |
| `Screenshot 2026-12-12 at 07.32.26.png` | Recursos | `comparativos/resources.webp` |

As referências desktop variam entre 2646–2672 por 1632–1666 pixels, a aproximadamente 2× de densidade. A implementação foi capturada a 1323 × 824 com escala 1× e comparada em pares normalizados a 700 × 440 por painel. Os comparativos ficam junto às capturas na área de visualizações da sessão. As capturas adicionais de conversa e celular são `portfolio-chat.png` e `portfolio-mobile.png`. A segunda usa 390 × 844.

- **Tipografia e ritmo** — A saudação, o título de página e a busca têm peso e tamanhos distintos. Descrições longas quebram dentro dos cartões. Os estados vazios e a quantidade real de itens alteram a densidade com relação às referências.
- **Cor e imagens** — O grafite e os contornos mantêm a legibilidade, com realce em menta. O retrato do portfólio foi redimensionado para WebP. As marcas de tecnologia usam dois conjuntos de ícones existentes.
- **Conteúdo e interação** — Os textos se referem a projetos, contatos e serviços reais. A busca, os filtros, os resultados da conversa e a navegação foram exercitados em Chromium desktop e mobile. As capturas finais não registraram erros no console.
- **Iteração mobile** — A primeira inspeção mostrou o texto do compositor cortado e o consentimento sobre a área de conteúdo. O texto foi encurtado e o consentimento passou a ocupar uma faixa no layout. A captura final confirmou a disponibilidade do compositor com largura de 390 px.

final result: passed

A revisão técnica vale para a adaptação da LevelUp User. A aprovação visual do responsável e a promoção em produção seguem pendentes.
