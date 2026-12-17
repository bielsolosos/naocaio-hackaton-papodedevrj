import { Wrench } from 'lucide-react';

export function BuilderPreview() {
  return (
    <div className="mx-auto max-w-3xl rounded-3xl border border-[var(--border-subtle)] bg-white p-6 shadow-xs">
      <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-teal-soft)] px-3 py-1 text-xs font-bold text-[var(--brand-teal)]">
        <Wrench className="h-3.5 w-3.5" />
        Scenario Builder · Próxima etapa com NaoCaioApi (Java)
      </span>
      <h2 className="font-display mt-3 text-2xl font-extrabold text-[var(--ink-primary)]">
        Criador de Cenários Comunitários
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
        Aqui escolas, ONGs, associações de moradores e usuários poderão montar novas conversas de
        golpe passo a passo (ou importar um rascunho vindo do <strong>Radar</strong>), validar o
        grafo no backend Java (<code className="font-mono-code">ScenarioGraphValidator</code>) e
        testar direto no celular do NãoCaio.
      </p>
    </div>
  );
}
