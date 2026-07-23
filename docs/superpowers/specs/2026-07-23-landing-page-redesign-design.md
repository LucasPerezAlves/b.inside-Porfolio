# Repaginação da Landing Page Principal — "Editorial Cinemático"

Data: 2026-07-23
Status: Aprovado, aguardando revisão da spec escrita

## Contexto

O portfólio b.inside (Vite + React 19 + TypeScript + Tailwind CSS v4 + Framer Motion) já tem
componentes de qualidade real (scatter gallery com drag, carrossel de depoimentos 3D,
reveal-text, sistema de tokens dual-theme completo em `src/index.css`). O objetivo não é
reescrever do zero, e sim elevar layout, tipografia, composição e animação de cada seção,
mantendo 100% do conteúdo/copy existente (`src/data/portfolioData.ts`).

Dois problemas pontuais a corrigir junto:
1. O theme toggle (`ThemeToggle.tsx`, `useTheme.ts`) já existe mas está desconectado —
   `ThemeProvider.tsx` força dark mode fixo e o toggle nunca é renderizado.
2. `profile.stats` (4 métricas reais: anos de experiência, projetos entregues, tráfego
   gerenciado, crescimento de leads) existe no data mas não é exibido em nenhuma seção hoje.

## Decisões já validadas com o usuário

- Conteúdo/copy mantido como está — só forma (layout, animação, composição) muda.
- Direção visual: **Editorial Cinemático** (tipografia serifada grande, grids assimétricos
  tipo revista, fotografia em destaque, whitespace generoso, micro-animações refinadas).
- Motor de animação: Framer Motion (já em uso) **+ GSAP + ScrollTrigger** (nova dependência)
  para efeitos que precisam de controle fino de posição de scroll.
- Liberdade para reorganizar/mesclar/adicionar seções em favor da narrativa.
- Tema padrão: detecta `prefers-color-scheme` do sistema na primeira visita; escolha do
  usuário persiste em `localStorage`.
- Enriquecer com padrões reais de portfólios de agência premiados (pesquisa feita em
  Awwwards / School of Motion / tendências de landing page 2026), escolhidos por encaixarem
  na direção editorial e não exigirem WebGL/3D pesado.

## 1. Sistema de tema

- `src/hooks/useTheme.ts` — inicialização lazy: lê `localStorage['binside-theme']`; se
  ausente, usa `window.matchMedia('(prefers-color-scheme: dark)').matches`. Expõe
  `theme` e `toggle()`.
- `src/components/ThemeProvider.tsx` — reescrito: aplica/remove classe `.dark` no
  `<html>` via `useEffect` reagindo a `theme`; `toggle()` inverte e persiste no
  localStorage. Um listener em `matchMedia('(prefers-color-scheme: dark)')` só
  atualiza o tema automaticamente enquanto o usuário nunca tiver escolhido manualmente
  (sem chave salva) — depois do primeiro toggle manual, a escolha do usuário passa a
  mandar.
- `index.html` — script inline síncrono no `<head>`, antes do bundle carregar, que lê
  `localStorage`/`matchMedia` e aplica a classe `.dark` no `<html>` imediatamente,
  evitando flash de tema errado (FOUC) no primeiro paint.
- `src/components/Header.tsx` — `<ThemeToggle />` volta a aparecer: ao lado do CTA no
  desktop, e como linha própria no menu mobile.
- Remove o comentário/comportamento "site exclusivamente dark mode" do código atual.

## 2. Narrativa das seções

Numeração dos rótulos (`00 —`, `01 —` etc.) atualizada para refletir a nova ordem.

### Header
Mesma navegação e lógica de seção ativa (IntersectionObserver) já existentes. Acrescenta
`ThemeToggle`. Tipografia/spacing ajustados ao novo sistema de tipo.

### 00 — Hero
- Headline com reveal palavra-a-palavra/caractere via GSAP (split manual em spans, sem
  plugin pago SplitText), stagger orquestrado por `ScrollTrigger`/timeline no mount.
- Foto profissional com parallax sutil (a camada da foto se move mais devagar que o
  scroll — `ScrollTrigger` com `scrub`).
- Legenda estilo "still de filme" no rodapé da foto: local + marca, tipografia mono
  pequena — reforça o conceito cinematográfico usando dado já existente
  (`profile.location`).
- Moldura da foto ganha um canto cortado (`clip-path`) em vez de 100% arredondado.
- Indicador de scroll (seta/linha sutil) no rodapé da seção.
- Cursor customizado (anel que segue o mouse, escala em hover de links/CTAs) — só
  desktop, oculto em touch (`@media (hover: hover) and (pointer: fine)`).
- Botão CTA primário com leve efeito magnético (translada em direção ao cursor dentro
  de um raio pequeno).

### 01 — Faixa de números (NOVA)
- Banda fina logo abaixo do Hero, expõe os 4 itens de `profile.stats`.
- Números grandes serifados com efeito "tickagem" tipo odômetro (dígitos rolando) via
  GSAP, disparado ao entrar na viewport (`ScrollTrigger`, `once`).
- Divisores finos entre os 4 itens, linha desenhada via `scrub` sutil no scroll de
  entrada da seção.
- Novo componente: `src/components/StatsStrip.tsx`.

### 02 — Sobre
- Foto fica fixa (`position: sticky` + `ScrollTrigger` pin) **apenas em `lg:` e acima**
  enquanto os 4 parágrafos existentes passam ao lado — leitura tipo perfil de revista.
- Cada parágrafo ganha opacidade/blur ligados ao progresso do scroll (não é mais um
  fadeUp único por bloco) — efeito de leitura mais vivo.
