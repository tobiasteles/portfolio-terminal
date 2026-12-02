"use server";

import { asc, count, eq, max } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import { timeline } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { TIMELINE_KINDS } from "@/lib/constants";
import { TIMELINE } from "@/lib/timeline";

const schema = z.object({
  kind: z.enum(TIMELINE_KINDS),
  title: z.string().trim().min(1).max(160),
  place: z.string().trim().min(1).max(200),
  period: z.string().trim().min(1).max(80),
  description: z.string().trim().min(1).max(1500),
});

function refresh() {
  revalidatePath("/");
  revalidatePath("/admin/timeline");
}

export async function createTimelineItem(formData: FormData) {
  await requireAdmin();
  const data = schema.parse(Object.fromEntries(formData));
  const [row] = await db.select({ value: max(timeline.order) }).from(timeline);
  await db.insert(timeline).values({ ...data, order: (row?.value ?? -1) + 1 });
  refresh();
}

export async function updateTimelineItem(id: number, formData: FormData) {
  await requireAdmin();
  await db.update(timeline).set(schema.parse(Object.fromEntries(formData))).where(eq(timeline.id, id));
  refresh();
}

export async function deleteTimelineItem(id: number) {
  await requireAdmin();
  await db.delete(timeline).where(eq(timeline.id, id));
  refresh();
}

export async function moveTimelineItem(id: number, direction: "up" | "down") {
  await requireAdmin();
  const rows = await db
    .select({ id: timeline.id, order: timeline.order })
    .from(timeline)
    .orderBy(asc(timeline.order), asc(timeline.id));

  const from = rows.findIndex((r) => r.id === id);
  const to = direction === "up" ? from - 1 : from + 1;
  if (from < 0 || to < 0 || to >= rows.length) return;

  const next = [...rows];
  [next[from], next[to]] = [next[to], next[from]];

  for (const [index, row] of next.entries()) {
    if (row.order !== index) {
      await db.update(timeline).set({ order: index }).where(eq(timeline.id, row.id));
    }
  }
  refresh();
}

/** Copia a trajetória que já aparece no site (lib/timeline.ts) para o banco, só se a tabela estiver vazia. */
export async function importDefaultTimeline() {
  await requireAdmin();
  const [{ value }] = await db.select({ value: count() }).from(timeline);
  if (value > 0) return;
  await db.insert(timeline).values(
    TIMELINE.map((t, i) => ({
      kind: t.kind,
      title: t.title,
      place: t.place,
      period: t.period,
      description: t.description,
      order: i,
    })),
  );
  refresh();
}
