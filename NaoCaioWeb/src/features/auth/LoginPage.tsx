import { useState, type FormEvent } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  KeyRound,
  LogOut,
  Mail,
  Wrench,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../shared/auth/AuthContext';

export function LoginPage() {
  const { user, requestOtp, confirmOtp, logout } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleEmailSubmit(e: FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setError(null);
    setStatusMessage(null);
    setLoading(true);
    try {
      const response = await requestOtp(email.trim());
      if (response.directLogin) {
        navigate('/builder');
        return;
      }
      setEmail(email.trim());
      setStep('code');
      setStatusMessage(response.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao solicitar código.');
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifySubmit(e: FormEvent) {
    e.preventDefault();
    if (!code.trim()) return;
    setError(null);
    setLoading(true);
    try {
      await confirmOtp(email.trim(), code.trim());
      navigate('/builder');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Código inválido.');
    } finally {
      setLoading(false);
    }
  }

  if (user) {
    return (
      <div className="mx-auto max-w-lg rounded-3xl border border-[var(--border-subtle)] bg-white p-6 shadow-sm sm:p-8">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-teal-soft)] px-3 py-1 text-xs font-bold text-[var(--brand-teal)]">
          <CheckCircle2 className="h-3.5 w-3.5" />
          Sessão ativa
        </span>
        <h1 className="font-display mt-3 text-2xl font-extrabold text-[var(--ink-primary)]">
          Olá, {user.displayName}
        </h1>
        <p className="mt-1 text-sm text-[var(--ink-secondary)]">
          {user.email} · Perfil <strong>{user.role}</strong>
        </p>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-[var(--bg-canvas)] p-4">
            <p className="text-xs font-semibold text-[var(--ink-secondary)]">Partidas vinculadas</p>
            <p className="font-display mt-1 text-2xl font-extrabold text-[var(--ink-primary)]">
              {user.totalSessions}
            </p>
          </div>
          <div className="rounded-2xl bg-[var(--bg-canvas)] p-4">
            <p className="text-xs font-semibold text-[var(--ink-secondary)]">Concluídas</p>
            <p className="font-display mt-1 text-2xl font-extrabold text-[var(--brand-teal)]">
              {user.completedSessions}
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-2.5">
          <Link
            to="/simulador"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--brand-teal)] px-4 py-2.5 text-sm font-bold text-white transition hover:opacity-95"
          >
            <span>Ir para o Simulador</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            to="/builder"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-white px-4 py-2.5 text-sm font-bold text-[var(--ink-primary)] hover:bg-[var(--bg-canvas)]"
          >
            <Wrench className="h-4 w-4" />
            <span>Abrir Builder</span>
          </Link>
          <button
            type="button"
            onClick={() => void logout()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] px-4 py-2.5 text-sm font-bold text-[var(--alert-coral)] hover:bg-[var(--alert-coral-soft)]"
          >
            <LogOut className="h-4 w-4" />
            <span>Sair</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg">
      <div className="rounded-3xl border border-[var(--border-subtle)] bg-white p-6 shadow-sm sm:p-8">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-canvas)] px-3 py-1 text-xs font-bold text-[var(--ink-secondary)]">
          <KeyRound className="h-3.5 w-3.5 text-[var(--brand-teal)]" />
          Login sem senha (OTP por e-mail)
        </span>

        <h1 className="font-display mt-3 text-2xl font-extrabold text-[var(--ink-primary)]">
          {step === 'email' ? 'Salvar sua evolução no NãoCaio' : 'Digite o código de 6 dígitos'}
        </h1>
        <p className="mt-1 text-sm text-[var(--ink-secondary)]">
          {step === 'email'
            ? 'Ao entrar, suas partidas jogadas neste navegador são vinculadas automaticamente à sua conta.'
            : `Enviamos um código temporário para ${email}.`}
        </p>

        {error && (
          <div className="mt-4 rounded-2xl border border-[var(--alert-coral)]/40 bg-[var(--alert-coral-soft)] px-4 py-3 text-xs font-semibold text-[var(--alert-coral)]">
            {error}
          </div>
        )}

        {statusMessage && (
          <div className="mt-4 rounded-2xl bg-[var(--brand-teal-soft)]/70 px-4 py-3 text-xs font-semibold text-[var(--brand-teal)]">
            {statusMessage}
          </div>
        )}

        {step === 'email' ? (
          <form onSubmit={handleEmailSubmit} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="block text-xs font-bold uppercase tracking-wide text-[var(--ink-secondary)]"
              >
                E-mail
              </label>
              <div className="mt-1.5 flex items-center gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2.5 focus-within:border-[var(--brand-teal)]">
                <Mail className="h-4 w-4 text-[var(--ink-secondary)]" />
                <input
                  id="login-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="voce@exemplo.com"
                  className="w-full bg-transparent text-sm text-[var(--ink-primary)] outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[var(--ink-primary)] px-5 py-3 text-sm font-bold text-white transition hover:opacity-95 disabled:opacity-50"
            >
              <span>{loading ? 'Enviando...' : 'Receber código de acesso'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifySubmit} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="login-code"
                className="block text-xs font-bold uppercase tracking-wide text-[var(--ink-secondary)]"
              >
                Código de 6 dígitos
              </label>
              <input
                id="login-code"
                type="text"
                inputMode="numeric"
                maxLength={6}
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="000000"
                className="font-mono-code mt-1.5 w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-3 text-center text-xl font-bold tracking-[0.4em] text-[var(--ink-primary)] outline-none focus:border-[var(--brand-teal)]"
              />
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setStep('email');
                  setCode('');
                  setError(null);
                }}
                className="rounded-2xl border border-[var(--border-subtle)] px-4 py-3 text-xs font-bold text-[var(--ink-secondary)] hover:bg-[var(--bg-canvas)]"
              >
                Trocar e-mail
              </button>
              <button
                type="submit"
                disabled={loading}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-[var(--brand-teal)] px-5 py-3 text-sm font-bold text-white transition hover:opacity-95 disabled:opacity-50"
              >
                <span>{loading ? 'Verificando...' : 'Confirmar e entrar'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
