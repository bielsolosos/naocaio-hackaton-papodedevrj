import { useState, type FormEvent } from 'react';
import { ArrowRight, CheckCircle2, KeyRound, LogOut, Wrench } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../shared/auth/AuthContext';

type Tab = 'login' | 'register' | 'forgot';

export function LoginPage() {
  const { user, login, register, forgotPassword, resetPassword, logout } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault(); setError(''); setStatus(''); setLoading(true);
    try {
      if (tab === 'login') { await login(email.trim(), password); navigate('/builder'); }
      else if (tab === 'register') { await register(email.trim(), password, name.trim()); navigate('/builder'); }
      else if (!code) { const result = await forgotPassword(email.trim()); setStatus(result.message); }
      else { await resetPassword(email.trim(), code.trim(), password); setStatus('Senha redefinida. Agora você já pode entrar.'); setTab('login'); setCode(''); }
    } catch (err) { setError(err instanceof Error ? err.message : 'Não foi possível concluir a solicitação.'); }
    finally { setLoading(false); }
  }

  if (user) return <div className="mx-auto max-w-lg rounded-3xl border border-[var(--border-subtle)] bg-white p-6 shadow-sm sm:p-8">
    <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-teal-soft)] px-3 py-1 text-xs font-bold text-[var(--brand-teal)]"><CheckCircle2 className="h-3.5 w-3.5"/>Sessão ativa</span>
    <h1 className="font-display mt-3 text-2xl font-extrabold">Olá, {user.displayName}</h1>
    <p className="mt-1 text-sm text-[var(--ink-secondary)]">{user.email} · Perfil <strong>{user.role}</strong></p>
    <div className="mt-5 grid grid-cols-2 gap-3"><div className="rounded-2xl bg-[var(--bg-canvas)] p-4"><p className="text-xs">Partidas vinculadas</p><p className="mt-1 text-2xl font-extrabold">{user.totalSessions}</p></div><div className="rounded-2xl bg-[var(--bg-canvas)] p-4"><p className="text-xs">Concluídas</p><p className="mt-1 text-2xl font-extrabold text-[var(--brand-teal)]">{user.completedSessions}</p></div></div>
    <div className="mt-6 flex flex-wrap gap-2.5"><Link to="/simulador" className="rounded-xl bg-[var(--brand-teal)] px-4 py-2.5 text-sm font-bold text-white">Ir para o Simulador</Link><Link to="/builder" className="inline-flex items-center gap-1.5 rounded-xl border px-4 py-2.5 text-sm font-bold"><Wrench className="h-4 w-4"/>Abrir Builder</Link><button onClick={() => void logout()} className="inline-flex items-center gap-1.5 rounded-xl border px-4 py-2.5 text-sm font-bold text-[var(--alert-coral)]"><LogOut className="h-4 w-4"/>Sair</button></div>
  </div>;

  const tabs: { key: Tab; label: string }[] = [{ key: 'login', label: 'Entrar' }, { key: 'register', label: 'Criar conta' }, { key: 'forgot', label: 'Esqueci a senha' }];
  return <div className="mx-auto max-w-lg"><div className="rounded-3xl border border-[var(--border-subtle)] bg-white p-6 shadow-sm sm:p-8">
    <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-canvas)] px-3 py-1 text-xs font-bold text-[var(--ink-secondary)]"><KeyRound className="h-3.5 w-3.5 text-[var(--brand-teal)]"/>Acesso NãoCaio</span>
    <h1 className="font-display mt-3 text-2xl font-extrabold">Salve sua evolução</h1>
    <p className="mt-1 text-sm text-[var(--ink-secondary)]">Entre ou crie uma conta para vincular suas partidas deste navegador.</p>
    <div className="mt-5 grid grid-cols-3 gap-1 rounded-xl bg-[var(--bg-canvas)] p-1" role="tablist">{tabs.map(item => <button key={item.key} type="button" role="tab" aria-selected={tab === item.key} onClick={() => { setTab(item.key); setCode(''); setError(''); setStatus(''); }} className={`rounded-lg px-2 py-2 text-xs font-bold ${tab === item.key ? 'bg-white text-[var(--brand-teal)] shadow-sm' : 'text-[var(--ink-secondary)]'}`}>{item.label}</button>)}</div>
    {error && <div role="alert" className="mt-4 rounded-2xl border border-[var(--alert-coral)]/40 bg-[var(--alert-coral-soft)] px-4 py-3 text-sm font-semibold text-[var(--alert-coral)]">{error}</div>}
    {status && <div role="status" className="mt-4 rounded-2xl bg-[var(--brand-teal-soft)]/70 px-4 py-3 text-sm font-semibold text-[var(--brand-teal)]">{status}</div>}
    <form onSubmit={submit} className="mt-5 space-y-4">
      {tab === 'register' && <label className="block text-xs font-bold uppercase tracking-wide text-[var(--ink-secondary)]">Apelido<input required maxLength={80} value={name} onChange={e => setName(e.target.value)} className="mt-1.5 w-full rounded-2xl border bg-[var(--bg-canvas)] px-4 py-3 text-sm font-normal normal-case text-[var(--ink-primary)]"/></label>}
      <label className="block text-xs font-bold uppercase tracking-wide text-[var(--ink-secondary)]">E-mail<input required type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="voce@exemplo.com" className="mt-1.5 w-full rounded-2xl border bg-[var(--bg-canvas)] px-4 py-3 text-sm font-normal normal-case text-[var(--ink-primary)]"/></label>
      {tab === 'forgot' && (status || code) && <label className="block text-xs font-bold uppercase tracking-wide text-[var(--ink-secondary)]">Código de 6 dígitos<input required inputMode="numeric" maxLength={6} value={code} onChange={e => setCode(e.target.value.replace(/\D/g, ''))} className="mt-1.5 w-full rounded-2xl border bg-[var(--bg-canvas)] px-4 py-3 text-center font-mono text-lg tracking-[0.4em]"/></label>}
      {(tab !== 'forgot' || Boolean(code)) && <label className="block text-xs font-bold uppercase tracking-wide text-[var(--ink-secondary)]">{tab === 'forgot' ? 'Nova senha' : 'Senha'}<input required type="password" minLength={8} maxLength={72} autoComplete={tab === 'login' ? 'current-password' : 'new-password'} value={password} onChange={e => setPassword(e.target.value)} className="mt-1.5 w-full rounded-2xl border bg-[var(--bg-canvas)] px-4 py-3 text-sm font-normal normal-case text-[var(--ink-primary)]"/><span className="mt-1 block text-[10px] font-normal normal-case">Use pelo menos 8 caracteres.</span></label>}
      <button type="submit" disabled={loading} className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[var(--ink-primary)] px-5 py-3 text-sm font-bold text-white disabled:opacity-50"><span>{loading ? 'Aguarde...' : tab === 'login' ? 'Entrar' : tab === 'register' ? 'Criar conta' : code ? 'Redefinir senha' : 'Enviar código'}</span><ArrowRight className="h-4 w-4"/></button>
    </form>
  </div></div>;
}
