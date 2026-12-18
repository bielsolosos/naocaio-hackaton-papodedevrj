# Autenticação — NãoCaio

A API usa e-mail e senha com hash BCrypt. O cadastro cria contas `USER`; o login emite access token JWT e refresh token persistido. No login e cadastro, sessões anônimas do `clientToken` informado são vinculadas à conta.

## Endpoints

- `POST /api/auth/register` — `{ "email", "password", "displayName?", "clientToken?" }`
- `POST /api/auth/login` — `{ "email", "password", "clientToken?" }`
- `POST /api/auth/password/forgot` — `{ "email" }`; solicita código OTP de seis dígitos por e-mail. O código expira, tem cooldown e máximo de tentativas configuráveis.
- `POST /api/auth/password/reset` — `{ "email", "code", "newPassword" }`
- `POST /api/auth/refresh` e `POST /api/auth/logout` — rotação e revogação de refresh token.
- `GET /api/auth/config` e `GET /api/users/me` — configuração pública e perfil autenticado.
- `PATCH /api/users/me` — atualiza o apelido da própria conta.
- `PUT /api/users/me/password` — troca a senha com confirmação da senha atual, revoga os outros refresh tokens e devolve tokens para manter a sessão atual.

O OTP é armazenado como hash BCrypt e enviado por `OtpDeliveryChannel`: Resend em produção ou canal de log em desenvolvimento. O template HTML permanece em `NaoCaioApi/src/main/resources/templates/email/otp-login.html`.

## Papel MASTER

Configure `AUTH_MASTER_EMAIL` e `AUTH_MASTER_PASSWORD` no ambiente do servidor para criar, no startup, uma conta `MASTER` caso o e-mail ainda não exista. A senha nunca é gravada em texto puro. `/api/admin/**` requer `ROLE_MASTER`; endpoints disponíveis: `GET /api/admin/overview` e `POST /api/admin/episodes/{id}/promote`.

Depois de iniciar a API com essas variáveis, entre pela rota `/entrar` com as credenciais configuradas. A opção **Curadoria** aparece na navegação e na página da conta quando o papel `MASTER` é carregado no perfil.

Veja [product-navigation.md](product-navigation.md) para a matriz de acesso e as regras de visibilidade dos cenários.

## Configuração

| Variável | Finalidade |
| --- | --- |
| `AUTH_JWT_SECRET` | Segredo HMAC para JWT (use valor forte em produção). |
| `AUTH_ACCESS_TOKEN_EXPIRATION_MS` | Duração do access token. |
| `AUTH_REFRESH_TOKEN_EXPIRATION_DAYS` | Duração do refresh token. |
| `AUTH_OTP_DELIVERY_ENABLED` | Ativa envio externo via Resend. |
| `AUTH_OTP_EXPIRATION_MINUTES` | Validade do código de recuperação. |
| `AUTH_OTP_COOLDOWN_SECONDS` | Intervalo mínimo entre códigos por conta. |
| `AUTH_OTP_MAX_ATTEMPTS` | Tentativas de validação permitidas. |
| `AUTH_MASTER_EMAIL` / `AUTH_MASTER_PASSWORD` | Credenciais para seed condicional da conta MASTER. Mantenha somente no ambiente seguro do servidor. |
| `RESEND_API_KEY` / `RESEND_FROM` | Configuração do envio via Resend. |

Não há cadastro de avaliador privilegiado nem login automático por lista de e-mails.
