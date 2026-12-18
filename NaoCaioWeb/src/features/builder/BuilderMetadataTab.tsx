import type { BuilderEpisodeDefinition, EpisodeVisibility } from '../../infra/http/HttpBuilderAdapter';

interface BuilderMetadataTabProps {
  definition: BuilderEpisodeDefinition;
  visibility: EpisodeVisibility;
  slugDisabled: boolean;
  onDefinitionChange: (definition: BuilderEpisodeDefinition) => void;
  onVisibilityChange: (visibility: EpisodeVisibility) => void;
}

export function BuilderMetadataTab({
  definition,
  visibility,
  slugDisabled,
  onDefinitionChange,
  onVisibilityChange,
}: BuilderMetadataTabProps) {
  return (
    <div className="mt-5 grid gap-4 sm:grid-cols-2">
      <div>
        <label htmlFor="episode-slug" className="text-xs font-bold text-[var(--ink-secondary)]">Slug (URL)</label>
        <input
          id="episode-slug"
          value={definition.slug}
          disabled={slugDisabled}
          onChange={(event) => onDefinitionChange({ ...definition, slug: event.target.value })}
          className="font-mono-code mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm disabled:opacity-60"
        />
      </div>
      <div>
        <label htmlFor="episode-title" className="text-xs font-bold text-[var(--ink-secondary)]">Título do episódio</label>
        <input
          id="episode-title"
          value={definition.title}
          onChange={(event) => onDefinitionChange({ ...definition, title: event.target.value })}
          className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
        />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="episode-subtitle" className="text-xs font-bold text-[var(--ink-secondary)]">Subtítulo</label>
        <input
          id="episode-subtitle"
          value={definition.subtitle}
          onChange={(event) => onDefinitionChange({ ...definition, subtitle: event.target.value })}
          className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm"
        />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="episode-visibility" className="text-xs font-bold text-[var(--ink-secondary)]">Quem pode encontrar e jogar?</label>
        <select
          id="episode-visibility"
          value={visibility}
          onChange={(event) => onVisibilityChange(event.target.value as EpisodeVisibility)}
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
  );
}
