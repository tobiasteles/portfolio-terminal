import {
  createTimelineItem,
  deleteTimelineItem,
  importDefaultTimeline,
  moveTimelineItem,
  updateTimelineItem,
} from "@/app/admin/_actions/timeline";
import { Field, PageHeader, TextArea } from "@/components/admin/fields";
import { DeleteButton, SubmitButton } from "@/components/admin/submit-button";
import { getTimeline } from "@/db/queries";
import type { TimelineEntry } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { TIMELINE_KINDS } from "@/lib/constants";

function TimelineFields({ item }: { item?: TimelineEntry }) {
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="título" name="title" defaultValue={item?.title} required maxLength={160} placeholder="Professor de Física" />
        <Field label="local" name="place" defaultValue={item?.place} required maxLength={200} placeholder="Colégio Salesiano" />
        <Field label="período" name="period" defaultValue={item?.period} required maxLength={80} placeholder="set/2025 – hoje" />
        <label className="grid gap-1">
          <span className="text-sm text-term-dim">tipo</span>
          <select name="kind" defaultValue={item?.kind ?? "trabalho"} className="admin-input">
            {TIMELINE_KINDS.map((k) => (
              <option key={k} value={k}>
                {k}
              </option>
            ))}
          </select>
        </label>
      </div>
      <TextArea label="descrição" name="description" defaultValue={item?.description} required maxLength={1500} rows={3} />
    </>
  );
}

export default async function TimelinePage() {
  await requireAdmin();
  const rows = await getTimeline();

  return (
    <>
      <PageHeader title="trajetória" description="Linha do tempo exibida na seção Trajetória do site. A ordem aqui é a ordem no site." />

      <details className="card mb-6">
        <summary className="cursor-pointer text-term-neon">+ nova etapa</summary>
        <form action={createTimelineItem} className="mt-4 grid gap-4">
          <TimelineFields />
          <div>
            <SubmitButton>adicionar</SubmitButton>
          </div>
        </form>
      </details>

      {rows.length === 0 ? (
        <div className="card">
          <p className="text-term-dim">
            Nenhuma etapa cadastrada. Enquanto estiver vazio, o site mostra a trajetória padrão. Para editá-la aqui,
            importe-a para o banco:
          </p>
          <form action={importDefaultTimeline} className="mt-3">
            <SubmitButton>importar trajetória atual</SubmitButton>
          </form>
        </div>
      ) : (
        <ul className="space-y-3">
          {rows.map((item, index) => (
            <li key={item.id} className="card">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <p>{item.title}</p>
                  <p className="text-xs text-term-dim">
                    {item.place} · {item.period} · {item.kind}
                  </p>
                </div>
                <div className="flex gap-2">
                  <form action={moveTimelineItem.bind(null, item.id, "up")}>
                    <button type="submit" className="btn" disabled={index === 0} aria-label="Mover para cima">
                      ↑
                    </button>
                  </form>
                  <form action={moveTimelineItem.bind(null, item.id, "down")}>
                    <button type="submit" className="btn" disabled={index === rows.length - 1} aria-label="Mover para baixo">
                      ↓
                    </button>
                  </form>
                </div>
              </div>

              <details className="mt-3">
                <summary className="cursor-pointer text-sm text-term-dim hover:text-term-neon">editar</summary>
                <form action={updateTimelineItem.bind(null, item.id)} className="mt-4 grid gap-4">
                  <TimelineFields item={item} />
                  <div>
                    <SubmitButton>salvar alterações</SubmitButton>
                  </div>
                </form>
                <form action={deleteTimelineItem.bind(null, item.id)} className="mt-3">
                  <DeleteButton confirmText="Excluir esta etapa?" />
                </form>
              </details>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
