# Autenticação Passwordless (OTP + JWT) — NãoCaio / Nac

Este documento descreve a arquitetura de autenticação da API (`NaoCaioApi`) e do frontend (`NaoCaioWeb`), inspirada no módulo de segurança do Noto e adaptada para **MongoDB** e **Spring Security stateless**.

## 1. Princípio de Acesso

- **Jogar e consultar estatísticas é 100% público:** `/api/episodes/**`, `/api/sessions/**`, `/api/analytics/**`, `/api/radar/**` e `/api/auth/**` não exigem login para não criar atrito para quem quer treinar.
- **Salvar evolução e criar cenários exige autenticação:** `/api/users/**` e as futuras rotas `/api/builder/**` exigem `Authorization: Bearer <accessToken>`.

## 2. Fluxo Completo

```text
1. Usuário informa o e-mail em /entrar (POST /api/auth/otp/send + clientToken)
   ├── Se o e-mail estiver na lista privada AUTH_DEMO_EMAILS (env do servidor):
   │     └── Retorna directLogin=true + accessToken + refreshToken (para testes/banca).
   └── Caso contrário:
         ├── Cria UserAccount se ainda não existir (cadastro sem fricção).
         ├── Valida cooldown anti-spam e invalida OTPs pendentes anteriores.
         ├── Gera código numérico de 6 dígitos (SecureRandom) e salva codeHash (BCrypt) em email_login_otps.
         └── Dispara via interface OtpDeliveryChannel (Resend ou Log).

2. Usuário confirma o código (POST /api/auth/otp/verify + clientToken)
   ├── Valida expiração, máximo de tentativas e hash BCrypt.
   └── Emite accessToken (JWT HMAC-SHA) + refreshToken (UUID persistido em refresh_tokens).

3. Vínculo automático de sessões anônimas
   └── Ao emitir tokens, sessões em game_sessions com mesmo clientToken e userId == null
       são vinculadas ao usuário autenticado.

4. Renovação e Logout
   ├── POST /api/auth/refresh rotaciona o refresh token (revoga o anterior e emite um novo).
   └── POST /api/auth/logout revoga o refresh token no banco.
```

## 3. Separação de Pacotes (Interface vs. Implementação)

- **Configuração em `infrastructure/config`:**
  - `AuthProperties`: lê `naocaio.auth.*` (`AUTH_JWT_SECRET`, `AUTH_DEMO_EMAILS`, `AUTH_OTP_DELIVERY_ENABLED`, `RESEND_API_KEY`, `RESEND_FROM`).
  - `OtpDeliveryConfig`: instancia a implementação concreta de `OtpDeliveryChannel`.
- **Contrato e renderização em `domain/auth/delivery`:**
  - `OtpDeliveryChannel` *(interface)*: contrato único para envio de código OTP.
  - `OtpEmailTemplateRenderer`: carrega o arquivo HTML externo `src/main/resources/templates/email/otp-login.html` e substitui `{{CODE}}` e `{{EXPIRATION_MINUTES}}`.
- **Implementações em `domain/auth/delivery/impl`:**
  - `ResendOtpDeliveryChannel`: envia via API HTTP `https://api.resend.com/emails` usando `RestClient` (ativa quando `AUTH_OTP_DELIVERY_ENABLED=true` e `RESEND_API_KEY` preenchida).
  - `LogOtpDeliveryChannel`: fallback seguro para ambiente local e testes quando o envio externo está desligado.

## 4. Segurança e Variáveis de Ambiente

- **Regra crítica:** `AUTH_DEMO_EMAILS` **nunca** é exposta em `/api/auth/config` nem no frontend. Apenas quem conhece previamente um e-mail configurado no servidor consegue fazer login direto.
- **Variáveis de ambiente:**

| Variável | Padrão | Finalidade |
| --- | --- | --- |
| `AUTH_JWT_SECRET` | fallback dev local | Segredo HMAC-SHA256 (>= 32 bytes) para assinar JWTs. **Trocar em produção.** |
| `AUTH_OTP_DELIVERY_ENABLED` | `false` | `true` ativa envio real via Resend; `false` usa `LogOtpDeliveryChannel`. |
| `RESEND_API_KEY` | vazio | Chave da API do [Resend](https://resend.com) para disparo transacional. |
| `RESEND_FROM` | `NaoCaio <onboarding@resend.dev>` | Remetente usado no envio via Resend. |
| `AUTH_DEMO_EMAILS` | `avaliador@naocaio.demo` | Lista separada por vírgula de e-mails autorizados para login direto (testes/banca). |
| `AUTH_OTP_COOLDOWN_SECONDS` | `30` | Intervalo mínimo entre solicitações de código para o mesmo usuário. |
| `AUTH_OTP_EXPIRATION_MINUTES` | `10` | Validade do código OTP de 6 dígitos. |
| `AUTH_OTP_MAX_ATTEMPTS` | `5` | Limite de tentativas erradas antes de invalidar o código. |
