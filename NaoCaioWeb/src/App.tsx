import { lazy, Suspense } from 'react';
import { BarChart3, BookOpen, Info, LockKeyhole, LogIn, ShieldCheck, UserCheck, Wrench } from 'lucide-react';
import { Link, NavLink, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { BuilderPreview } from './features/builder/BuilderPreview';
import { CommunityStatsView } from './features/community/CommunityStatsView';
import { AdminPage } from './features/admin/AdminPage';
import { LandingPage } from './features/landing/LandingPage';
import { AboutPage } from './features/about/AboutPage';
import { CampaignDetailPage, CampaignInvitePage, CampaignListingPage } from './features/campaign/CampaignPages';
import { CampaignBuilderPage } from './features/campaign/CampaignBuilderPage';
import { PhoneSimulator } from './features/phone/PhoneSimulator';
import { Logo } from './shared/Logo';
import { Footer } from './shared/Footer';
import { useAuth } from './shared/auth/AuthContext';
import { useFontScale, type FontScale } from './shared/hooks/useFontScale';
import { UnsavedChangesProvider } from './shared/hooks/useUnsavedChangesGuard';
import { TelemetryConsentProvider } from './shared/consent/TelemetryConsentContext';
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
  const navItems = [
    { to: '/campanhas', label: 'Campanhas', desktopLabel: 'Campanhas', mobileLabel: 'Treinos', icon: BookOpen },
    ...((user?.role === 'CREATOR' || user?.role === 'MASTER')
      ? [{ to: '/builder', label: 'Criar cenário', desktopLabel: 'Criar', mobileLabel: 'Criar', icon: Wrench }]
      : []),
    { to: '/estatisticas', label: 'Comunidade', desktopLabel: 'Comunidade', mobileLabel: 'Painel', icon: BarChart3 },
    { to: '/sobre', label: 'Sobre o projeto', desktopLabel: 'Sobre', mobileLabel: 'Sobre', icon: Info },
    ...(user?.role === 'MASTER'
      ? [{ to: '/admin', label: 'Curadoria', desktopLabel: 'Curadoria', mobileLabel: 'Admin', icon: ShieldCheck }]
      : []),
  ];

  const navClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex items-center gap-1.5 rounded-xl px-2 py-2 text-xs font-bold transition sm:px-3.5 ${
      isActive
        ? 'bg-[var(--brand-teal)] text-white'
        : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-canvas)]'
    }`;

  return (
    <UnsavedChangesProvider>
    <TelemetryConsentProvider>
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      <a
        href="#main-content"
        className="sr-only z-50 rounded-xl bg-white px-4 py-3 font-bold text-[var(--ink-primary)] focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus-visible:ring-2 focus-visible:ring-[var(--brand-teal)]"
      >
        Pular para o conteúdo
      </a>
       <header className="sticky top-0 z-20 border-b border-[var(--border-subtle)] bg-white/95 backdrop-blur">
         <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-4 py-2 lg:gap-3 lg:py-3">
           <Link to="/" aria-label="Início NãoCaio" className="inline-flex min-h-11 min-w-0 items-center">
             <Logo />
           </Link>

           <nav className="hidden items-center gap-1.5 lg:flex" aria-label="Navegação principal">
             {navItems.map(({ to, label, desktopLabel, icon: Icon }) => (
               <NavLink key={to} to={to} aria-label={label} className={navClass}>
                 <Icon className="h-4 w-4" aria-hidden="true" />
                 <span>{desktopLabel}</span>
               </NavLink>
             ))}
           </nav>

           <div className="flex shrink-0 items-center gap-2">
             <button
               type="button"
               aria-label={scale === 'lg' ? 'Voltar à fonte padrão' : 'Ativar fonte maior'}
               aria-pressed={scale === 'lg'}
               onClick={() => setScale(scale === 'lg' ? 'md' : 'lg')}
               className={`inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border text-sm font-bold lg:hidden ${scale === 'lg' ? 'border-[var(--ink-primary)] bg-[var(--ink-primary)] text-white' : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--ink-primary)]'}`}
             >
               A+
             </button>
             {/* Seletor de tamanho de fonte persistido no localStorage */}
             <div
               className="hidden items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-0.5 lg:inline-flex"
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

             <NavLink to="/entrar" aria-label={user ? `Conta de ${user.displayName}` : 'Entrar'} className={({ isActive }) => `${navClass({ isActive })} min-h-11 min-w-11 justify-center lg:min-w-0`}>
              {user ? (
                <>
                  <UserCheck className="h-4 w-4" />
                   <span className="hidden max-w-28 truncate lg:inline">{user.displayName}</span>
                </>
              ) : (
                <>
                  <LogIn className="h-4 w-4" />
                   <span className="hidden lg:inline">Entrar</span>
                </>
              )}
            </NavLink>
          </div>
        </div>
       </header>

       <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--border-subtle)] bg-white pb-[env(safe-area-inset-bottom)] lg:hidden" aria-label="Navegação principal">
          <div className="mx-auto flex max-w-5xl gap-0.5 px-2 py-1.5">
            {navItems.map(({ to, label, mobileLabel, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                aria-label={label.includes(mobileLabel) ? label : `${mobileLabel} — ${label}`}
                className={({ isActive }) => `flex min-h-14 min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-xl px-0.5 text-xs font-bold ${isActive ? 'bg-[var(--brand-teal-soft)] text-[var(--brand-teal-dark)]' : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-canvas)]'}`}
              >
                <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span className="text-center leading-tight">{mobileLabel}</span>
             </NavLink>
           ))}
         </div>
       </nav>

       <main id="main-content" tabIndex={-1} className="mx-auto max-w-5xl px-4 pb-6 pt-5 focus:outline-none lg:py-6">
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/sobre" element={<AboutPage />} />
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
      <Footer />
    </div>
    </TelemetryConsentProvider>
    </UnsavedChangesProvider>
  );
}

export default App;
