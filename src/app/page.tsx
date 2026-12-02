import { getFaqs, getProfile, getProjects, getSkills, getTimeline } from "@/db/queries";
import type { TimelineEntry } from "@/db/schema";
import { EditorialHome } from "@/components/home/editorial-home";
import { projectImageSrc, publicImageSrc } from "@/lib/image-data";
import type { OrbitProject } from "@/lib/orbit";
import { TIMELINE } from "@/lib/timeline";

// Os dados vêm do banco; o admin chama revalidatePath("/") ao salvar.
export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [profile, skills, rows, faqs, timelineRows] = await Promise.all([
    getProfile(),
    getSkills(),
    getProjects(),
    getFaqs(),
    getTimeline(),
  ]);

  const projects: OrbitProject[] = rows.map((p) => ({
    id: p.id,
    title: p.title,
    description: p.description,
    // a imagem sai sempre por /imagem/projeto/ID (mesmo site: sem problema de CORS e sem peso no HTML)
    imageUrl: projectImageSrc(p.id, p.imageUrl),
    liveUrl: p.liveUrl,
    githubUrl: p.githubUrl,
    technologies: p.technologies,
  }));

  // Trajetória: vem do banco (editável em /admin/timeline). Enquanto a tabela estiver vazia, mostra a lista padrão.
  const timeline: TimelineEntry[] =
    timelineRows.length > 0
      ? timelineRows
      : TIMELINE.map((t, i) => ({
          id: -(i + 1),
          kind: t.kind,
          title: t.title,
          place: t.place,
          period: t.period,
          description: t.description,
          order: i,
        }));

  return (
    <EditorialHome
      profile={{ ...profile, photoUrl: publicImageSrc(profile.photoUrl, "/foto") }}
      skills={skills}
      faqs={faqs}
      projects={projects}
      timeline={timeline}
      year={new Date().getFullYear()}
    />
  );
}
