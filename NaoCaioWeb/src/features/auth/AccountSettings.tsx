import { useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { CheckCircle2, KeyRound, LogOut, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { UserProfile } from '../../domain/auth/types';
import { displayNameSchema, passwordChangeSchema } from '../../domain/auth/schemas';
import { useAuth } from '../../shared/auth/AuthContext';
import { z } from 'zod';

type DisplayNameValues = z.infer<typeof displayNameSchema>;
type PasswordValues = z.infer<typeof passwordChangeSchema>;

export function AccountSettings({ user }: { user: UserProfile }) {
  const { updateProfile, changePassword, logout } = useAuth();
  const [profileStatus, setProfileStatus] = useState('');
  const [passwordStatus, setPasswordStatus] = useState('');
  const [profileError, setProfileError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  const profileForm = useForm<DisplayNameValues>({
    resolver: zodResolver(displayNameSchema),
    defaultValues: { displayName: user.displayName },
    mode: 'onBlur',
  });
  const passwordForm = useForm<PasswordValues>({
    resolver: zodResolver(passwordChangeSchema),
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
    mode: 'onBlur',
  });

  useEffect(() => {
    profileForm.reset({ displayName: user.displayName });
  }, [profileForm, user.displayName]);

  const saveDisplayName: SubmitHandler<DisplayNameValues> = async ({ displayName }) => {
    setSavingProfile(true);
    setProfileStatus('');
    setProfileError('');
    try {
      await updateProfile(displayName);
      setProfileStatus('Apelido atualizado.');
    } catch (error) {
      setProfileError(error instanceof Error ? error.message : 'Não foi possível salvar o apelido.');
    } finally {
      setSavingProfile(false);
    }
  };

  const savePassword: SubmitHandler<PasswordValues> = async ({ currentPassword, newPassword }) => {
    setSavingPassword(true);
    setPasswordStatus('');
    setPasswordError('');
    try {
      await changePassword(currentPassword, newPassword);
      passwordForm.reset();
      setPasswordStatus('Senha alterada. Esta conta foi mantida conectada e as outras sessões foram encerradas.');
    } catch (error) {
      setPasswordError(error instanceof Error ? error.message : 'Não foi possível trocar a senha.');
    } finally {
      setSavingPassword(false);
    }
  };

  const inputClass = 'mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm outline-none focus-visible:border-[var(--brand-teal)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-teal)]';
  const errorClass = 'mt-1 block text-xs font-semibold text-[var(--alert-coral)]';

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <section className="rounded-3xl border border-[var(--border-subtle)] bg-white p-6 shadow-sm">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-teal-soft)] px-3 py-1 text-xs font-bold text-[var(--brand-teal)]">
          <CheckCircle2 className="h-3.5 w-3.5" />Conta conectada
        </span>
        <div className="mt-3 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-extrabold">Sua conta</h1>
            <p className="mt-1 text-sm text-[var(--ink-secondary)]">{user.email} · Perfil <strong>{user.role}</strong></p>
          </div>
          {user.role === 'MASTER' && (
            <Link to="/admin" className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--ink-primary)] px-3.5 py-2.5 text-xs font-bold text-white">
              <ShieldCheck className="h-4 w-4" />Abrir Curadoria
            </Link>
          )}
        </div>
        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-[var(--bg-canvas)] p-4"><p className="text-xs text-[var(--ink-secondary)]">Partidas vinculadas</p><p className="font-display mt-1 text-2xl font-extrabold">{user.totalSessions}</p></div>
          <div className="rounded-2xl bg-[var(--bg-canvas)] p-4"><p className="text-xs text-[var(--ink-secondary)]">Concluídas</p><p className="font-display mt-1 text-2xl font-extrabold text-[var(--brand-teal)]">{user.completedSessions}</p></div>
        </div>
      </section>

      <section className="rounded-3xl border border-[var(--border-subtle)] bg-white p-6 shadow-sm">
        <h2 className="font-display text-lg font-extrabold">Apelido</h2>
        <p className="mt-1 text-sm text-[var(--ink-secondary)]">Este nome aparece nos seus cenários da Comunidade.</p>
        {profileError && <p role="alert" className="mt-3 rounded-xl bg-[var(--alert-coral-soft)] p-3 text-sm font-semibold text-[var(--alert-coral)]">{profileError}</p>}
        {profileStatus && <p role="status" className="mt-3 rounded-xl bg-[var(--brand-teal-soft)] p-3 text-sm font-semibold text-[var(--brand-teal)]">{profileStatus}</p>}
        <form noValidate onSubmit={profileForm.handleSubmit(saveDisplayName)} className="mt-4 flex flex-wrap items-start gap-2">
          <label className="min-w-52 flex-1 text-xs font-bold text-[var(--ink-secondary)]">Nome de exibição
            <input {...profileForm.register('displayName')} maxLength={80} autoComplete="nickname" aria-invalid={Boolean(profileForm.formState.errors.displayName)} className={inputClass} />
            {profileForm.formState.errors.displayName?.message && <span className={errorClass}>{profileForm.formState.errors.displayName.message}</span>}
          </label>
          <button type="submit" disabled={savingProfile} className="mt-5 rounded-xl bg-[var(--brand-teal)] px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50">
            {savingProfile ? 'Salvando...' : 'Salvar apelido'}
          </button>
        </form>
      </section>

      <section className="rounded-3xl border border-[var(--border-subtle)] bg-white p-6 shadow-sm">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[var(--ink-secondary)]"><KeyRound className="h-4 w-4 text-[var(--brand-teal)]" />Segurança</span>
        <h2 className="font-display mt-2 text-lg font-extrabold">Trocar senha</h2>
        <p className="mt-1 text-sm text-[var(--ink-secondary)]">Confirme a senha atual para proteger sua conta. As outras sessões serão encerradas.</p>
        {passwordError && <p role="alert" className="mt-3 rounded-xl bg-[var(--alert-coral-soft)] p-3 text-sm font-semibold text-[var(--alert-coral)]">{passwordError}</p>}
        {passwordStatus && <p role="status" className="mt-3 rounded-xl bg-[var(--brand-teal-soft)] p-3 text-sm font-semibold text-[var(--brand-teal)]">{passwordStatus}</p>}
        <form noValidate onSubmit={passwordForm.handleSubmit(savePassword)} className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="text-xs font-bold text-[var(--ink-secondary)] sm:col-span-2">Senha atual
            <input type="password" autoComplete="current-password" {...passwordForm.register('currentPassword')} aria-invalid={Boolean(passwordForm.formState.errors.currentPassword)} className={inputClass} />
            {passwordForm.formState.errors.currentPassword?.message && <span className={errorClass}>{passwordForm.formState.errors.currentPassword.message}</span>}
          </label>
          <label className="text-xs font-bold text-[var(--ink-secondary)]">Nova senha
            <input type="password" autoComplete="new-password" {...passwordForm.register('newPassword')} aria-invalid={Boolean(passwordForm.formState.errors.newPassword)} className={inputClass} />
            {passwordForm.formState.errors.newPassword?.message && <span className={errorClass}>{passwordForm.formState.errors.newPassword.message}</span>}
          </label>
          <label className="text-xs font-bold text-[var(--ink-secondary)]">Confirmar nova senha
            <input type="password" autoComplete="new-password" {...passwordForm.register('confirmPassword')} aria-invalid={Boolean(passwordForm.formState.errors.confirmPassword)} className={inputClass} />
            {passwordForm.formState.errors.confirmPassword?.message && <span className={errorClass}>{passwordForm.formState.errors.confirmPassword.message}</span>}
          </label>
          <button type="submit" disabled={savingPassword} className="rounded-xl bg-[var(--ink-primary)] px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50 sm:col-span-2">
            {savingPassword ? 'Atualizando...' : 'Atualizar senha'}
          </button>
        </form>
      </section>

      <button type="button" onClick={() => void logout()} className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-white px-4 py-2.5 text-sm font-bold text-[var(--alert-coral)]">
        <LogOut className="h-4 w-4" />Sair da conta
      </button>
    </div>
  );
}
