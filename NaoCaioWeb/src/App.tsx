import { lazy, Suspense } from 'react';
import { BarChart3, BookOpen, LockKeyhole, LogIn, ShieldCheck, UserCheck, Wrench } from 'lucide-react';
import { Link, NavLink, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { BuilderPreview } from './features/builder/BuilderPreview';
import { CommunityStatsView } from './features/community/CommunityStatsView';
import { AdminPage } from './features/admin/AdminPage';
import { LandingPage } from './features/landing/LandingPage';
import { CampaignDetailPage, CampaignInvitePage, CampaignListingPage } from './features/campaign/CampaignPages';
import { CampaignBuilderPage } from './features/campaign/CampaignBuilderPage';
import { PhoneSimulator } from './features/phone/PhoneSimulator';
import { Logo } from './shared/Logo';
import { useAuth } from './shared/auth/AuthContext';
import { useFontScale, type FontScale } from './shared/hooks/useFontScale';
import type { ReactNode } from 'react';

const LoginPage = lazy(() => import('./features/auth/LoginPage').then((module) => ({ default: module.LoginPage })));

const FONT_OPTIONS: { value: FontScale; label: string; title: string }[] = [
  { value: 'sm', label: 'A-', title: 'Fonte menor' },
  { value: 'md', label: 'A', title: 'Fonte padrão' },
  { value: 'lg', label: 'A+', title: 'Fonte maior' },
];

function AccessGate({ children, roles }: { children: ReactNode; roles?: Array<'CREATOR' | 'MASTER'> }) {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) {
    return (
      <section className="mx-auto max-w-lg rounded-3xl border border-[var(--border-subtle)] bg-white p-7 text-center shadow-sm">
        <LockKeyhole className="mx-auto h-8 w-8 text-[var(--brand-teal)]" aria-hidden="true" />
        <h1 className="font-display mt-3 text-xl font-extrabold">Entre para acessar esta área</h1>
        <p className="mt-2 text-sm text-[var(--ink-secondary)]">{roles?.length === 1 && roles[0] === 'MASTER' ? 'A Curadoria está disponível para o perfil MASTER.' : roles ? 'A criação de cenários e campanhas está disponível para perfis de criação.' : 'A Comunidade está disponível para quem tem uma conta NãoCaio.'}</p>
        <Link to="/entrar" state={{ from: `${location.pathname}${location.search}` }} className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[var(--brand-teal)] px-5 py-3 text-sm font-bold text-white">
          <LogIn className="h-4 w-4" />Entrar na conta
        </Link>
      </section>
    );
  }

  if (roles && !roles.some((role) => user.role === role)) {
    return (
      <section className="mx-auto max-w-lg rounded-3xl border border-[var(--border-subtle)] bg-white p-7 text-center shadow-sm">
        <h1 className="font-display text-xl font-extrabold">{roles.includes('CREATOR') ? 'Área disponível para criadores' : 'Curadoria restrita'}</h1>
        <p className="mt-2 text-sm text-[var(--ink-secondary)]">{roles.includes('CREATOR') ? 'Sua conta pode jogar e participar da Comunidade. Para criar cenários ou campanhas, é necessário o perfil CREATOR ou MASTER.' : 'A Curadoria está disponível apenas para o perfil MASTER.'}</p>
        <Link to="/campanhas" className="mt-5 inline-flex rounded-xl bg-[var(--brand-teal)] px-5 py-3 text-sm font-bold text-white">Ver campanhas</Link>
      </section>
    );
  }

  return children;
}

export function App() {
  const { scale, setScale } = useFontScale();
  const { user } = useAuth();

  const navClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex items-center gap-1.5 rounded-xl px-2 py-2 text-xs font-bold transition sm:px-3.5 ${
      isActive
        ? 'bg-[var(--brand-teal)] text-white'
        : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-canvas)]'
    }`;

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      <a
        href="#main-content"
        className="sr-only z-50 rounded-xl bg-white px-4 py-3 font-bold text-[var(--ink-primary)] focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus-visible:ring-2 focus-visible:ring-[var(--brand-teal)]"
      >
        Pular para o conteúdo
      </a>
      <header className="sticky top-0 z-20 border-b border-[var(--border-subtle)] bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <Link to="/" aria-label="Início NãoCaio">
            <Logo />
          </Link>

          <nav className="flex items-center gap-1.5" aria-label="Navegação principal">
            <NavLink to="/campanhas" aria-label="Campanhas" className={navClass}>
              <BookOpen className="h-4 w-4" />
              <span className="hidden sm:inline">Campanhas</span>
            </NavLink>
            {(user?.role === 'CREATOR' || user?.role === 'MASTER') && (
              <NavLink to="/builder" aria-label="Criar cenário" className={navClass}>
                <Wrench className="h-4 w-4" />
                <span className="hidden sm:inline">Criar</span>
              </NavLink>
            )}
            <NavLink to="/estatisticas" aria-label="Comunidade" className={navClass}>
              <BarChart3 className="h-4 w-4" />
              <span className="hidden sm:inline">Comunidade</span>
            </NavLink>
            {user?.role === 'MASTER' && (
              <NavLink to="/admin" aria-label="Curadoria" className={navClass}>
                <ShieldCheck className="h-4 w-4" />
                <span className="hidden sm:inline">Curadoria</span>
              </NavLink>
            )}
          </nav>

          <div className="flex items-center gap-2">
            {/* Seletor de tamanho de fonte persistido no localStorage */}
            <div
              className="inline-flex items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-0.5"
              role="group"
              aria-label="Tamanho da fonte"
            >
              {FONT_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  aria-label={opt.title}
                  aria-pressed={scale === opt.value}
                  onClick={() => setScale(opt.value)}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-bold transition ${
                    scale === opt.value
                      ? 'bg-[var(--ink-primary)] text-white'
                      : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <NavLink to="/entrar" aria-label={user ? `Conta de ${user.displayName}` : 'Entrar'} className={navClass}>
              {user ? (
                <>
                  <UserCheck className="h-4 w-4" />
                  <span className="hidden max-w-28 truncate sm:inline">{user.displayName}</span>
                </>
              ) : (
                <>
                  <LogIn className="h-4 w-4" />
                  <span className="hidden sm:inline">Entrar</span>
                </>
              )}
            </NavLink>
          </div>
        </div>
      </header>

      <main id="main-content" tabIndex={-1} className="mx-auto max-w-5xl px-4 py-6 focus:outline-none">
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/campanhas" element={<CampaignListingPage />} />
          <Route path="/campanhas/:slug" element={<CampaignDetailPage />} />
          <Route path="/convite/:token" element={<CampaignInvitePage />} />
          <Route path="/simulador" element={<PhoneSimulator />} />
          <Route path="/builder" element={<AccessGate roles={['CREATOR', 'MASTER']}><BuilderPreview /></AccessGate>} />
          <Route path="/builder/campanhas" element={<AccessGate roles={['CREATOR', 'MASTER']}><CampaignBuilderPage /></AccessGate>} />
          <Route path="/estatisticas" element={<AccessGate><CommunityStatsView /></AccessGate>} />
          <Route path="/admin" element={<AccessGate roles={['MASTER']}><AdminPage /></AccessGate>} />
          <Route path="/entrar" element={<Suspense fallback={<p className="py-12 text-center text-sm text-[var(--ink-secondary)]">Carregando...</p>}><LoginPage /></Suspense>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
