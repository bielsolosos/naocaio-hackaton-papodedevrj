import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { ArrowRight, CheckCircle2, KeyRound, LogOut, Wrench } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { authFormSchema, type AuthFormValues } from '../../domain/auth/schemas';
import { useAuth } from '../../shared/auth/AuthContext';

type Tab = 'login' | 'register' | 'forgot';

const TAB_OPTIONS: { key: Tab; label: string }[] = [
  { key: 'login', label: 'Entrar' },
  { key: 'register', label: 'Criar conta' },
  { key: 'forgot', label: 'Esqueci a senha' },
];

export function LoginPage() {
  const { user, login, register, forgotPassword, resetPassword, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [tab, setTab] = useState<Tab>('login');
  const [status, setStatus] = useState('');
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);
  const {
    register: registerField,
    handleSubmit,
    setValue,
    watch,
    clearErrors,
    formState: { errors },
  } = useForm<AuthFormValues>({
    resolver: zodResolver(authFormSchema),
    mode: 'onBlur',
    reValidateMode: 'onChange',
    defaultValues: { mode: 'login', email: '', password: '', displayName: '', code: '' },
  });

  const mode = watch('mode');
  const isResetStep = mode === 'forgot-reset';

  function returnDestination(fallback: string): string {
    const from = (location.state as { from?: unknown } | null)?.from;
    return typeof from === 'string' && from.startsWith('/') && !from.startsWith('//') ? from : fallback;
  }

  function switchTab(nextTab: Tab) {
    setTab(nextTab);
    setValue('mode', nextTab === 'forgot' ? 'forgot-request' : nextTab);
    setValue('code', '');
    setStatus('');
    setServerError('');
    clearErrors();
  }

  const onSubmit: SubmitHandler<AuthFormValues> = async (values) => {
    setServerError('');
    setStatus('');
    setLoading(true);
    try {
      if (values.mode === 'login') {
        await login(values.email.trim(), values.password);
        navigate(returnDestination('/'), { replace: true });
      } else if (values.mode === 'register') {
        await register(values.email.trim(), values.password, values.displayName.trim());
        navigate(returnDestination('/simulador'), { replace: true });
      } else if (values.mode === 'forgot-request') {
        const response = await forgotPassword(values.email.trim());
        setStatus(response.message);
        setValue('mode', 'forgot-reset');
      } else {
        await resetPassword(values.email.trim(), values.code.trim(), values.password);
        setStatus('Senha redefinida. Agora você já pode entrar.');
        setValue('password', '');
        setValue('code', '');
        setValue('mode', 'login');
        setTab('login');
      }
    } catch (error) {
      setServerError(error instanceof Error ? error.message : 'Não foi possível concluir a solicitação.');
    } finally {
      setLoading(false);
    }
  };

  async function resendResetCode() {
    setServerError('');
    setLoading(true);
    try {
      const email = watch('email').trim();
      const response = await forgotPassword(email);
      setStatus(response.message);
    } catch (error) {
      setServerError(error instanceof Error ? error.message : 'Não foi possível enviar o código.');
    } finally {
      setLoading(false);
    }
  }

  if (user) {
    return (
      <div className="mx-auto max-w-lg rounded-3xl border border-[var(--border-subtle)] bg-white p-6 shadow-sm sm:p-8">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-teal-soft)] px-3 py-1 text-xs font-bold text-[var(--brand-teal)]">
          <CheckCircle2 className="h-3.5 w-3.5" />Sessão ativa
        </span>
        <h1 className="font-display mt-3 text-2xl font-extrabold">Olá, {user.displayName}</h1>
        <p className="mt-1 text-sm text-[var(--ink-secondary)]">{user.email} · Perfil <strong>{user.role}</strong></p>
        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-[var(--bg-canvas)] p-4"><p className="text-xs">Partidas vinculadas</p><p className="mt-1 text-2xl font-extrabold">{user.totalSessions}</p></div>
          <div className="rounded-2xl bg-[var(--bg-canvas)] p-4"><p className="text-xs">Concluídas</p><p className="mt-1 text-2xl font-extrabold text-[var(--brand-teal)]">{user.completedSessions}</p></div>
        </div>
        <div className="mt-6 flex flex-wrap gap-2.5">
          <Link to="/simulador" className="rounded-xl bg-[var(--brand-teal)] px-4 py-2.5 text-sm font-bold text-white">Ir para o Simulador</Link>
          <Link to="/builder" className="inline-flex items-center gap-1.5 rounded-xl border px-4 py-2.5 text-sm font-bold"><Wrench className="h-4 w-4"/>Abrir Builder</Link>
          <button type="button" onClick={() => void logout()} className="inline-flex items-center gap-1.5 rounded-xl border px-4 py-2.5 text-sm font-bold text-[var(--alert-coral)]"><LogOut className="h-4 w-4"/>Sair</button>
        </div>
      </div>
    );
  }

  const inputClass = 'mt-1.5 w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-3 text-sm font-normal normal-case text-[var(--ink-primary)] focus-visible:border-[var(--brand-teal)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-teal)]';
  const fieldErrorClass = 'mt-1 block text-xs font-semibold text-[var(--alert-coral)]';
  const activeTab = mode === 'forgot-request' || mode === 'forgot-reset' ? 'forgot' : mode;
  return (
    <div className="mx-auto max-w-lg">
      <div className="rounded-3xl border border-[var(--border-subtle)] bg-white p-6 shadow-sm sm:p-8">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-canvas)] px-3 py-1 text-xs font-bold text-[var(--ink-secondary)]"><KeyRound className="h-3.5 w-3.5 text-[var(--brand-teal)]"/>Acesso NãoCaio</span>
        <h1 className="font-display mt-3 text-2xl font-extrabold">Salve sua evolução</h1>
        <p className="mt-1 text-sm text-[var(--ink-secondary)]">Entre ou crie uma conta para vincular suas partidas deste navegador.</p>
        <div className="mt-5 grid grid-cols-3 gap-1 rounded-xl bg-[var(--bg-canvas)] p-1" role="group" aria-label="Opções de acesso">
          {TAB_OPTIONS.map((option) => (
            <button key={option.key} type="button" aria-pressed={activeTab === option.key} onClick={() => switchTab(option.key)} className={`rounded-lg px-2 py-2 text-xs font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--brand-teal)] ${activeTab === option.key ? 'bg-white text-[var(--brand-teal)] shadow-sm' : 'text-[var(--ink-secondary)]'}`}>
              {option.label}
            </button>
          ))}
        </div>
        {serverError && <div role="alert" className="mt-4 rounded-2xl border border-[var(--alert-coral)]/40 bg-[var(--alert-coral-soft)] px-4 py-3 text-sm font-semibold text-[var(--alert-coral)]">{serverError}</div>}
        {status && <div role="status" className="mt-4 rounded-2xl bg-[var(--brand-teal-soft)]/70 px-4 py-3 text-sm font-semibold text-[var(--brand-teal)]">{status}</div>}

        <form noValidate onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4">
          {tab === 'register' && (
            <label className="block text-xs font-bold uppercase tracking-wide text-[var(--ink-secondary)]">Apelido
              <input autoComplete="nickname" aria-invalid={Boolean(errors.displayName)} aria-describedby={errors.displayName ? 'display-name-error' : undefined} {...registerField('displayName')} maxLength={80} className={inputClass} />
              {errors.displayName?.message && <span id="display-name-error" className={fieldErrorClass}>{errors.displayName.message}</span>}
            </label>
          )}
          <label className="block text-xs font-bold uppercase tracking-wide text-[var(--ink-secondary)]">E-mail
            <input autoComplete="email" type="email" aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'email-error' : undefined} {...registerField('email')} placeholder="voce@exemplo.com" className={inputClass} />
            {errors.email?.message && <span id="email-error" className={fieldErrorClass}>{errors.email.message}</span>}
          </label>
          {isResetStep && (
            <label className="block text-xs font-bold uppercase tracking-wide text-[var(--ink-secondary)]">Código de 6 dígitos
              <input inputMode="numeric" autoComplete="one-time-code" aria-invalid={Boolean(errors.code)} aria-describedby={errors.code ? 'code-error' : undefined} {...registerField('code')} maxLength={6} onChange={(event) => setValue('code', event.target.value.replace(/\D/g, ''), { shouldValidate: true })} className={`${inputClass} text-center font-mono text-lg tracking-[0.4em]`} />
              {errors.code?.message && <span id="code-error" className={fieldErrorClass}>{errors.code.message}</span>}
            </label>
          )}
          {(tab !== 'forgot' || isResetStep) && (
            <label className="block text-xs font-bold uppercase tracking-wide text-[var(--ink-secondary)]">{isResetStep ? 'Nova senha' : 'Senha'}
              <input type="password" autoComplete={tab === 'login' ? 'current-password' : 'new-password'} aria-invalid={Boolean(errors.password)} aria-describedby={errors.password ? 'password-error' : undefined} {...registerField('password')} maxLength={72} className={inputClass} />
              {errors.password?.message && <span id="password-error" className={fieldErrorClass}>{errors.password.message}</span>}
              <span className="mt-1 block text-[10px] font-normal normal-case">Use pelo menos 8 caracteres.</span>
            </label>
          )}
          <button type="submit" disabled={loading} className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[var(--ink-primary)] px-5 py-3 text-sm font-bold text-white disabled:opacity-50">
            <span>{loading ? 'Aguarde...' : tab === 'login' ? 'Entrar' : tab === 'register' ? 'Criar conta' : isResetStep ? 'Redefinir senha' : 'Enviar código'}</span><ArrowRight className="h-4 w-4" />
          </button>
          {isResetStep && <button type="button" onClick={() => void resendResetCode()} disabled={loading} className="w-full text-xs font-bold text-[var(--brand-teal)] underline disabled:opacity-50">Reenviar código</button>}
        </form>
      </div>
    </div>
  );
}