- Mobile mantém o layout atual empilhado (sem pin/scrub — ver seção "Mobile e
  acessibilidade").
- Título com `RevealLine` existente, mantido.

### 03 — Histórias (Galeria)
- Mantém o `ScatterCard` com drag como está — é a interação mais distinta do site hoje.
  Só reestiliza chrome/tipografia/spacing do cabeçalho da seção para o novo sistema.
- `FullGallery` (modal) recebe apenas ajustes visuais de consistência, sem mudança de
  comportamento.

### 04 — Serviços
- Mantém a lista numerada atual (já editorial). Adiciona:
  - Linha de acento esquerda com scroll-scrub (desenha progressivamente conforme a
    linha entra na viewport, em vez de só opacity/scale).
  - Leve empilhamento (`sticky-stacking`) das linhas em desktop — cada linha "assenta"
    levemente sobre a anterior conforme o scroll passa. Ativo só em `lg:` e acima;
    desativado quando `prefers-reduced-motion: reduce` (cai para o reveal atual por
    linha, sem stacking).

### Marcas (transição)
- Deixa de ser uma seção cheia — vira uma faixa marquee fina entre Serviços e
  Depoimentos.
- Velocidade do marquee reage à velocidade do scroll (mais rápido durante scroll ativo,
  desacelera até um baseline constante quando o usuário para) via GSAP.
- Pausa no hover. Mesma lista de marcas (sem logos reais ainda — mantém word-marks).

### 05 — Depoimentos
- Mantém o `circular-testimonials` (componente premium existente) como está
  funcionalmente.
- Reestiliza moldura/intro da seção: aspas de abertura grandes em serifada, label
  numerado no novo sistema.

### 06 — Contato (fechamento)
- Vira um "closing spread" editorial: texto grande com reveal via GSAP, mesma
  copy/CTAs existentes.
- Contatos (e-mail, Instagram) apresentados como linha de colofão.
- Formulário existente mantido funcionalmente (mesmo fluxo de `mailto`/Gmail Web),
  apenas restilizado.
- Footer + card de crédito do criador mantidos como estão, com ajuste leve de
  consistência visual.

## 3. Arquitetura de animação

- **Framer Motion** continua responsável por: micro-interações, hover/tap, drag da
  galeria, `AnimatePresence` (menu mobile, estado de sucesso do form) — nada disso
  precisa mudar de motor.
- **GSAP + ScrollTrigger** (nova dependência `gsap`) entra só onde é preciso controle
  fino de posição de scroll: parallax do Hero, tickagem dos números, pin do About,
  scrub dos Serviços, velocidade do marquee de Marcas, reveal do fechamento em Contato.
- Novo `src/lib/gsap.ts`: registra o plugin `ScrollTrigger` uma única vez (evita
  registro duplicado em HMR/dev), exporta a instância configurada de `gsap`.
- Novo `src/hooks/useReducedMotion.ts`: lê `prefers-reduced-motion`, usado para
  desativar scrub/pin/marquee-por-velocidade e cair em fades simples.

### Mobile e acessibilidade
- Nenhum pin/scroll-jacking em telas touch — efeitos de `ScrollTrigger` com `pin` são
  configurados via `matchMedia` do próprio ScrollTrigger, ativos só em `lg:` (≥1024px).
- Mobile mantém os reveals leves atuais (`whileInView` do Framer Motion).
- `prefers-reduced-motion: reduce` desativa: cursor customizado/efeito magnético, pin,
  scrub, tickagem de números (mostra valor final direto), marquee por velocidade (vira
  velocidade constante ou estático).
- Cursor customizado só ativa com `(hover: hover) and (pointer: fine)` — nunca em
  touch.

## 4. Arquivos novos/alterados

Novos:
- `src/lib/gsap.ts`
- `src/hooks/useReducedMotion.ts`
- `src/components/StatsStrip.tsx`
- `src/components/CustomCursor.tsx`

Alterados:
- `index.html` (script inline de tema)
- `src/hooks/useTheme.ts`
- `src/components/ThemeProvider.tsx`
- `src/components/Header.tsx`
- `src/components/HeroSection.tsx`
- `src/components/AboutSection.tsx`
- `src/components/ui/gallery.tsx` (chrome apenas)
- `src/components/ServicesSection.tsx`
- `src/components/BrandsSection.tsx`
- `src/components/TestimonialsSection.tsx`
- `src/components/ContactSection.tsx`
- `src/index.css` (utilitários de clip-path, grain overlay, novos tokens de tipo se
  necessário — tokens de cor dual-theme existentes são mantidos)
- `src/App.tsx` (inclui `StatsStrip` e `CustomCursor`, nova ordem se aplicável)
- `package.json` (adiciona `gsap`)

## 5. Verificação

- `npm run lint` (oxlint) sem erros novos.
- `npm run build` (`tsc -b && vite build`) sem erros de tipo.
- Teste manual via `npm run dev`:
  - Alternar tema no toggle, recarregar página, confirmar persistência.
  - Rolar todas as seções em desktop (checar pin do About, scrub de Serviços,
    marquee de Marcas, tickagem de números) e em viewport mobile (confirmar que não
    há scroll-jacking nem quebra de layout).
  - Emular `prefers-reduced-motion: reduce` no DevTools e confirmar fallback para
    fades simples, sem pin/scrub/cursor customizado.
  - Confirmar que links de WhatsApp, e-mail (Gmail Web), Instagram e o formulário de
    contato continuam funcionando exatamente como antes.
  - Testar drag da galeria (`ScatterCard`) e abertura do `FullGallery` sem regressão.
