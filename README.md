# 🎥 b.inside — Portfólio Profissional & Visual Curation

<p align="center">
  <img src="./public/images/imagensReais/FotoProfissional.jpeg" alt="b.inside Banner" width="100%" max-height="300px" style="object-fit: cover; border-radius: 8px;">
</p>

<p align="center">
  <strong>🧩 Este repositório também funciona como um modelo (template) de portfólio.</strong><br/>
  A arquitetura foi pensada para ser reaproveitada: troque os dados em <code>src/data/portfolioData.ts</code>,
  as imagens em <code>public/images/</code> e você tem a base pronta para o portfólio de qualquer
  profissional de marketing, fotografia, design ou criação de conteúdo.
</p>

---

## 📌 Sobre o Projeto

Este projeto nasceu com o propósito de tirar do papel o posicionamento digital premium da **b.inside**, marca e agência de marketing de conteúdo comandada pela profissional **Kailany**, baseada em Santa Catarina.

Desenvolvido de forma personalizada como um presente de apoio profissional para uma grande amiga, o ecossistema foi projetado para ir além de um portfólio comum de estudante: ele funciona como uma ferramenta de conversão de alto impacto para prospecção de clientes e marcas que buscam serviços de **Storymaking, Fotografia, Social Media e Direção Visual**.

O projeto está concluído — o conteúdo (textos, depoimentos, serviços) é real e específico da b.inside, mas a estrutura de código, o sistema de design e os componentes foram construídos de forma desacoplada o suficiente para servir de ponto de partida em outros projetos semelhantes.

---

## 🚀 Funcionalidades & Diferenciais de Experiência

Direção visual **"Editorial Cinemático"**: tipografia serifada grande, composição assimétrica, fotografia em destaque e uma camada de animação combinando Framer Motion (Motion) com GSAP + ScrollTrigger.

