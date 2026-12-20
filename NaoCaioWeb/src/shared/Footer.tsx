import { ArrowUpRight } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { Logo } from './Logo';

const FOOTER_ROUTES = new Set(['/', '/sobre']);

const linkClass =
  'inline-flex min-h-9 items-center text-sm font-semibold text-[var(--ink-secondary)] underline-offset-4 transition hover:text-[var(--brand-teal)] hover:underline';

export function Footer() {
  const { pathname } = useLocation();
  const normalizedPath = pathname.replace(/\/+$/, '') || '/';

  if (!FOOTER_ROUTES.has(normalizedPath)) {
    return <div aria-hidden="true" className="h-[calc(4.5rem+env(safe-area-inset-bottom))] lg:hidden" />;
  }

  return (
    <footer
      className="mt-12 border-t border-[var(--border-subtle)] bg-white pb-[calc(5rem+env(safe-area-inset-bottom))] lg:mt-16 lg:pb-0"
      aria-label="Rodapé do NãoCaio"
    >
      <div className="mx-auto grid max-w-5xl gap-8 px-4 py-10 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr] lg:gap-10 lg:py-12">
        <div className="space-y-3">
          <Logo />
          <p className="max-w-sm text-sm leading-relaxed text-[var(--ink-secondary)]">
            Um simulador interativo para praticar como reconhecer golpes digitais no celular: você investiga mensagens,
            decide como responder e entende as pistas no Dossiê — sem culpa se errar.
          </p>
          <p className="max-w-sm text-xs leading-relaxed text-[var(--ink-secondary)]">
            Conversas, personagens e instituições simuladas são fictícios. As orientações se apoiam em fontes públicas
            de segurança digital.
          </p>
        </div>

        <nav aria-label="Explorar o NãoCaio">
          <h2 className="font-display text-sm font-extrabold uppercase tracking-wider text-[var(--ink-primary)]">
            Explorar
          </h2>
          <ul className="mt-3 space-y-1.5">
            <li>
              <Link to="/" className={linkClass}>
                Início
              </Link>
            </li>
            <li>
              <Link to="/campanhas" className={linkClass}>
                Percursos de aprendizagem
              </Link>
            </li>
            <li>
              <Link to="/estatisticas" className={linkClass}>
                Painel da comunidade
              </Link>
            </li>
            <li>
              <Link to="/sobre" className={linkClass}>
                Sobre o NãoCaio
              </Link>
            </li>
          </ul>
        </nav>

        <div>
          <h2 className="font-display text-sm font-extrabold uppercase tracking-wider text-[var(--ink-primary)]">
            Projeto
          </h2>
          <ul className="mt-3 space-y-1.5 text-sm text-[var(--ink-secondary)]">
            <li>Hackathon de Natal 2026</li>
            <li>Papo de Dev RJ</li>
            <li>Tema: Segurança Pública</li>
            <li>
              <a
                href="https://github.com/bielsolosos/hackaton-papodedevrj"
                target="_blank"
                rel="noopener noreferrer"
                className={linkClass}
              >
                Código no GitHub
                <ArrowUpRight className="ml-1 h-4 w-4" aria-hidden="true" />
                <span className="sr-only"> (abre em nova aba)</span>
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-[var(--border-subtle)]">
        <div className="mx-auto flex max-w-5xl flex-col gap-1 px-4 py-5 text-xs text-[var(--ink-secondary)] sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 NãoCaio · Projeto independente</p>
          <p>Praticar para reconhecer golpes, sem compartilhar dados pessoais.</p>
        </div>
      </div>
    </footer>
  );
}
