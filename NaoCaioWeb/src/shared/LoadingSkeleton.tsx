interface SkeletonProps {
  className?: string;
}

function Block({ className = '' }: SkeletonProps) {
  return <div aria-hidden="true" className={`animate-pulse rounded-lg bg-slate-200 motion-reduce:animate-none ${className}`} />;
}

function LoadingFrame({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div role="status" aria-label={label} className="mx-auto w-full max-w-4xl space-y-5" aria-busy="true">
      <span className="sr-only">{label}</span>
      {children}
    </div>
  );
}

export function CampaignListSkeleton() {
  return (
    <LoadingFrame label="Carregando campanhas">
      <div className="rounded-3xl border border-[var(--border-subtle)] bg-white p-6 sm:p-8">
        <Block className="h-4 w-36" />
        <Block className="mt-4 h-9 w-2/3" />
        <Block className="mt-3 h-4 w-full max-w-xl" />
        <Block className="mt-2 h-4 w-4/5 max-w-lg" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {[0, 1].map((item) => (
          <div key={item} className="rounded-3xl border border-[var(--border-subtle)] bg-white p-6">
            <Block className="h-6 w-32 rounded-full" />
            <Block className="mt-5 h-7 w-4/5" />
            <Block className="mt-3 h-4 w-full" />
            <Block className="mt-2 h-4 w-5/6" />
            <Block className="mt-6 h-5 w-36" />
          </div>
        ))}
      </div>
    </LoadingFrame>
  );
}

export function CampaignDetailSkeleton() {
  return (
    <LoadingFrame label="Carregando detalhes da campanha">
      <Block className="h-5 w-36" />
      <section className="rounded-3xl border border-[var(--border-subtle)] bg-white p-6 sm:p-8">
        <Block className="h-6 w-52 rounded-full" />
        <Block className="mt-5 h-10 w-full max-w-2xl" />
        <Block className="mt-3 h-4 w-full" />
        <Block className="mt-2 h-4 w-4/5" />
        <div className="mt-6 flex gap-3"><Block className="h-9 w-40 rounded-full" /><Block className="h-9 w-52 rounded-full" /></div>
      </section>
      <section className="rounded-3xl border border-[var(--border-subtle)] bg-white p-6">
        <Block className="h-6 w-48" />
        <Block className="mt-5 h-16 w-full rounded-2xl" />
        <Block className="mt-3 h-16 w-full rounded-2xl" />
      </section>
    </LoadingFrame>
  );
}

export function SimulatorCatalogSkeleton() {
  return (
    <LoadingFrame label="Preparando os episódios">
      <section className="rounded-3xl border border-[var(--border-subtle)] bg-white p-6 sm:p-8">
        <Block className="h-6 w-40 rounded-full" />
        <Block className="mt-5 h-8 w-64" />
        <Block className="mt-3 h-4 w-full max-w-xl" />
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {[0, 1, 2, 3].map((item) => <Block key={item} className="h-32 rounded-2xl" />)}
        </div>
        <Block className="mt-6 h-12 w-48 rounded-2xl" />
      </section>
    </LoadingFrame>
  );
}

export function CommunityPageSkeleton() {
  return (
    <LoadingFrame label="Carregando dados da comunidade">
      <section className="rounded-3xl border border-[var(--border-subtle)] bg-white p-6">
        <Block className="h-8 w-56" />
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          {[0, 1, 2].map((item) => <Block key={item} className="h-28 rounded-2xl" />)}
        </div>
      </section>
      <section className="rounded-3xl border border-[var(--border-subtle)] bg-white p-6">
        <Block className="h-7 w-64" />
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {[0, 1, 2, 3].map((item) => <Block key={item} className="h-24 rounded-2xl" />)}
        </div>
      </section>
    </LoadingFrame>
  );
}
