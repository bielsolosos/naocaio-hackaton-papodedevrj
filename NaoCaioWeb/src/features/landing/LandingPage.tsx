import { useEffect, useState } from "react";
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  LogIn,
  MessageSquareWarning,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from "lucide-react";
import { Link } from "react-router-dom";
import type { CommunityAnalyticsSummary } from "../../domain/analytics/types";
import { fetchCommunityAnalytics } from "../../infra/http/HttpAnalyticsAdapter";
import { useAuth } from "../../shared/auth/AuthContext";

export function LandingPage() {
  const { user } = useAuth();
  const [summary, setSummary] = useState<CommunityAnalyticsSummary | null>(
    null,
  );
  const [source, setSource] = useState<"api" | "mock">("api");

  useEffect(() => {
    let cancelled = false;
    fetchCommunityAnalytics().then(({ data, source: src }) => {
      if (cancelled) return;
      setSummary(data);
      setSource(src);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="space-y-8">
      {/* Hero */}
      <section className="rounded-3xl border border-[var(--border-subtle)] bg-white p-6 shadow-sm sm:p-10">
        <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-teal-soft)] px-3 py-1 text-xs font-bold text-[var(--brand-teal)]">
              <ShieldCheck className="h-3.5 w-3.5" />
              Treino prático contra golpes digitais
            </span>

            <h1 className="font-display mt-4 text-3xl font-extrabold leading-tight tracking-tight text-[var(--ink-primary)] sm:text-4xl">
              Ajude sua família a praticar como se proteger de golpes digitais.
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[var(--ink-secondary)] sm:text-base">
              No <strong>NãoCaio</strong>, pais e familiares praticam juntos em um celular simulado com
              ZapChat, SMS e App do Banco. Mensagens legítimas e golpes reais
              aparecem misturados — só no Dossiê Final você descobre onde
              acertou e onde quase caiu.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                to="/campanhas/codigos-em-familia"
                className="inline-flex items-center gap-2 rounded-2xl bg-[var(--brand-teal)] px-5 py-3.5 text-sm font-bold text-white shadow-sm transition hover:opacity-95"
              >
                <Smartphone className="h-4 w-4" />
                <span>Começar Códigos em Família</span>
                <ArrowRight className="h-4 w-4" />
              </Link>

              {user ? (
                <Link
                  to="/entrar"
                  className="inline-flex items-center gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-3.5 text-sm font-bold text-[var(--ink-primary)] transition hover:border-[var(--brand-teal)]"
                >
                  <CheckCircle2 className="h-4 w-4 text-[var(--brand-teal)]" />
                  <span>Conectado como {user.displayName}</span>
                </Link>
              ) : (
                <Link
                  to="/entrar"
                  className="inline-flex items-center gap-2 rounded-2xl border border-[var(--border-subtle)] bg-white px-4 py-3.5 text-sm font-bold text-[var(--ink-primary)] transition hover:bg-[var(--bg-canvas)]"
                >
                  <LogIn className="h-4 w-4 text-[var(--brand-teal)]" />
                  <span>Entrar na conta</span>
                </Link>
              )}
            </div>
          </div>

          {/* Números reais da comunidade */}
          <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[var(--ink-secondary)]">
                <BarChart3 className="h-4 w-4 text-[var(--brand-teal)]" />
                Aprendizado da comunidade
              </span>
              <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[var(--ink-secondary)]">
                {source === "api" ? "Dados ao vivo" : "Prévia local"}
              </span>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-white p-3.5">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--ink-secondary)]">
                  1ª Tentativa
                </p>
                <p className="font-display mt-1 text-2xl font-extrabold text-[var(--ink-primary)]">
                  {summary ? `${summary.firstAttemptSuccessPercentage}%` : "--"}
                </p>
                <p className="text-[11px] text-[var(--ink-secondary)]">
                  taxa de acerto
                </p>
              </div>
              <div className="rounded-2xl bg-white p-3.5">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--ink-secondary)]">
                  Rejogadas
                </p>
                <p className="font-display mt-1 text-2xl font-extrabold text-[var(--brand-teal)]">
                  {summary?.retrySuccessPercentage
                    ? `${summary.retrySuccessPercentage}%`
                    : "--"}
                </p>
                <p className="text-[11px] text-[var(--ink-secondary)]">
                  na tentativa seguinte
                </p>
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between rounded-2xl bg-white px-4 py-3 text-xs">
              <span className="text-[var(--ink-secondary)]">
                Decisões registradas
              </span>
              <strong className="font-display text-sm text-[var(--ink-primary)]">
                {summary ? summary.totalDecisions : "--"}
              </strong>
            </div>

            <Link
              to="/estatisticas"
              className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[var(--brand-teal)] hover:underline"
            >
              <span>Ver estatísticas completas por cenário</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Como funciona em 3 passos */}
      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-white p-5">
          <MessageSquareWarning className="h-5 w-5 text-[var(--alert-coral)]" />
          <h2 className="font-display mt-3 text-base font-extrabold text-[var(--ink-primary)]">
            1. Golpes e mensagens reais
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
            Nada vem marcado como golpe. Você precisa ler pistas no grupo da
            família, desconfiar de urgência e não bloquear quem é legítimo.
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--border-subtle)] bg-white p-5">
          <Smartphone className="h-5 w-5 text-[var(--brand-teal)]" />
          <h2 className="font-display mt-3 text-base font-extrabold text-[var(--ink-primary)]">
            2. Apps conectados
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
            Receba notificações de código 2FA no SMS enquanto conversa no
            ZapChat e confira o destinatário real da chave Pix no App do Banco.
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--border-subtle)] bg-white p-5">
          <Sparkles className="h-5 w-5 text-[var(--brand-teal)]" />
          <h2 className="font-display mt-3 text-base font-extrabold text-[var(--ink-primary)]">
            3. Dossiê em Flashcards
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
            Ao concluir o episódio, você vê a autópsia frase por frase com dicas
            práticas e fontes oficiais como CERT.br e Banco Central.
          </p>
        </div>
      </section>
    </div>
  );
}
