export default function Loading() {
  return (
    <main className="grid min-h-dvh place-items-center bg-bh-void font-display" aria-busy="true">
      <p role="status" className="font-code text-xs uppercase tracking-[0.18em] text-bh-mute">
        carregando…
      </p>
    </main>
  );
}