*   **Tema Claro/Escuro:** Detecta a preferência do sistema operacional na primeira visita, persiste a escolha do usuário em `localStorage` e troca sem flash (script inline anti-FOUC).
*   **Hero com Reveal por Caractere:** Título com animação letra a letra, parallax sutil na foto, moldura com canto cortado e legenda estilo still de filme.
*   **Números em Destaque:** Estatísticas reais (anos de experiência, projetos entregues, tráfego gerenciado) com contagem animada ao entrar na tela.
*   **Sobre com Foto Fixa (Pin):** Em desktop, a foto fica fixa na tela enquanto o texto passa ao lado; cada parágrafo ganha opacidade conforme o scroll, e a foto revela com clip-path + zoom ao entrar na viewport.
*   **Galeria com Drag e Tilt:** Cards arrastáveis com física de mola, que também inclinam sutilmente (3D) seguindo a posição do mouse.
*   **Carrossel de Depoimentos 3D (*Circular Testimonials*):** Componente premium (crédito a [Northstrix](https://github.com/Northstrix)) que rotaciona feedbacks reais de clientes em perspectiva tridimensional.
*   **Feedbacks 100% Reais:** Transcrições exatas de mensagens de clientes atendidos pela marca (ensaios corporativos, casamentos, festas infantis), com imagens conceituais fictícias por nicho.
*   **Marcas em Faixa Dinâmica:** Marquee cuja velocidade reage à velocidade do scroll do usuário, pausando no hover.
*   **Contato com Confete:** Ao enviar a mensagem com sucesso, uma pequena explosão de confete comemorativa.
*   **Cursor Customizado + Easter Egg:** Anel que reage a elementos interativos e um gatinho pixel-art (baseado em [oneko.js](https://github.com/adryd325/oneko.js), MIT) que persegue o cursor pela tela.
*   **Header Inteligente:** Esconde ao rolar para baixo, reaparece ao rolar para cima.
*   **Acessibilidade de Movimento:** Todo efeito de scroll/cursor respeita `prefers-reduced-motion` e nenhum pin/scrub roda em telas touch.

---

## 🛠️ Tecnologias Utilizadas

*   **[React 19](https://react.dev/) + [Vite](https://vitejs.dev/) + [TypeScript](https://www.typescriptlang.org/)** — Base de componentização e build performático, com checagem de tipos estrita.
*   **[Tailwind CSS v4](https://tailwindcss.com/)** — Estilização utilitária, tokens de design em CSS custom properties (dual-theme nativo).
*   **[Framer Motion / Motion](https://motion.dev/)** — Micro-interações, gestos, `AnimatePresence`, `useScroll`/`useTransform` para reveals ligados ao scroll.
*   **[GSAP](https://gsap.com/) + ScrollTrigger** — Efeitos presos ao scroll que exigem controle fino de posição: parallax, pin, scrub, contagem de números.
*   **[Vitest](https://vitest.dev/) + [Testing Library](https://testing-library.com/)** — Testes automatizados para hooks, funções puras e componentes.
*   **[oxlint](https://oxc.rs/)** — Lint rápido para todo o código-fonte.
*   **Vercel** — Deploy contínuo a partir da branch `main`.

---

## 📐 Técnicas de Engenharia & Arquitetura aplicadas

*   **Separação de Dados e Apresentação:** Todo o conteúdo (perfil, serviços, depoimentos) vive em `src/data/portfolioData.ts`, tipado via TypeScript — trocar de cliente/nicho é editar um único arquivo, sem tocar em componentes.
*   **Primitivas de UI Reutilizáveis:** Efeitos como reveal de texto (`SplitReveal`, `ScrubReveal`), imagem revelada por scroll (`ScrollImageReveal`), botão magnético (`MagneticButton`) e confete (`ConfettiBurst`) são componentes isolados e testados, não lógica espalhada pelas seções.
*   **Hooks de Preferência do Usuário:** `useReducedMotion` e `usePointerFine` centralizam a decisão de quando desativar animação/efeitos de cursor — usados de forma consistente em todo componente animado.
*   **Motor de Animação Híbrido:** Framer Motion cuida de micro-interações e gestos; GSAP entra só onde é necessário controle fino de scroll (pin, scrub) — evitando dependência pesada onde não é preciso.
*   **Testes Automatizados:** `npm test` roda a suíte via Vitest/Testing Library, cobrindo hooks, funções puras (`lib/`) e comportamento observável dos componentes (incluindo os estados sob `prefers-reduced-motion`).

---

## 🧩 Usando este projeto como modelo

Quer usar esta base para o portfólio de outro profissional (marketing, fotografia, design, criação de conteúdo)? Os pontos de entrada são:

1. **Conteúdo:** edite `src/data/portfolioData.ts` (perfil, redes sociais, serviços, depoimentos).
2. **Imagens:** substitua os arquivos em `public/images/` mantendo os mesmos caminhos, ou atualize as referências.
3. **Identidade visual:** os tokens de cor/tipografia ficam em `src/index.css` (`:root` e `.dark`) — ajuste as CSS custom properties para a paleta da nova marca.
4. **Metadados:** atualize `<title>`, `<meta description>` e `<meta theme-color>` em `index.html`.
5. **Seções:** cada seção da landing (`src/components/*Section.tsx`) é independente — remova, reordene ou duplique conforme a necessidade do novo projeto.

---

## 📦 Como rodar o projeto localmente

Hospedado na Vercel: https://b-inside-porfolio.vercel.app/

```bash
# 1. Clone este repositório
git clone https://github.com/LucasPerezAlves/b.inside-Porfolio.git
cd b.inside-Porfolio

# 2. Instale as dependências
npm install

# 3. Rode em modo desenvolvimento
npm run dev

# 4. Rode a suíte de testes
npm test

# 5. Gere o build de produção
npm run build
```

---

## 📄 Licença e uso de imagens

O **código-fonte** deste repositório é licenciado sob [MIT](./LICENSE) — sinta-se livre para usar como base para outros portfólios, conforme a seção acima.

⚠️ **As fotos e vídeos não estão incluídos nessa licença.** Todo o material visual em `public/images/` é trabalho real e autoral da **Kailany Ribeiro / b.inside** (ensaios, casamentos, coberturas de eventos, conteúdo de clientes) e **não pode ser copiado, redistribuído ou reutilizado** em outros projetos, comerciais ou não, sem autorização expressa. Se for usar este repositório como modelo, substitua todo o conteúdo de `public/images/` pelas suas próprias imagens antes de publicar.

## 🙏 Créditos

*   **[Circular Testimonials](https://github.com/Northstrix)** — componente de carrossel 3D por Northstrix.
*   **[oneko.js](https://github.com/adryd325/oneko.js)** — gatinho que persegue o cursor, © adryd, licença MIT.
