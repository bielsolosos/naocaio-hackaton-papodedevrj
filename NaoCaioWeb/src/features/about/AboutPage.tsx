import { ArrowLeft, ArrowUpRight, BookOpen, Code2, HeartHandshake, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';

export function AboutPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-10 pb-12">
      <Link to="/" className="inline-flex items-center gap-2 text-sm font-bold text-[var(--brand-teal)] underline underline-offset-4 hover:text-[var(--brand-teal-dark)]">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Voltar ao início
      </Link>

      <header className="space-y-5 border-b border-[var(--border-subtle)] pb-8">
        <h1 className="font-display text-3xl font-extrabold leading-tight text-[var(--ink-primary)] sm:text-5xl">Sobre o NãoCaio</h1>
        <p className="max-w-2xl text-lg leading-relaxed text-[var(--ink-secondary)]">
          Um lugar para praticar como reconhecer pedidos suspeitos antes de encontrar um deles fora da tela.
        </p>
        <Link to="/simulador" className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-[var(--brand-teal)] px-5 py-3 font-bold text-white hover:bg-[var(--brand-teal-dark)]">
          Experimentar o simulador <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
        </Link>
      </header>

      <section aria-labelledby="origin" className="space-y-3">
        <h2 id="origin" className="font-display flex items-center gap-2 text-2xl font-extrabold"><HeartHandshake className="h-6 w-6 text-[var(--brand-teal)]" aria-hidden="true" /> Por que existe</h2>
        <p className="text-base leading-relaxed text-[var(--ink-primary)]">Ler recomendações ajuda, mas decidir diante de uma mensagem urgente é outra experiência. O NãoCaio coloca você em conversas fictícias com pistas que podem ser investigadas. Depois das escolhas, o Dossiê explica o que observar e como agir, sem culpar quem errou.</p>
        <p className="text-base leading-relaxed text-[var(--ink-primary)]">O projeto foi criado por <strong>Gabriel Coutinho (bielsolosos)</strong> para o <strong>Hackathon de Natal 2026 da Papo de Dev RJ</strong>, cujo tema é Segurança Pública. Conheça a organização no <a href="https://www.instagram.com/papodedevrjj/" target="_blank" rel="noopener noreferrer" className="font-bold text-[var(--brand-teal)] underline underline-offset-4">Instagram @papodedevrjj<span className="sr-only"> (abre em nova aba)</span></a>.</p>
      </section>

      <section aria-labelledby="experience" className="space-y-3">
        <h2 id="experience" className="font-display flex items-center gap-2 text-2xl font-extrabold"><BookOpen className="h-6 w-6 text-[var(--brand-teal)]" aria-hidden="true" /> O que você encontra aqui</h2>
        <p className="text-base leading-relaxed text-[var(--ink-primary)]">Episódios permitem investigar mensagens no ZapChat, SMS e Banco/Pix simulados. Campanhas organizam esses episódios em percursos para praticar em família. Ao final, cada caso traz orientações e links para as fontes consultadas. Os episódios oficiais podem ser jogados sem conta; a Comunidade e as ferramentas de criação têm acesso próprio.</p>
        <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">Personagens, instituições simuladas e conversas dos treinos são fictícios. As estatísticas do site descrevem decisões no simulador, não comprovam que alguém deixou de sofrer golpes.</p>
      </section>

      <section aria-labelledby="technology" className="space-y-3">
        <h2 id="technology" className="font-display flex items-center gap-2 text-2xl font-extrabold"><Code2 className="h-6 w-6 text-[var(--brand-teal)]" aria-hidden="true" /> Como foi construído</h2>
        <p className="text-base leading-relaxed text-[var(--ink-primary)]">A interface usa <strong>React, TypeScript, Vite e Tailwind CSS</strong>. A API usa <strong>Java 21, Spring Boot e MongoDB</strong>. No servidor, uma máquina de estados valida as escolhas sem revelar as respostas antes do fim; os episódios são versionados para que uma partida continue com a versão em que começou. O projeto também inclui um Builder de episódios e campanhas.</p>
        <p className="text-base leading-relaxed text-[var(--ink-primary)]">O código e as instruções para executar a aplicação estão no <a href="https://github.com/bielsolosos/hackaton-papodedevrj" target="_blank" rel="noopener noreferrer" className="font-bold text-[var(--brand-teal)] underline underline-offset-4">repositório do projeto<span className="sr-only"> (abre em nova aba)</span></a>.</p>
      </section>

      <aside className="rounded-2xl bg-[var(--brand-teal-soft)]/50 p-6" aria-label="Como praticar com segurança">
        <ShieldCheck className="h-6 w-6 text-[var(--brand-teal)]" aria-hidden="true" />
        <p className="mt-2 text-base leading-relaxed text-[var(--ink-primary)]">O treino ajuda a reconhecer sinais e conversar sobre proteção. Se você receber uma mensagem suspeita de verdade, procure o serviço pelo aplicativo ou canal oficial, sem seguir instruções da mensagem.</p>
      </aside>
    </article>
  );
}
