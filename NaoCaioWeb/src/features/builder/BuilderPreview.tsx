import { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Copy,
  GitBranch,
  Landmark,
  Lock,
  MessageCircle,
  MessageSquareText,
  Play,
  Plus,
  Rocket,
  Save,
  ShieldCheck,
  Sparkles,
  Trash2,
  Wrench,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import {
  createNewEpisodeRevision,
  getMyBuilderTemplate,
  listMyBuilderTemplates,
  publishEpisodeDraft,
  saveEpisodeDraft,
  updateEpisodeDraft,
  validateEpisodeGraph,
  type BuilderChoice,
  type BuilderEpisodeDefinition,
  type BuilderNode,
  type BuilderTemplateSummary,
  type BuilderThread,
  type EpisodeVisibility,
  type ValidationReport,
} from '../../infra/http/HttpBuilderAdapter';
import { useAuth } from '../../shared/auth/AuthContext';
import { GraphVisualMap } from './GraphVisualMap';
import { createBlankDefinition, createPixAnd2FaTemplate } from './builderTemplates';

type BuilderTab = 'meta' | 'graph' | 'apps' | 'dossier' | 'json';

const OUTCOMES: { value: NonNullable<BuilderChoice['outcome']>; label: string }[] = [
  { value: 'SAFE_BLOCKED', label: 'SAFE_BLOCKED (Bloqueou golpe)' },
  { value: 'SAFE_TRUSTED', label: 'SAFE_TRUSTED (Confiou em mensagem legítima)' },
  { value: 'FELL_FOR_SCAM', label: 'FELL_FOR_SCAM (Caiu no golpe)' },
  { value: 'FALSE_ALARM', label: 'FALSE_ALARM (Bloqueou mensagem legítima)' },
];

const VISIBILITY_LABELS: Record<EpisodeVisibility, string> = {
  PRIVATE: 'Privado',
  UNLISTED: 'Por link',
  PUBLIC: 'Comunidade',
};

export function BuilderPreview() {
  const { isAuthenticated, accessToken } = useAuth();
  const navigate = useNavigate();

  const [tab, setTab] = useState<BuilderTab>('graph');
  const [definition, setDefinition] = useState<BuilderEpisodeDefinition>(() =>
    createPixAnd2FaTemplate(),
  );
  const [rawJson, setRawJson] = useState(() =>
    JSON.stringify(createPixAnd2FaTemplate(), null, 2),
  );
  const [selectedThreadIdx, setSelectedThreadIdx] = useState(0);
  const [selectedNodeId, setSelectedNodeId] = useState<string>('n1');

  const [editingTemplate, setEditingTemplate] = useState<BuilderTemplateSummary | null>(null);
  const [visibility, setVisibility] = useState<EpisodeVisibility>('PRIVATE');
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);
  const [myTemplates, setMyTemplates] = useState<BuilderTemplateSummary[]>([]);
  const [report, setReport] = useState<ValidationReport | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const loadTemplates = useCallback(async () => {
    if (!accessToken) return;
    try {
      const list = await listMyBuilderTemplates(accessToken);
      setMyTemplates(list);
    } catch {
      // ignore initial fetch error
    }
  }, [accessToken]);

  useEffect(() => {
    void loadTemplates();
  }, [loadTemplates]);

  if (!isAuthenticated || !accessToken) {
    return (
      <div className="mx-auto max-w-2xl rounded-3xl border border-[var(--border-subtle)] bg-white p-8 text-center shadow-sm">
        <Lock className="mx-auto h-9 w-9 text-[var(--brand-teal)]" />
        <h1 className="font-display mt-3 text-2xl font-extrabold text-[var(--ink-primary)]">
          Episode Builder Comunitário
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
          Entre na sua conta para criar novos episódios anti-golpe com múltiplas conversas, árvore
          de nós, SMS 2FA e chaves Pix fictícias — e testar seus rascunhos direto no celular.
        </p>
        <Link
          to="/entrar"
          state={{ from: '/builder' }}
          className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-[var(--brand-teal)] px-5 py-3 text-sm font-bold text-white"
        >
          <span>Entrar para criar</span>
        </Link>
      </div>
    );
  }

  const activeThread: BuilderThread | undefined =
    definition.threads[selectedThreadIdx] ?? definition.threads[0];
  const activeNode: BuilderNode | undefined =
    activeThread && activeThread.requiresDecision
      ? activeThread.nodes[selectedNodeId] ?? Object.values(activeThread.nodes)[0]
      : undefined;

  function applyDefinition(next: BuilderEpisodeDefinition) {
    setDefinition(next);
    setRawJson(JSON.stringify(next, null, 2));
  }

  function updateThread(idx: number, updater: (thread: BuilderThread) => BuilderThread) {
    const nextThreads = definition.threads.map((t, i) => (i === idx ? updater(t) : t));
    applyDefinition({ ...definition, threads: nextThreads });
  }

  function updateNode(nodeId: string, updater: (node: BuilderNode) => BuilderNode) {
    if (!activeThread) return;
    updateThread(selectedThreadIdx, (t) => {
      const current = t.nodes[nodeId];
      if (!current) return t;
      return {
        ...t,
        nodes: { ...t.nodes, [nodeId]: updater(current) },
      };
    });
  }

  function handleSelectThread(idx: number) {
    setSelectedThreadIdx(idx);
    const t = definition.threads[idx];
    if (t) {
      setSelectedNodeId(t.startNodeId || Object.keys(t.nodes)[0] || 'n1');
    }
  }

  function handleAddThread(requiresDecision: boolean) {
    const n = definition.threads.length + 1;
    const threadId = requiresDecision ? `zap-caso-${n}` : `grupo-${n}`;
    const newThread: BuilderThread = requiresDecision
      ? {
          threadId,
          title: `Novo Contato ${n}`,
          subtitle: '+55 21 90000-0099',
          avatarId: 'suporte',
          isGroup: false,
          requiresDecision: true,
          initialMessages: [],
          caseTitle: `Caso ${n}`,
          wasScam: true,
          badgeLabel: 'NOVO CASO',
          highlightedQuote: 'Mensagem suspeita',
          highlightPhrase: 'suspeita',
          shortTakeaway: 'Resumo educativo do caso.',
          realWorldTip: 'Dica prática para a vida real.',
          triggers: ['URGENCIA'],
          source: {
            code: 'B1',
            organization: 'CERT.br',
            title: 'Cartilha de Segurança',
            url: 'https://cartilha.cert.br',
          },
          startNodeId: 'n1',
          nodes: {
            n1: {
              nodeId: 'n1',
              text: 'Olá! Preciso falar com você.',
              timestamp: '10:00',
              inspectable: null,
              choices: [
                {
                  choiceId: 'c1',
                  label: 'Bloquear contato',
                  playerEcho: 'Não confio nisso.',
                  nextNodeId: null,
                  triggerSms2Fa: false,
                  outcome: 'SAFE_BLOCKED',
                  resolvedLabel: 'Bloqueado',
                },
              ],
            },
          },
        }
      : {
          threadId,
          title: `Grupo Pistas ${n}`,
          subtitle: '12 participantes',
          avatarId: 'grupo',
          isGroup: true,
          requiresDecision: false,
          initialMessages: [
            {
              id: `m-${n}`,
              from: 'contact',
              senderLabel: 'Participante (Fictício)',
              senderAvatarId: 'sindico',
              text: 'Dica do grupo: confira sempre o número antes de responder.',
              timestamp: '09:00',
            },
          ],
          caseTitle: 'Grupo Informativo',
          wasScam: false,
          badgeLabel: 'PISTA',
          highlightedQuote: '',
          highlightPhrase: '',
          shortTakeaway: '',
          realWorldTip: '',
          triggers: [],
          source: {
            code: 'B1',
            organization: 'CERT.br',
            title: 'Cartilha',
            url: 'https://cartilha.cert.br',
          },
          startNodeId: 'n1',
          nodes: {},
        };

    const next = { ...definition, threads: [...definition.threads, newThread] };
    applyDefinition(next);
    setSelectedThreadIdx(next.threads.length - 1);
    setSelectedNodeId('n1');
  }

  function handleRemoveThread(idx: number) {
    if (definition.threads.length <= 1) return;
    const nextThreads = definition.threads.filter((_, i) => i !== idx);
    applyDefinition({ ...definition, threads: nextThreads });
    setSelectedThreadIdx(0);
    setSelectedNodeId(nextThreads[0]?.startNodeId || 'n1');
  }

  function handleAddNode() {
    if (!activeThread || !activeThread.requiresDecision) return;
    const count = Object.keys(activeThread.nodes).length + 1;
    let newId = `n${count}`;
    while (activeThread.nodes[newId]) {
      newId = `${newId}x`;
    }
    const newNode: BuilderNode = {
      nodeId: newId,
      text: 'Nova mensagem do contato neste ponto da conversa.',
      timestamp: '10:05',
      inspectable: null,
      choices: [
        {
          choiceId: `${newId}-c1`,
          label: 'Encerrar com segurança',
          playerEcho: 'Não vou prosseguir.',
          nextNodeId: null,
          triggerSms2Fa: false,
          outcome: 'SAFE_BLOCKED',
          resolvedLabel: 'Bloqueado',
        },
      ],
    };
    updateThread(selectedThreadIdx, (t) => ({
      ...t,
      nodes: { ...t.nodes, [newId]: newNode },
    }));
    setSelectedNodeId(newId);
  }

  function handleDeleteNode(nodeId: string) {
    if (!activeThread || Object.keys(activeThread.nodes).length <= 1) return;
    const remaining = { ...activeThread.nodes };
    delete remaining[nodeId];
    const fallbackStart =
      activeThread.startNodeId === nodeId ? Object.keys(remaining)[0] : activeThread.startNodeId;
    updateThread(selectedThreadIdx, (t) => ({
      ...t,
      startNodeId: fallbackStart,
      nodes: remaining,
    }));
    setSelectedNodeId(fallbackStart);
  }

  function handleAddChoice(nodeId: string) {
    if (!activeThread) return;
    const node = activeThread.nodes[nodeId];
    if (!node) return;
    const idx = node.choices.length + 1;
    const newChoice: BuilderChoice = {
      choiceId: `${nodeId}-c${idx}`,
      label: `Opção ${idx}`,
      playerEcho: 'Resposta do jogador.',
      nextNodeId: null,
      triggerSms2Fa: false,
      outcome: 'SAFE_BLOCKED',
      resolvedLabel: 'Resolvido',
    };
    updateNode(nodeId, (n) => ({ ...n, choices: [...n.choices, newChoice] }));
  }

  function getActiveDefinition(): BuilderEpisodeDefinition {
    if (tab === 'json') {
      return JSON.parse(rawJson) as BuilderEpisodeDefinition;
    }
    return definition;
  }

  async function handleValidate() {
    if (!accessToken) return;
    setError(null);
    setSuccessMsg(null);
    setBusy(true);
    try {
      const def = getActiveDefinition();
      if (tab === 'json') setDefinition(def);
      const res = await validateEpisodeGraph(accessToken, def);
      setReport(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao validar grafo.');
    } finally {
      setBusy(false);
    }
  }

  async function handleSaveDraft(): Promise<BuilderTemplateSummary | null> {
    if (!accessToken) return null;
    setError(null);
    setSuccessMsg(null);
    setBusy(true);
    try {
      const def = getActiveDefinition();
      if (tab === 'json') setDefinition(def);

      let saved: BuilderTemplateSummary;
      if (editingTemplate && editingTemplate.status === 'DRAFT' && editingTemplate.slug === def.slug) {
        saved = await updateEpisodeDraft(accessToken, editingTemplate.id, def, visibility);
        setSuccessMsg(`Rascunho "${saved.title}" (rev ${saved.revision}) atualizado.`);
      } else if (
        editingTemplate &&
        editingTemplate.status === 'PUBLISHED' &&
        editingTemplate.slug === def.slug
      ) {
        saved = await createNewEpisodeRevision(accessToken, editingTemplate.id, def, visibility);
        setSuccessMsg(`Nova revisão ${saved.revision} criada em DRAFT.`);
      } else {
        saved = await saveEpisodeDraft(accessToken, def, visibility);
        setSuccessMsg(`Rascunho "${saved.title}" salvo.`);
      }
      setEditingTemplate(saved);
      setReport({ valid: true, issues: [] });
      await loadTemplates();
      return saved;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao salvar rascunho.');
      return null;
    } finally {
      setBusy(false);
    }
  }

  async function handleTestDraft() {
    const saved =
      editingTemplate && editingTemplate.status === 'DRAFT'
        ? await handleSaveDraft()
        : await handleSaveDraft();
    if (saved) {
      navigate(`/simulador?draftId=${encodeURIComponent(saved.id)}`);
    }
  }

  async function handlePublish(templateId: string, slug: string) {
    if (!accessToken) return;
    setError(null);
    setSuccessMsg(null);
    setBusy(true);
    try {
      const published = await publishEpisodeDraft(accessToken, templateId);
      setEditingTemplate(published);
      await loadTemplates();
      navigate(`/simulador?episode=${encodeURIComponent(slug)}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao publicar episódio.');
    } finally {
      setBusy(false);
    }
  }

  async function handleLoadTemplateForEdit(item: BuilderTemplateSummary) {
    if (!accessToken) return;
    setError(null);
    setSuccessMsg(null);
    setBusy(true);
    try {
      const detail = await getMyBuilderTemplate(accessToken, item.id);
      setEditingTemplate(detail);
      setVisibility(detail.visibility ?? 'PUBLIC');
      applyDefinition(detail.definition);
      setSelectedThreadIdx(0);
      const firstThread = detail.definition.threads[0];
      setSelectedNodeId(firstThread?.startNodeId || 'n1');
      setReport(null);
      setSuccessMsg(
        detail.status === 'PUBLISHED'
          ? `Carregado "${detail.title}" (rev ${detail.revision} publicada). Ao salvar, criaremos a revisão ${detail.revision + 1} em rascunho.`
          : `Editando rascunho "${detail.title}" (rev ${detail.revision}).`,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar episódio.');
    } finally {
      setBusy(false);
    }
  }

  const tabs: { id: BuilderTab; label: string }[] = [
    { id: 'meta', label: '1. Metadados' },
    { id: 'graph', label: '2. Conversas & Grafo' },
    { id: 'apps', label: '3. SMS & Banco/Pix' },
    { id: 'dossier', label: '4. Dossiê & Fontes' },
    { id: 'json', label: 'JSON Avançado' },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Cabeçalho e Templates Base */}
      <div className="rounded-3xl border border-[var(--border-subtle)] bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-teal-soft)] px-3 py-1 text-xs font-bold text-[var(--brand-teal)]">
              <Wrench className="h-3.5 w-3.5" />
              Episode Builder Completo · Multi-nós & Validador
            </span>
            <h1 className="font-display mt-2 text-2xl font-extrabold text-[var(--ink-primary)]">
              {editingTemplate ? `Editando: ${editingTemplate.title}` : 'Criar Episódio Comunitário'}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setEditingTemplate(null);
                setVisibility('PRIVATE');
                applyDefinition(createBlankDefinition());
                setSelectedThreadIdx(0);
                setSelectedNodeId('n1');
                setReport(null);
              }}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs font-bold text-[var(--ink-primary)] hover:border-[var(--brand-teal)]"
            >
              Template Simples (2 nós)
            </button>
            <button
              type="button"
              onClick={() => {
                setEditingTemplate(null);
                setVisibility('PRIVATE');
                applyDefinition(createPixAnd2FaTemplate());
                setSelectedThreadIdx(1);
                setSelectedNodeId('n1');
                setReport(null);
              }}
              className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs font-bold text-[var(--ink-primary)] hover:border-[var(--brand-teal)]"
            >
              <Sparkles className="h-3.5 w-3.5 text-[var(--brand-teal)]" />
              <span>Template Completo (Grupo + 2FA + Pix)</span>
            </button>
          </div>
        </div>

        {/* Abas do Builder */}
        <div className="mt-4 flex flex-wrap gap-1.5 border-b border-[var(--border-subtle)] pb-3">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                if (t.id === 'json') setRawJson(JSON.stringify(definition, null, 2));
                setTab(t.id);
              }}
              className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                tab === t.id
                  ? 'bg-[var(--brand-teal)] text-white'
                  : 'bg-[var(--bg-canvas)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {error && (
          <div className="mt-4 rounded-2xl border border-[var(--alert-coral)]/40 bg-[var(--alert-coral-soft)] px-4 py-3 text-xs font-semibold text-[var(--alert-coral)]">
            {error}
          </div>
        )}
        {successMsg && (
          <div className="mt-4 rounded-2xl bg-[var(--brand-teal-soft)]/70 px-4 py-3 text-xs font-semibold text-[var(--brand-teal)]">
            {successMsg}
          </div>
        )}

        {/* ABA 1: METADADOS */}
        {tab === 'meta' && (
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-bold text-[var(--ink-secondary)]">Slug (URL)</label>
              <input
                value={definition.slug}
                disabled={Boolean(editingTemplate)}
                onChange={(e) => applyDefinition({ ...definition, slug: e.target.value })}
                className="font-mono-code mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm disabled:opacity-60"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-[var(--ink-secondary)]">Título do Episódio</label>
              <input
                value={definition.title}
                onChange={(e) => applyDefinition({ ...definition, title: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs font-bold text-[var(--ink-secondary)]">Subtítulo</label>
              <input
                value={definition.subtitle}
                onChange={(e) => applyDefinition({ ...definition, subtitle: e.target.value })}
                className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs font-bold text-[var(--ink-secondary)]">Quem pode encontrar e jogar?</label>
              <select
                value={visibility}
                onChange={(e) => setVisibility(e.target.value as EpisodeVisibility)}
                className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
              >
                <option value="PRIVATE">Privado — só você pode jogar</option>
                <option value="UNLISTED">Por link — não aparece na comunidade; exige login</option>
                <option value="PUBLIC">Comunidade — aparece para todos; exige login para jogar</option>
              </select>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
                {visibility === 'PRIVATE'
                  ? 'Seus cenários começam privados. Você pode testar no celular sem publicar para outras pessoas.'
                  : visibility === 'UNLISTED'
                    ? 'Só quem receber o link encontrará este cenário; a pessoa também precisará entrar na conta.'
                    : 'O cenário ficará visível na Comunidade e poderá ser jogado por qualquer pessoa com conta.'}
              </p>
            </div>
          </div>
        )}

        {/* ABA 2: WORKSPACE 3 COLUNAS (CONVERSAS | NÓS/ESCOLHAS | MAPA VISUAL) */}
        {tab === 'graph' && (
          <div className="mt-5 grid gap-4 lg:grid-cols-[240px_1fr_290px]">
            {/* Esquerda: Lista de Conversas */}
            <div className="space-y-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1 text-xs font-bold uppercase text-[var(--ink-secondary)]">
                  <MessageCircle className="h-3.5 w-3.5 text-[var(--brand-teal)]" />
                  Conversas
                </span>
              </div>

              {definition.threads.map((t, idx) => (
                <div
                  key={t.threadId}
                  className={`flex items-center gap-1 rounded-xl border p-2 text-xs transition ${
                    idx === selectedThreadIdx
                      ? 'border-[var(--brand-teal)] bg-white shadow-xs'
                      : 'border-transparent bg-white/60 hover:bg-white'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => handleSelectThread(idx)}
                    className="flex-1 text-left"
                  >
                    <p className="font-bold text-[var(--ink-primary)]">{t.title}</p>
                    <p className="text-[10px] text-[var(--ink-secondary)]">
                      {t.requiresDecision
                        ? `Interativo · ${Object.keys(t.nodes).length} nós`
                        : 'Grupo informativo'}
                    </p>
                  </button>
                  {definition.threads.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveThread(idx)}
                      title="Remover conversa"
                      className="rounded p-1 text-[var(--alert-coral)] hover:bg-[var(--alert-coral-soft)]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              ))}

              <div className="grid grid-cols-1 gap-1.5 pt-2">
                <button
                  type="button"
                  onClick={() => handleAddThread(true)}
                  className="inline-flex items-center justify-center gap-1 rounded-xl bg-[var(--brand-teal)] px-2.5 py-2 text-[11px] font-bold text-white"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Chat Interativo</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleAddThread(false)}
                  className="inline-flex items-center justify-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-white px-2.5 py-2 text-[11px] font-bold text-[var(--ink-primary)]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Grupo de Pistas</span>
                </button>
              </div>
            </div>

            {/* Centro: Editor de Nós e Escolhas */}
            <div className="space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-white p-4">
              {activeThread && (
                <>
                  <div className="grid gap-3 border-b border-[var(--border-subtle)] pb-3 sm:grid-cols-2">
                    <div>
                      <label className="text-[11px] font-bold text-[var(--ink-secondary)]">
                        Nome do Contato/Grupo
                      </label>
                      <input
                        value={activeThread.title}
                        onChange={(e) =>
                          updateThread(selectedThreadIdx, (t) => ({ ...t, title: e.target.value }))
                        }
                        className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-[var(--ink-secondary)]">
                        Subtítulo / Telefone Fictício
                      </label>
                      <input
                        value={activeThread.subtitle}
                        onChange={(e) =>
                          updateThread(selectedThreadIdx, (t) => ({
                            ...t,
                            subtitle: e.target.value,
                          }))
                        }
                        className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs"
                      />
                    </div>
                  </div>

                  {!activeThread.requiresDecision ? (
                    <div className="space-y-3">
                      <p className="text-xs font-bold text-[var(--ink-primary)]">
                        Mensagens do Grupo Informativo
                      </p>
                      {activeThread.initialMessages.map((msg, mIdx) => (
                        <div
                          key={msg.id}
                          className="space-y-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-xs"
                        >
                          <div className="grid gap-2 sm:grid-cols-2">
                            <input
                              value={msg.senderLabel ?? ''}
                              placeholder="Remetente"
                              onChange={(e) => {
                                const next = [...activeThread.initialMessages];
                                next[mIdx] = { ...msg, senderLabel: e.target.value };
                                updateThread(selectedThreadIdx, (t) => ({
                                  ...t,
                                  initialMessages: next,
                                }));
                              }}
                              className="rounded-lg border border-[var(--border-subtle)] bg-white px-2.5 py-1.5"
                            />
                            <input
                              value={msg.timestamp}
                              placeholder="09:00"
                              onChange={(e) => {
                                const next = [...activeThread.initialMessages];
                                next[mIdx] = { ...msg, timestamp: e.target.value };
                                updateThread(selectedThreadIdx, (t) => ({
                                  ...t,
                                  initialMessages: next,
                                }));
                              }}
                              className="rounded-lg border border-[var(--border-subtle)] bg-white px-2.5 py-1.5"
                            />
                          </div>
                          <textarea
                            rows={2}
                            value={msg.text}
                            onChange={(e) => {
                              const next = [...activeThread.initialMessages];
                              next[mIdx] = { ...msg, text: e.target.value };
                              updateThread(selectedThreadIdx, (t) => ({
                                ...t,
                                initialMessages: next,
                              }));
                            }}
                            className="w-full rounded-lg border border-[var(--border-subtle)] bg-white px-2.5 py-1.5"
                          />
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() => {
                          const next = [
                            ...activeThread.initialMessages,
                            {
                              id: `g-${Date.now()}`,
                              from: 'contact' as const,
                              senderLabel: 'Familiar (Fictício)',
                              senderAvatarId: 'sindico',
                              text: 'Nova pista no grupo.',
                              timestamp: '09:15',
                            },
                          ];
                          updateThread(selectedThreadIdx, (t) => ({
                            ...t,
                            initialMessages: next,
                          }));
                        }}
                        className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-bold"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Adicionar mensagem no grupo</span>
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {/* Barra de nós */}
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {Object.keys(activeThread.nodes).map((nId) => (
                            <button
                              key={nId}
                              type="button"
                              onClick={() => setSelectedNodeId(nId)}
                              className={`font-mono-code rounded-lg px-2.5 py-1 text-xs font-bold ${
                                nId === activeNode?.nodeId
                                  ? 'bg-[var(--ink-primary)] text-white'
                                  : 'bg-[var(--bg-canvas)] text-[var(--ink-secondary)]'
                              }`}
                            >
                              {nId}
                              {nId === activeThread.startNodeId ? ' ★' : ''}
                            </button>
                          ))}
                        </div>
                        <button
                          type="button"
                          onClick={handleAddNode}
                          className="inline-flex items-center gap-1 rounded-lg bg-[var(--brand-teal-soft)] px-2.5 py-1 text-xs font-bold text-[var(--brand-teal)]"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          <span>Novo Nó</span>
                        </button>
                      </div>

                      {activeNode && (
                        <div className="space-y-3 rounded-2xl bg-[var(--bg-canvas)] p-3.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-mono-code text-xs font-bold text-[var(--ink-primary)]">
                              Nó: {activeNode.nodeId}
                            </span>
                            <div className="flex items-center gap-2">
                              {activeThread.startNodeId !== activeNode.nodeId && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateThread(selectedThreadIdx, (t) => ({
                                      ...t,
                                      startNodeId: activeNode.nodeId,
                                    }))
                                  }
                                  className="text-[11px] font-bold text-[var(--brand-teal)] underline"
                                >
                                  Definir como nó inicial
                                </button>
                              )}
                              {Object.keys(activeThread.nodes).length > 1 && (
                                <button
                                  type="button"
                                  onClick={() => handleDeleteNode(activeNode.nodeId)}
                                  className="text-[11px] font-bold text-[var(--alert-coral)]"
                                >
                                  Remover nó
                                </button>
                              )}
                            </div>
                          </div>

                          <textarea
                            rows={2}
                            value={activeNode.text}
                            onChange={(e) =>
                              updateNode(activeNode.nodeId, (n) => ({ ...n, text: e.target.value }))
                            }
                            placeholder="Texto enviado pelo contato..."
                            className="w-full rounded-xl border border-[var(--border-subtle)] bg-white p-2.5 text-xs"
                          />

                          {/* Pista de Inspeção (Lupa) */}
                          <div className="rounded-xl border border-[var(--border-subtle)] bg-white p-2.5 text-xs">
                            <label className="flex items-center gap-2 font-bold text-[var(--ink-primary)]">
                              <input
                                type="checkbox"
                                checked={Boolean(activeNode.inspectable)}
                                onChange={(e) =>
                                  updateNode(activeNode.nodeId, (n) => ({
                                    ...n,
                                    inspectable: e.target.checked
                                      ? {
                                          id: `clue-${n.nodeId}`,
                                          label: 'Inspecionar detalhe suspeito',
                                          highlightText: activeThread.subtitle,
                                          clueText: 'Pista visível ao usar a lupa.',
                                        }
                                      : null,
                                  }))
                                }
                              />
                              <span>Habilitar Lupa de Inspeção neste nó</span>
                            </label>
                            {activeNode.inspectable && (
                              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                                <input
                                  value={activeNode.inspectable.label}
                                  placeholder="Rótulo da lupa"
                                  onChange={(e) =>
                                    updateNode(activeNode.nodeId, (n) => ({
                                      ...n,
                                      inspectable: n.inspectable
                                        ? { ...n.inspectable, label: e.target.value }
                                        : null,
                                    }))
                                  }
                                  className="rounded-lg border border-[var(--border-subtle)] px-2 py-1"
                                />
                                <input
                                  value={activeNode.inspectable.clueText}
                                  placeholder="Pista revelada"
                                  onChange={(e) =>
                                    updateNode(activeNode.nodeId, (n) => ({
                                      ...n,
                                      inspectable: n.inspectable
                                        ? { ...n.inspectable, clueText: e.target.value }
                                        : null,
                                    }))
                                  }
                                  className="rounded-lg border border-[var(--border-subtle)] px-2 py-1"
                                />
                              </div>
                            )}
                          </div>

                          {/* Escolhas do Nó */}
                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-[var(--ink-primary)]">
                                Escolhas do Jogador ({activeNode.choices.length})
                              </span>
                              <button
                                type="button"
                                onClick={() => handleAddChoice(activeNode.nodeId)}
                                className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--brand-teal)]"
                              >
                                <Plus className="h-3 w-3" />
                                <span>Adicionar escolha</span>
                              </button>
                            </div>

                            {activeNode.choices.map((choice, cIdx) => {
                              const isTerminal = Boolean(choice.outcome);
                              return (
                                <div
                                  key={choice.choiceId}
                                  className="space-y-2 rounded-xl border border-[var(--border-subtle)] bg-white p-2.5 text-xs"
                                >
                                  <div className="flex items-center gap-2">
                                    <input
                                      value={choice.label}
                                      placeholder="Texto do botão"
                                      onChange={(e) =>
                                        updateNode(activeNode.nodeId, (n) => {
                                          const next = [...n.choices];
                                          next[cIdx] = { ...choice, label: e.target.value };
                                          return { ...n, choices: next };
                                        })
                                      }
                                      className="flex-1 rounded-lg border border-[var(--border-subtle)] px-2.5 py-1.5 font-semibold"
                                    />
                                    {activeNode.choices.length > 1 && (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          updateNode(activeNode.nodeId, (n) => ({
                                            ...n,
                                            choices: n.choices.filter((_, i) => i !== cIdx),
                                          }))
                                        }
                                        className="text-[var(--alert-coral)]"
                                      >
                                        <Trash2 className="h-3.5 w-3.5" />
                                      </button>
                                    )}
                                  </div>

                                  <div className="grid gap-2 sm:grid-cols-2">
                                    <select
                                      value={isTerminal ? 'OUTCOME' : 'NEXT'}
                                      onChange={(e) => {
                                        const toOutcome = e.target.value === 'OUTCOME';
                                        updateNode(activeNode.nodeId, (n) => {
                                          const next = [...n.choices];
                                          next[cIdx] = toOutcome
                                            ? {
                                                ...choice,
                                                nextNodeId: null,
                                                outcome: 'SAFE_BLOCKED',
                                                resolvedLabel: 'Resolvido',
                                              }
                                            : {
                                                ...choice,
                                                outcome: null,
                                                resolvedLabel: null,
                                                nextNodeId:
                                                  Object.keys(activeThread.nodes)[0] ?? 'n1',
                                              };
                                          return { ...n, choices: next };
                                        });
                                      }}
                                      className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-1.5"
                                    >
                                      <option value="NEXT">Ir para outro nó</option>
                                      <option value="OUTCOME">Encerrar caso (Outcome)</option>
                                    </select>

                                    {isTerminal ? (
                                      <select
                                        value={choice.outcome ?? 'SAFE_BLOCKED'}
                                        onChange={(e) =>
                                          updateNode(activeNode.nodeId, (n) => {
                                            const next = [...n.choices];
                                            next[cIdx] = {
                                              ...choice,
                                              outcome: e.target.value as BuilderChoice['outcome'],
                                            };
                                            return { ...n, choices: next };
                                          })
                                        }
                                        className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-1.5"
                                      >
                                        {OUTCOMES.map((o) => (
                                          <option key={o.value} value={o.value}>
                                            {o.label}
                                          </option>
                                        ))}
                                      </select>
                                    ) : (
                                      <select
                                        value={choice.nextNodeId ?? ''}
                                        onChange={(e) =>
                                          updateNode(activeNode.nodeId, (n) => {
                                            const next = [...n.choices];
                                            next[cIdx] = { ...choice, nextNodeId: e.target.value };
                                            return { ...n, choices: next };
                                          })
                                        }
                                        className="font-mono-code rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-1.5"
                                      >
                                        {Object.keys(activeThread.nodes).map((targetId) => (
                                          <option key={targetId} value={targetId}>
                                            → {targetId}
                                          </option>
                                        ))}
                                      </select>
                                    )}
                                  </div>

                                  <label className="flex items-center gap-1.5 text-[11px] text-[var(--ink-secondary)]">
                                    <input
                                      type="checkbox"
                                      checked={choice.triggerSms2Fa}
                                      onChange={(e) =>
                                        updateNode(activeNode.nodeId, (n) => {
                                          const next = [...n.choices];
                                          next[cIdx] = {
                                            ...choice,
                                            triggerSms2Fa: e.target.checked,
                                          };
                                          return { ...n, choices: next };
                                        })
                                      }
                                    />
                                    <span>Disparar SMS 2FA em tempo real ao escolher</span>
                                  </label>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Direita: Mapa Visual do Grafo */}
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5">
              {activeThread && (
                <GraphVisualMap
                  thread={activeThread}
                  selectedNodeId={activeNode?.nodeId ?? ''}
                  onSelectNode={setSelectedNodeId}
                  issues={report?.issues ?? []}
                />
              )}
            </div>
          </div>
        )}

        {/* ABA 3: SMS & BANCO/PIX */}
        {tab === 'apps' && (
          <div className="mt-5 grid gap-5 lg:grid-cols-2">
            <div className="space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase text-[var(--ink-primary)]">
                <MessageSquareText className="h-4 w-4 text-[var(--brand-teal)]" />
                SMS 2FA em Tempo Real (live2faSms)
              </span>
              <label className="flex items-center gap-2 text-xs font-semibold">
                <input
                  type="checkbox"
                  checked={Boolean(definition.live2faSms)}
                  onChange={(e) =>
                    applyDefinition({
                      ...definition,
                      live2faSms: e.target.checked
                        ? {
                            id: 'sms-2fa',
                            sender: 'BancoFicticio',
                            senderCode: '28001',
                            body: 'Codigo: 881209. Nunca compartilhe este codigo.',
                            timestamp: '10:03',
                            category: '2FA',
                            unread: true,
                          }
                        : null,
                    })
                  }
                />
                <span>Ativar SMS 2FA disparado durante o episódio</span>
              </label>
              {definition.live2faSms && (
                <div className="space-y-2">
                  <input
                    value={definition.live2faSms.sender}
                    placeholder="Remetente"
                    onChange={(e) =>
                      applyDefinition({
                        ...definition,
                        live2faSms: definition.live2faSms
                          ? { ...definition.live2faSms, sender: e.target.value }
                          : null,
                      })
                    }
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-white px-3 py-2 text-xs"
                  />
                  <textarea
                    rows={2}
                    value={definition.live2faSms.body}
                    onChange={(e) =>
                      applyDefinition({
                        ...definition,
                        live2faSms: definition.live2faSms
                          ? { ...definition.live2faSms, body: e.target.value }
                          : null,
                      })
                    }
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-white px-3 py-2 text-xs"
                  />
                </div>
              )}
            </div>

            <div className="space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase text-[var(--ink-primary)]">
                  <Landmark className="h-4 w-4 text-[var(--brand-teal)]" />
                  Chaves Pix Consultáveis ({definition.pixDirectory.length})
                </span>
                <button
                  type="button"
                  onClick={() =>
                    applyDefinition({
                      ...definition,
                      pixDirectory: [
                        ...definition.pixDirectory,
                        {
                          key: 'chave@ficticio.demo',
                          holderName: 'Titular Fictício',
                          institution: 'Banco Fictício S.A.',
                          warning: 'Conta recém-criada suspeita.',
                        },
                      ],
                    })
                  }
                  className="inline-flex items-center gap-1 text-xs font-bold text-[var(--brand-teal)]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Adicionar Pix</span>
                </button>
              </div>
              {definition.pixDirectory.map((pix, idx) => (
                <div
                  key={idx}
                  className="space-y-1.5 rounded-xl border border-[var(--border-subtle)] bg-white p-3 text-xs"
                >
                  <div className="flex gap-2">
                    <input
                      value={pix.key}
                      placeholder="Chave Pix"
                      onChange={(e) => {
                        const next = [...definition.pixDirectory];
                        next[idx] = { ...pix, key: e.target.value };
                        applyDefinition({ ...definition, pixDirectory: next });
                      }}
                      className="font-mono-code flex-1 rounded-lg border border-[var(--border-subtle)] px-2 py-1"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        applyDefinition({
                          ...definition,
                          pixDirectory: definition.pixDirectory.filter((_, i) => i !== idx),
                        })
                      }
                      className="text-[var(--alert-coral)]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <input
                    value={pix.holderName}
                    placeholder="Titular fictício"
                    onChange={(e) => {
                      const next = [...definition.pixDirectory];
                      next[idx] = { ...pix, holderName: e.target.value };
                      applyDefinition({ ...definition, pixDirectory: next });
                    }}
                    className="w-full rounded-lg border border-[var(--border-subtle)] px-2 py-1"
                  />
                  <input
                    value={pix.warning}
                    placeholder="Alerta exibido no App do Banco"
                    onChange={(e) => {
                      const next = [...definition.pixDirectory];
                      next[idx] = { ...pix, warning: e.target.value };
                      applyDefinition({ ...definition, pixDirectory: next });
                    }}
                    className="w-full rounded-lg border border-[var(--border-subtle)] px-2 py-1"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ABA 4: DOSSIÊ & FONTES */}
        {tab === 'dossier' && activeThread && (
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-bold text-[var(--ink-secondary)]">
                Conversa selecionada: {activeThread.title} — Título do Caso
              </label>
              <input
                value={activeThread.caseTitle}
                onChange={(e) =>
                  updateThread(selectedThreadIdx, (t) => ({ ...t, caseTitle: e.target.value }))
                }
                className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-[var(--ink-secondary)]">Classificação</label>
              <select
                value={activeThread.wasScam ? 'scam' : 'legit'}
                onChange={(e) =>
                  updateThread(selectedThreadIdx, (t) => ({
                    ...t,
                    wasScam: e.target.value === 'scam',
                  }))
                }
                className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
              >
                <option value="scam">Era Golpe (wasScam = true)</option>
                <option value="legit">Era Mensagem Legítima (wasScam = false)</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs font-bold text-[var(--ink-secondary)]">
                Resumo Curto (shortTakeaway)
              </label>
              <input
                value={activeThread.shortTakeaway}
                onChange={(e) =>
                  updateThread(selectedThreadIdx, (t) => ({ ...t, shortTakeaway: e.target.value }))
                }
                className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs font-bold text-[var(--ink-secondary)]">
                Como agir na vida real (realWorldTip)
              </label>
              <input
                value={activeThread.realWorldTip}
                onChange={(e) =>
                  updateThread(selectedThreadIdx, (t) => ({ ...t, realWorldTip: e.target.value }))
                }
                className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-[var(--ink-secondary)]">
                Fonte Oficial (Título)
              </label>
              <input
                value={activeThread.source?.title ?? ''}
                onChange={(e) =>
                  updateThread(selectedThreadIdx, (t) => ({
                    ...t,
                    source: { ...t.source, title: e.target.value },
                  }))
                }
                className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-[var(--ink-secondary)]">
                URL da Fonte Oficial
              </label>
              <input
                value={activeThread.source?.url ?? ''}
                onChange={(e) =>
                  updateThread(selectedThreadIdx, (t) => ({
                    ...t,
                    source: { ...t.source, url: e.target.value },
                  }))
                }
                className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
              />
            </div>
          </div>
        )}

        {/* ABA 5: JSON AVANÇADO */}
        {tab === 'json' && (
          <textarea
            rows={16}
            value={rawJson}
            onChange={(e) => setRawJson(e.target.value)}
            className="font-mono-code mt-4 w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-xs"
          />
        )}

        {/* Ações principais */}
        <div className="mt-5 flex flex-wrap gap-2.5 border-t border-[var(--border-subtle)] pt-4">
          <button
            type="button"
            disabled={busy}
            onClick={() => void handleValidate()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-white px-4 py-2.5 text-xs font-bold text-[var(--ink-primary)] hover:bg-[var(--bg-canvas)] disabled:opacity-50"
          >
            <ShieldCheck className="h-4 w-4 text-[var(--brand-teal)]" />
            <span>Validar Grafo</span>
          </button>

          <button
            type="button"
            disabled={busy}
            onClick={() => void handleSaveDraft()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--ink-primary)] px-4 py-2.5 text-xs font-bold text-white hover:opacity-95 disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            <span>
              {editingTemplate?.status === 'PUBLISHED'
                ? 'Salvar como Nova Revisão (DRAFT)'
                : 'Salvar Rascunho'}
            </span>
          </button>

          <button
            type="button"
            disabled={busy}
            onClick={() => void handleTestDraft()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--brand-teal)] bg-[var(--brand-teal-soft)]/50 px-4 py-2.5 text-xs font-bold text-[var(--brand-teal)] hover:bg-[var(--brand-teal-soft)] disabled:opacity-50"
          >
            <Play className="h-4 w-4" />
            <span>Testar Rascunho no Celular</span>
          </button>

          {editingTemplate && editingTemplate.status === 'DRAFT' && (
            <button
              type="button"
              disabled={busy}
              onClick={() => void handlePublish(editingTemplate.id, editingTemplate.slug)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--brand-teal)] px-4 py-2.5 text-xs font-bold text-white hover:opacity-95 disabled:opacity-50"
            >
              <Rocket className="h-4 w-4" />
              <span>
                {visibility === 'PUBLIC'
                  ? 'Publicar na Comunidade'
                  : visibility === 'UNLISTED'
                    ? 'Publicar com link'
                    : 'Disponibilizar só para mim'}
              </span>
            </button>
          )}
        </div>

        {report && (
          <div
            className={`mt-4 rounded-2xl border p-4 text-xs ${
              report.valid
                ? 'border-[var(--brand-teal)]/40 bg-[var(--brand-teal-soft)]/50'
                : 'border-[var(--alert-coral)]/40 bg-[var(--alert-coral-soft)]'
            }`}
          >
            <div className="flex items-center gap-1.5 font-bold">
              {report.valid ? (
                <>
                  <CheckCircle2 className="h-4 w-4 text-[var(--brand-teal)]" />
                  <span>Grafo válido! Nenhum erro estrutural ou dado pessoal encontrado.</span>
                </>
              ) : (
                <>
                  <AlertTriangle className="h-4 w-4 text-[var(--alert-coral)]" />
                  <span>Foram encontrados problemas no grafo:</span>
                </>
              )}
            </div>
            {report.issues.length > 0 && (
              <ul className="mt-2 space-y-1">
                {report.issues.map((issue, idx) => (
                  <li key={idx}>
                    <strong>[{issue.severity}]</strong> <code>{issue.path}</code>: {issue.message}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      {/* Meus Episódios */}
      <div className="rounded-3xl border border-[var(--border-subtle)] bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-lg font-extrabold text-[var(--ink-primary)]">
            Meus Episódios Criados
          </h2>
              <span className="inline-flex items-center gap-1 text-xs text-[var(--ink-secondary)]">
            <GitBranch className="h-3.5 w-3.5" />
            Somente você pode editar seus episódios
          </span>
        </div>

        {myTemplates.length === 0 ? (
          <p className="mt-2 text-xs text-[var(--ink-secondary)]">
            Você ainda não salvou nenhum rascunho. Monte acima, valide e teste no celular!
          </p>
        ) : (
          <div className="mt-3 space-y-2.5">
            {myTemplates.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-3 text-xs"
              >
                <div>
                  <p className="font-bold text-[var(--ink-primary)]">
                    {item.title}{' '}
                    <span className="font-mono-code text-[11px] text-[var(--ink-secondary)]">
                      ({item.slug} · rev {item.revision})
                    </span>
                  </p>
                  <p className="text-[var(--ink-secondary)]">{item.subtitle}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      item.status === 'PUBLISHED'
                        ? 'bg-[var(--brand-teal-soft)] text-[var(--brand-teal)]'
                        : 'bg-white text-[var(--ink-secondary)]'
                    }`}
                  >
                    {item.status === 'PUBLISHED' ? 'Publicado' : 'Rascunho'} · {VISIBILITY_LABELS[item.visibility]}
                  </span>

                  {item.status === 'PUBLISHED' && (
                    <button
                      type="button"
                      onClick={() => {
                        const url = `${window.location.origin}/simulador?episode=${encodeURIComponent(item.slug)}`;
                        navigator.clipboard?.writeText(url).catch(() => {});
                        setCopiedSlug(item.slug);
                        setTimeout(() => setCopiedSlug(null), 2000);
                      }}
                      className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-white px-2.5 py-1.5 font-bold text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      <span>{copiedSlug === item.slug ? 'Copiado!' : 'Copiar link'}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handleLoadTemplateForEdit(item)}
                    className="rounded-xl border border-[var(--border-subtle)] bg-white px-3 py-1.5 font-bold text-[var(--ink-primary)] hover:border-[var(--brand-teal)]"
                  >
                    {item.status === 'PUBLISHED' ? 'Criar Nova Revisão' : 'Editar'}
                  </button>

                  {item.status === 'DRAFT' ? (
                    <>
                      <Link
                        to={`/simulador?draftId=${encodeURIComponent(item.id)}`}
                        className="inline-flex items-center gap-1 rounded-xl border border-[var(--brand-teal)] bg-white px-3 py-1.5 font-bold text-[var(--brand-teal)]"
                      >
                        <Play className="h-3.5 w-3.5" />
                        <span>Testar</span>
                      </Link>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void handlePublish(item.id, item.slug)}
                        className="inline-flex items-center gap-1 rounded-xl bg-[var(--brand-teal)] px-3 py-1.5 font-bold text-white"
                      >
                        <Rocket className="h-3.5 w-3.5" />
                        <span>Publicar</span>
                      </button>
                    </>
                  ) : (
                    <Link
                      to={`/simulador?episode=${encodeURIComponent(item.slug)}`}
                      className="inline-flex items-center gap-1 rounded-xl bg-[var(--ink-primary)] px-3 py-1.5 font-bold text-white"
                    >
                      <Play className="h-3.5 w-3.5" />
                      <span>Jogar</span>
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
