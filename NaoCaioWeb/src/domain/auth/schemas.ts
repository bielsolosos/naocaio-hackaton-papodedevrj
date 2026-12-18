import { z } from 'zod';

const emailSchema = z.email('Informe um e-mail válido.');
const passwordSchema = z.string().min(8, 'A senha precisa ter pelo menos 8 caracteres.').max(72, 'A senha pode ter no máximo 72 caracteres.');

export const authFormSchema = z.object({
  mode: z.enum(['login', 'register', 'forgot-request', 'forgot-reset']),
  email: z.string(),
  password: z.string(),
  displayName: z.string(),
  code: z.string(),
}).superRefine((values, context) => {
  const email = emailSchema.safeParse(values.email.trim());
  if (!email.success) context.addIssue({ code: 'custom', path: ['email'], message: email.error.issues[0]?.message ?? 'E-mail inválido.' });

  if (values.mode === 'login' || values.mode === 'register' || values.mode === 'forgot-reset') {
    const password = passwordSchema.safeParse(values.password);
    if (!password.success) context.addIssue({ code: 'custom', path: ['password'], message: password.error.issues[0]?.message ?? 'Senha inválida.' });
  }
  if (values.mode === 'register' && !values.displayName.trim()) {
    context.addIssue({ code: 'custom', path: ['displayName'], message: 'Informe um apelido.' });
  }
  if (values.mode === 'forgot-reset' && !/^\d{6}$/.test(values.code)) {
    context.addIssue({ code: 'custom', path: ['code'], message: 'Informe o código de 6 dígitos.' });
  }
});

export type AuthFormValues = z.infer<typeof authFormSchema>;

export const tokenResponseSchema = z.object({
  accessToken: z.string().min(1),
  refreshToken: z.string().min(1),
  user: z.object({
    id: z.string(),
    email: z.string(),
    displayName: z.string(),
    role: z.string(),
    totalSessions: z.number(),
    completedSessions: z.number(),
  }),
});

export const resetRequestResponseSchema = z.object({
  message: z.string(),
  expiresInSeconds: z.number(),
  cooldownSeconds: z.number(),
});

export const displayNameSchema = z.object({
  displayName: z.string().trim().min(1, 'Informe um apelido.').max(80, 'Use no máximo 80 caracteres.'),
});

export const passwordChangeSchema = z.object({
  currentPassword: z.string().min(1, 'Informe sua senha atual.'),
  newPassword: passwordSchema,
  confirmPassword: z.string().min(1, 'Confirme a nova senha.'),
}).refine((values) => values.newPassword === values.confirmPassword, {
  path: ['confirmPassword'],
  message: 'As senhas não coincidem.',
});
