import { lazy, Suspense } from 'react';
import { BarChart3, LogIn, Radio, Smartphone, UserCheck, Wrench } from 'lucide-react';
import { Link, NavLink, Navigate, Route, Routes } from 'react-router-dom';
import { BuilderPreview } from './features/builder/BuilderPreview';
import { CommunityStatsView } from './features/community/CommunityStatsView';
import { LandingPage } from './features/landing/LandingPage';
import { PhoneSimulator } from './features/phone/PhoneSimulator';
import { RadarPreview } from './features/radar/RadarPreview';
import { Logo } from './shared/Logo';
import { useAuth } from './shared/auth/AuthContext';
import { useFontScale, type FontScale } from './shared/hooks/useFontScale';

const LoginPage = lazy(() => import('./features/auth/LoginPage').then((module) => ({ default: module.LoginPage })));

const FONT_OPTIONS: { value: FontScale; label: string; title: string }[] = [
  { value: 'sm', label: 'A-', title: 'Fonte menor' },
  { value: 'md', label: 'A', title: 'Fonte padrão' },
  { value: 'lg', label: 'A+', title: 'Fonte maior' },
];

export function App() {
  const { scale, setScale } = useFontScale();
  const { user } = useAuth();

  const navClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
      isActive
        ? 'bg-[var(--brand-teal)] text-white'
        : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-canvas)]'
    }`;

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      <header className="sticky top-0 z-20 border-b border-[var(--border-subtle)] bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <Link to="/" aria-label="Início NãoCaio">
            <Logo />
          </Link>

          <nav className="flex items-center gap-1.5" aria-label="Navegação principal">
            <NavLink to="/simulador" className={navClass}>
              <Smartphone className="h-4 w-4" />
              <span>Simulador</span>
            </NavLink>
            <NavLink to="/radar" className={navClass}>
              <Radio className="h-4 w-4" />
              <span>Radar</span>
            </NavLink>
            <NavLink to="/builder" className={navClass}>
              <Wrench className="h-4 w-4" />
              <span>Builder</span>
            </NavLink>
            <NavLink to="/estatisticas" className={navClass}>
              <BarChart3 className="h-4 w-4" />
              <span>Estatísticas</span>
            </NavLink>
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
                  title={opt.title}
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

            <NavLink to="/entrar" className={navClass}>
              {user ? (
                <>
                  <UserCheck className="h-4 w-4" />
                  <span>{user.displayName}</span>
                </>
              ) : (
                <>
                  <LogIn className="h-4 w-4" />
                  <span>Entrar</span>
                </>
              )}
            </NavLink>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6">
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/simulador" element={<PhoneSimulator />} />
          <Route path="/radar" element={<RadarPreview />} />
          <Route path="/builder" element={<BuilderPreview />} />
          <Route path="/estatisticas" element={<CommunityStatsView />} />
          <Route path="/entrar" element={<Suspense fallback={<p className="py-12 text-center text-sm text-[var(--ink-secondary)]">Carregando...</p>}><LoginPage /></Suspense>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
