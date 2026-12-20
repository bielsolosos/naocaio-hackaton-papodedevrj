import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  ExternalLink,
  LogIn,
  RotateCcw,
  Share2,
  Shield,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import type { FinalDossier } from '../../domain/episode/types';
import { Avatar } from '../../shared/Avatar';
import { useAuth } from '../../shared/auth/AuthContext';

interface DossierFlashcardsProps {
  dossier: FinalDossier;
  onReplay: () => void;
  campaignUrl?: string;
  campaignByInvite?: boolean;
  nextEpisodeUrl?: string;
  onContinueCampaign?: () => void;
  onCampaignComplete?: () => void;
}

export function DossierFlashcards({ dossier, onReplay, campaignUrl, campaignByInvite = false, nextEpisodeUrl, onContinueCampaign, onCampaignComplete }: DossierFlashcardsProps) {
  const { isAuthenticated } = useAuth();
  // index 0..cards.length-1 = flashcards; cards.length = final summary card
  const [step, setStep] = useState(0);
  const [showTip, setShowTip] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);
  const [campaignCopied, setCampaignCopied] = useState(false);

  const totalSteps = dossier.cards.length + 1;
  const isSummaryStep = step === dossier.cards.length;
  useEffect(() => { if (isSummaryStep) onCampaignComplete?.(); }, [isSummaryStep, onCampaignComplete]);
  const currentCard = !isSummaryStep ? dossier.cards[step] : null;

  function goTo(next: number) {
    setShowTip(false);
    setStep(Math.max(0, Math.min(totalSteps - 1, next)));
  }

  function handleShare() {
    const msg = campaignUrl
      ? `Concluí uma etapa da campanha NãoCaio com minha família. Vamos praticar juntos: ${new URL(campaignUrl, window.location.origin).href}`
      : `Pratique com sua família no NãoCaio: ${window.location.href}`;
    navigator.clipboard?.writeText(msg).catch(() => {});
    setCopiedShare(true);
    setTimeout(() => setCopiedShare(false), 2500);
  }

  function handleCampaignShare() {
    if (!campaignUrl) return;
    void navigator.clipboard?.writeText(new URL(campaignUrl, window.location.origin).href).catch(() => {});
    setCampaignCopied(true);
    setTimeout(() => setCampaignCopied(false), 2500);
  }

  const delta =
    dossier.previousScorePct !== undefined ? dossier.scorePct - dossier.previousScorePct : null;

  return (
    <div className="mx-auto max-w-xl space-y-4">
      {/* Stories progress bar */}
      <div className="flex gap-1.5">
        {Array.from({ length: totalSteps }).map((_, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => goTo(idx)}
            aria-label={`Ir para card ${idx + 1}`}
            aria-current={idx === step ? 'step' : undefined}
            className="flex min-h-11 flex-1 items-center"
          >
            <span aria-hidden="true" className={`h-2 w-full rounded-full ${idx <= step ? 'bg-[var(--brand-teal)]' : 'bg-black/15'}`} />
          </button>
        ))}
      </div>

      {/* Flashcard */}
      {currentCard && (
        <div className="rounded-3xl border border-[var(--border-subtle)] bg-white p-6 shadow-md">
          <div className="flex items-center justify-between gap-2">
            <span className="rounded-full bg-[var(--bg-canvas)] px-3 py-1 text-sm font-bold text-[var(--ink-primary)]">
              {currentCard.badgeLabel}
            </span>
            <span
               className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-sm font-bold ${
                currentCard.playerSucceeded
                  ? 'bg-[var(--brand-teal-soft)] text-[var(--brand-teal)]'
                  : 'bg-[var(--alert-coral-soft)] text-[var(--alert-coral)]'
              }`}
            >
              {currentCard.playerSucceeded ? (
                <CheckCircle2 className="h-3.5 w-3.5" />
              ) : (
                <AlertTriangle className="h-3.5 w-3.5" />
              )}
              {currentCard.playerSucceeded ? 'Você acertou!' : 'Você caiu nessa'}
            </span>
          </div>

          <div className="mt-4 flex items-center gap-3">
            <Avatar id={currentCard.avatarId} size={46} />
            <div>
               <p className="text-sm font-semibold uppercase tracking-wide text-[var(--ink-secondary)]">
                Card {step + 1} de {dossier.cards.length} ·{' '}
                {currentCard.wasScam ? 'ERA GOLPE' : 'ERA LEGÍTIMO'}
              </p>
              <h2 className="font-display text-xl font-extrabold text-[var(--ink-primary)]">
                {currentCard.caseTitle}
              </h2>
            </div>
          </div>

          {/* Highlighted Quote */}
          <blockquote
            className={`mt-4 rounded-2xl border-l-4 p-4 text-sm font-medium leading-relaxed ${
              currentCard.wasScam
                ? 'border-[var(--alert-coral)] bg-[var(--alert-coral-soft)] text-[var(--ink-primary)]'
                : 'border-[var(--brand-teal)] bg-[var(--brand-teal-soft)]/50 text-[var(--ink-primary)]'
            }`}
          >
            “{currentCard.highlightedQuote}”
             <p className="mt-2 font-mono-code break-words text-xs font-bold uppercase tracking-wide text-[var(--alert-coral)]">
              Ponto-chave: {currentCard.highlightPhrase}
            </p>
          </blockquote>

          {/* Short 2-line takeaway */}
          <p className="mt-4 text-sm leading-relaxed text-[var(--ink-primary)]">
            {currentCard.shortTakeaway}
          </p>

          {/* Toggleable "Como agir + Fonte" so the card stays light */}
          <div className="mt-4">
            <button
              type="button"
              onClick={() => setShowTip((v) => !v)}
               className="min-h-11 text-left text-sm font-bold text-[var(--brand-teal)] underline"
            >
              {showTip ? 'Ocultar dica prática e fonte oficial' : 'Ver como agir na vida real + fonte oficial'}
            </button>
            {showTip && (
               <div className="mt-2.5 rounded-2xl bg-[var(--bg-canvas)] p-3.5 text-sm text-[var(--ink-secondary)]">
                <p className="leading-relaxed text-[var(--ink-primary)]">
                  {currentCard.realWorldTip}
                </p>
                <a
                  href={currentCard.source.url}
                  target="_blank"
                  rel="noreferrer"
                   className="mt-2 inline-flex min-h-11 items-center gap-1 break-words font-semibold text-[var(--brand-teal)] underline"
                >
                  <span>
                    [{currentCard.source.code}] {currentCard.source.organization} —{' '}
                    {currentCard.source.title}
                  </span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Final Summary Card */}
      {isSummaryStep && (
        <div className="rounded-3xl border border-[var(--border-subtle)] bg-white p-6 shadow-md">
           <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-teal-soft)] px-3 py-1 text-sm font-bold text-[var(--brand-teal)]">
            <Shield className="h-3.5 w-3.5" />
            Resultado Final · Tentativa #{dossier.attemptNumber}
          </span>
          <h2 className="font-display mt-3 text-3xl font-extrabold text-[var(--ink-primary)]">
            {dossier.scorePct}% — {dossier.shieldLevel}
          </h2>
          <p className="mt-2 text-sm text-[var(--ink-secondary)]">{dossier.shieldMessage}</p>
          {delta !== null && (
             <p className="mt-2 text-sm font-bold text-[var(--brand-teal)]">
              Comparado à sua tentativa anterior ({dossier.previousScorePct}%):{' '}
              {delta > 0 ? `+${delta}% de evolução!` : delta === 0 ? 'Placar mantido.' : `${delta}%`}
            </p>
          )}

          {/* Mini Cartão de Bolso */}
           <div className="mt-5 rounded-2xl border-2 border-dashed border-[var(--brand-teal)] bg-[var(--brand-teal-soft)]/25 p-4 text-sm">
            <p className="font-display font-bold text-[var(--ink-primary)]">
              Cartão de Bolso (Canais Oficiais)
            </p>
            <p className="mt-1 text-[var(--ink-secondary)]">
              <strong>MED do Pix:</strong> app do banco · <strong>Delegacia Online RJ:</strong>{' '}
              delegaciaonline.pcivil.rj.gov.br · <strong>Celular Seguro:</strong>{' '}
              celularseguro.mj.gov.br · <strong>Emergência:</strong> 190
            </p>
          </div>

          <div className="mt-5 flex flex-wrap gap-2.5">
            {!campaignByInvite && (
              <button
                type="button"
                onClick={handleShare}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[var(--brand-teal)] px-4 py-3 text-sm font-bold text-white hover:bg-[var(--brand-teal-dark)]"
              >
                {copiedShare ? <Copy className="h-4 w-4" /> : <Share2 className="h-4 w-4" />}
                <span>{copiedShare ? 'Convite copiado!' : 'Desafiar família'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onReplay}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-3 text-sm font-bold text-[var(--ink-primary)] hover:border-[var(--brand-teal)]"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Jogar de novo</span>
            </button>
          </div>
           <p className="mt-3 text-sm leading-relaxed text-[var(--ink-secondary)]">Etapa concluída: participar é uma oportunidade de praticar e conversar; o resultado não garante que alguém reconhecerá todos os golpes no futuro.</p>
          {nextEpisodeUrl && onContinueCampaign && <button type="button" onClick={onContinueCampaign} className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--ink-primary)] px-4 py-3 text-sm font-bold text-white">Continuar para o próximo episódio</button>}
          {campaignUrl && !campaignByInvite && <button type="button" onClick={handleCampaignShare} className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-bold text-[var(--brand-teal)] hover:bg-[var(--brand-teal-soft)]"><Share2 className="h-4 w-4"/>{campaignCopied ? 'Link da campanha copiado!' : 'Compartilhar link da campanha'}</button>}
          <Link to={campaignUrl ?? '/campanhas'} className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-white px-4 py-3 text-sm font-bold text-[var(--brand-teal)] hover:border-[var(--brand-teal)]">
            <ArrowLeft className="h-4 w-4" />
            {campaignUrl ? 'Voltar para a campanha' : 'Voltar para escolher uma campanha'}
          </Link>

          {!isAuthenticated && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5 text-xs">
              <div>
                <p className="font-bold text-[var(--ink-primary)]">
                  Salve seu histórico e crie novos cenários
                </p>
                <p className="text-[var(--ink-secondary)]">
                  Crie uma conta com e-mail e senha para salvar seu histórico.
                </p>
              </div>
              <Link
                to="/entrar"
                state={{ from: '/simulador' }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--ink-primary)] px-3.5 py-2 text-xs font-bold text-white hover:opacity-95"
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>Salvar evolução</span>
              </Link>
            </div>
          )}
        </div>
      )}

      {/* Navigation buttons */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => goTo(step - 1)}
          disabled={step === 0}
          className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-white px-4 py-2 text-xs font-bold text-[var(--ink-primary)] disabled:opacity-40"
        >
          <ChevronLeft className="h-4 w-4" />
          <span>Anterior</span>
        </button>
        <span className="text-xs font-semibold text-[var(--ink-secondary)]">
          {step + 1} / {totalSteps}
        </span>
        <button
          type="button"
          onClick={() => goTo(step + 1)}
          disabled={isSummaryStep}
          className="inline-flex items-center gap-1 rounded-xl bg-[var(--ink-primary)] px-4 py-2 text-xs font-bold text-white disabled:opacity-40"
        >
          <span>{step === dossier.cards.length - 1 ? 'Ver Placar' : 'Próximo'}</span>
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
