"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Faq, Profile, Skill, TimelineEntry } from "@/db/schema";
import { SKILL_CATEGORIES, SKILL_CATEGORY_LABELS } from "@/lib/constants";
import type { OrbitProject } from "@/lib/orbit";
import { projectsUsing } from "@/lib/skill-match";
import { ContactForm } from "@/components/universo/contact-form";
import { ds } from "@/components/universo/ds";
import { GithubIcon, LinkedinIcon, MailIcon } from "@/components/universo/icons";
import { ThemeToggle } from "@/components/universo/theme-toggle";
import { Marca } from "@/lib/marca";

/* ------------------------------------------------------------------ */
/* Navegação                                                            */
/* ------------------------------------------------------------------ */
const NAV = [
  { id: "sobre", label: "Sobre" },
  { id: "tecnologias", label: "Tecnologias" },
  { id: "projetos", label: "Projetos" },
  { id: "trajetoria", label: "Trajetória" },
  { id: "perguntas", label: "Perguntas" },
  { id: "contato", label: "Contato" },
] as const;
type SecaoId = (typeof NAV)[number]["id"];

const COORD = "15°50'S 48°03'W";

type Props = {
  profile: Profile;
  skills: Skill[];
  faqs: Faq[];
  projects: OrbitProject[];
  timeline: TimelineEntry[];
  year: number;
};

export function EditorialHome({ profile, skills, faqs, projects, timeline, year }: Props) {
  const raiz = useRef<HTMLDivElement>(null);
  const palco = useRef<HTMLElement>(null);
  const ativoRef = useRef(0);
  const ocupado = useRef(false);
  const timers = useRef<number[]>([]);
  const [ativo, setAtivoState] = useState(0);
  const [menuAberto, setMenuAberto] = useState(false);
  const [destaque, setDestaque] = useState<number | null>(null);

  const setAtivo = useCallback((i: number) => {
    ativoRef.current = i;
    setAtivoState(i);
  }, []);

  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  // Barra fina de progresso ligada à rolagem (CSS var --p lida pela barra do cabeçalho).
  useEffect(() => {
    let raf = 0;
    const atualizar = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      raiz.current?.style.setProperty("--p", String(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0));
    };
    const aoRolar = () => {
      if (!raf) raf = requestAnimationFrame(atualizar);
    };
    atualizar();
    window.addEventListener("scroll", aoRolar, { passive: true });
    window.addEventListener("resize", aoRolar);
    return () => {
      window.removeEventListener("scroll", aoRolar);
      window.removeEventListener("resize", aoRolar);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  // Scroll spy: a seção que cruza a "faixa de leitura" no meio da tela vira a ativa.
  useEffect(() => {
    const obs = new IntersectionObserver(
      (entradas) =>
        entradas.forEach((e) => {
          if (!e.isIntersecting || ocupado.current) return;
          const i = NAV.findIndex((n) => n.id === e.target.id);
          if (i >= 0) setAtivo(i);
        }),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    NAV.forEach((n) => {
      const el = document.getElementById(n.id);
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
  }, [setAtivo]);

  useEffect(() => {
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuAberto(false);
    };
    window.addEventListener("keydown", aoTeclar);
    return () => window.removeEventListener("keydown", aoTeclar);
  }, []);

  // Clique no menu: o conteúdo atual desliza para um lado e a seção escolhida entra pelo lado oposto.
  const irPara = useCallback(
    (id: SecaoId | string, e?: { preventDefault: () => void }) => {
      e?.preventDefault();
      setMenuAberto(false);
      const alvo = document.getElementById(id);
      const i = NAV.findIndex((n) => n.id === id);
      if (!alvo) return;
      const el = palco.current;
      const de = ativoRef.current;
      const reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const pular = (comportamento: ScrollBehavior) => {
        if (i >= 0) setAtivo(i);
        alvo.scrollIntoView({ behavior: comportamento, block: "start" });
        window.history.replaceState(null, "", `#${id}`);
      };
      if (!el || ocupado.current || reduzido || i === de || i < 0) {
        pular(reduzido ? "auto" : "smooth");
        return;
      }
      const dir = i > de ? 1 : -1;
      const ease = "cubic-bezier(0.22, 1, 0.36, 1)";
      const trans = `translate 320ms ${ease}, opacity 320ms ${ease}`;
      ocupado.current = true;
      el.style.transition = trans;
      el.style.translate = `${-dir * 100}% 0`;
      el.style.opacity = "0";
      timers.current.push(
        window.setTimeout(() => {
          pular("instant");
          el.style.transition = "none";
          el.style.translate = `${dir * 100}% 0`;
          void el.offsetWidth; // registra a posição de entrada antes de animar
          el.style.transition = trans;
          el.style.translate = "0 0";
          el.style.opacity = "1";
          timers.current.push(
            window.setTimeout(() => {
              el.style.transition = "";
              el.style.translate = "";
              el.style.opacity = "";
              ocupado.current = false;
            }, 340),
          );
        }, 320),
      );
    },
    [setAtivo],
  );

  // De uma tecnologia para o projeto em que ela aparece.
  const abrirProjeto = (id: number) => {
    const card = document.getElementById(`projeto-${id}`);
    if (!card) return;
    setDestaque(id);
    card.scrollIntoView({ behavior: "smooth", block: "center" });
    timers.current.push(window.setTimeout(() => setDestaque(null), 2500));
  };

  return (
    <div ref={raiz} className="min-h-dvh overflow-x-clip bg-bh-void font-display text-bh-text">
      <a
        href="#conteudo"
        className="absolute -left-[999px] z-[100] bg-bh-amber px-4 py-2 font-code text-sm text-bh-void focus:left-2 focus:top-2"
      >
        Pular para o conteúdo
      </a>

      {/* Cabeçalho fixo com desfoque; a barra de 2px no topo acompanha a rolagem */}
      <header className="sticky top-0 z-50 h-14 border-b border-bh-line bg-[var(--vidro)] backdrop-blur-[8px]">
        <div
          aria-hidden="true"
          className="absolute left-0 top-0 h-[2px] w-full origin-left bg-bh-ember"
          style={{ transform: "scaleX(var(--p, 0))" }}
        />
        <div className="mx-auto flex h-full w-[min(1120px,100%-2.5rem)] items-center gap-2">
          <a
            href="#sobre"
            onClick={(e) => irPara("sobre", e)}
            aria-label="Ir para o início"
            className="mr-auto flex items-center gap-2.5 font-code text-base font-bold text-bh-flare no-underline"
          >
            <Marca className="h-7 w-7 shrink-0" />
            {profile.name}
          </a>

          <nav
            id="menu"
            aria-label="Navegação principal"
            className={`${
              menuAberto ? "flex" : "hidden"
            } absolute left-0 right-0 top-full flex-col border-b border-bh-line bg-bh-void px-5 pb-4 pt-2 md:static md:flex md:flex-row md:border-0 md:bg-transparent md:p-0`}
          >
            {NAV.map((n, i) => (
              <a
                key={n.id}
                href={`#${n.id}`}
                onClick={(e) => irPara(n.id, e)}
                aria-current={i === ativo ? "true" : undefined}
                className={`border-b px-3 py-3 font-code text-[13px] no-underline transition md:py-1.5 ${
                  i === ativo
                    ? "border-bh-ember text-bh-amber"
                    : "border-bh-line text-bh-mute hover:text-bh-flare md:border-transparent"
                }`}
              >
                {n.label}
              </a>
            ))}
          </nav>

          <ThemeToggle />

          <button
            type="button"
            onClick={() => setMenuAberto((v) => !v)}
            aria-label={menuAberto ? "Fechar menu" : "Abrir menu"}
            aria-expanded={menuAberto}
            aria-controls="menu"
            className="grid h-8 w-8 place-items-center border border-bh-line text-bh-flare md:hidden"
          >
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
              {menuAberto ? <path d="M5 5l14 14M19 5L5 19" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </header>

      <main id="conteudo" ref={palco}>
        {/* ===== 01 // SOBRE ===== */}
        <section id="sobre" aria-labelledby="t-sobre" className="scroll-mt-14 py-16 sm:py-20">
          <div className="mx-auto w-[min(1120px,100%-2.5rem)]">
            <Rotulo>01 // SOBRE</Rotulo>
            <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
              <div className="md:col-span-7">
                <h1 id="t-sobre" className="mb-3 text-4xl sm:text-6xl">
                  {profile.name}
                </h1>
                <p className="mb-6 max-w-xl font-code text-sm text-bh-amber sm:text-base">
                  {profile.headline}
                  {profile.location ? ` · ${profile.location}` : ""}
                </p>
                <p className="max-w-[64ch] whitespace-pre-line leading-relaxed text-bh-text/90">{profile.bio}</p>

                <dl className="my-6 border-t border-bh-line">
                  <Linha rotulo="Nome" valor={profile.name} />
                  {profile.location && <Linha rotulo="Local" valor={profile.location} />}
                  <Linha rotulo="Coord." valor={COORD} />
                </dl>

                <div className="flex flex-wrap items-center gap-2">
                  {profile.resumeUrl && (
                    <a href={profile.resumeUrl} target="_blank" rel="noopener noreferrer" className={ds.btnPrimary}>
                      Baixar currículo
                    </a>
                  )}
                  <a href="#projetos" onClick={(e) => irPara("projetos", e)} className={ds.btnGhost}>
                    Ver projetos
                  </a>
                  <a href="#contato" onClick={(e) => irPara("contato", e)} className={ds.btnGhost}>
                    Falar comigo
                  </a>
                  <SocialLinks profile={profile} />
                </div>
              </div>

              <div className="md:col-span-5">
                <Portrait profile={profile} />
              </div>
            </div>
          </div>
        </section>

        {/* ===== 02 // TECNOLOGIAS ===== */}
        <Secao id="tecnologias" rotulo="02 // TECNOLOGIAS" titulo="Tecnologias">
          <SkillsPanel skills={skills} projects={projects} year={year} onOpenProject={abrirProjeto} />
        </Secao>

        {/* ===== 03 // PROJETOS ===== */}
        <Secao id="projetos" rotulo="03 // PROJETOS" titulo="Projetos">
          {projects.length === 0 ? (
            <p className="text-bh-mute">Nenhum projeto cadastrado ainda.</p>
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-12">
              {projects.map((p, i) => (
                <ProjectCard key={p.id} project={p} indice={i} destacado={destaque === p.id} />
              ))}
            </div>
          )}
        </Secao>

        {/* ===== 04 // TRAJETÓRIA ===== */}
        <Secao id="trajetoria" rotulo="04 // TRAJETÓRIA" titulo="Trajetória">
          <ol className="border-t border-bh-line">
            {timeline.map((t) => (
              <li key={t.id} className="grid grid-cols-1 gap-1 border-b border-bh-line py-4 sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-6">
                <span className="font-code text-sm text-bh-ember">{t.period}</span>
                <div className="min-w-0 [overflow-wrap:anywhere]">
                  <h3 className="mb-1 text-lg">{t.title}</h3>
                  <p className="font-code text-xs text-bh-mute">
                    {t.place} · {t.kind}
                  </p>
                  <p className="mt-2 max-w-[64ch] whitespace-pre-line text-sm leading-relaxed text-bh-text/90">
                    <Texto>{t.description}</Texto>
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </Secao>

        {/* ===== 05 // PERGUNTAS ===== */}
        <Secao id="perguntas" rotulo="05 // PERGUNTAS" titulo="Perguntas frequentes">
          <div className="max-w-3xl">
            <FaqPanel faqs={faqs} />
          </div>
        </Secao>

        {/* ===== 06 // CONTATO ===== */}
        <Secao id="contato" rotulo="06 // CONTATO" titulo="Vamos conversar">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-2">
            <div>
              <dl className="border-t border-bh-line">
                {profile.location && <Linha rotulo="Local" valor={profile.location} />}
                {profile.githubUrl && (
                  <Linha
                    rotulo="GitHub"
                    valor={
                      <a href={profile.githubUrl} target="_blank" rel="noopener noreferrer">
                        {profile.githubUrl.replace(/^https?:\/\//, "")}
                      </a>
                    }
                  />
                )}
                {profile.linkedinUrl && (
                  <Linha
                    rotulo="LinkedIn"
                    valor={
                      <a href={profile.linkedinUrl} target="_blank" rel="noopener noreferrer">
                        {profile.linkedinUrl.replace(/^https?:\/\//, "")}
                      </a>
                    }
                  />
                )}
                {profile.email && <Linha rotulo="E-mail" valor={<a href={`mailto:${profile.email}`}>{profile.email}</a>} />}
              </dl>
              <div className="mt-4">
                <SocialLinks profile={profile} />
              </div>
            </div>
            <ContactForm />
          </div>
        </Secao>
      </main>

      <footer className="border-t border-bh-line py-6">
        <div className="mx-auto flex w-[min(1120px,100%-2.5rem)] flex-wrap items-center justify-between gap-2 font-code text-xs text-bh-mute">
          <span className="flex items-center gap-2">
            <Marca className="h-4 w-4 shrink-0" />
            <span>
              © {year} {profile.name} ·{" "}
              <Link href="/privacidade" className="no-underline hover:text-bh-flare">
                privacidade
              </Link>{" "}
              ·{" "}
              <Link href="/termos" className="no-underline hover:text-bh-flare">
                termos
              </Link>
            </span>
          </span>
          <span>{COORD}</span>
        </div>
      </footer>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Peças                                                                */
/* ------------------------------------------------------------------ */
/**
 * Transforma links em texto: "[rótulo](url)" e URLs soltas viram links clicáveis que quebram linha
 * (o resto do texto fica como está). Só aceita http(s), então nada de javascript: etc.
 */
const LINKS = /\[([^\]]+)\]\s*\((https?:\/\/[^\s)]+)\)|(https?:\/\/[^\s)\]]*[^\s)\].,;:!?])/g;

function Texto({ children }: { children: string }) {
  const partes: React.ReactNode[] = [];
  let ultimo = 0;
  for (const m of children.matchAll(LINKS)) {
    const i = m.index ?? 0;
    if (i > ultimo) partes.push(children.slice(ultimo, i));
    const url = m[2] ?? m[3];
    // Quando o "rótulo" é a própria URL (comum em certificados), mostra um texto curto no lugar.
    const rotulo = m[1] && !/^https?:\/\//.test(m[1]) ? m[1] : "abrir link ↗";
    partes.push(
      <a key={i} href={url} target="_blank" rel="noopener noreferrer">
        {rotulo}
      </a>,
    );
    ultimo = i + m[0].length;
  }
  if (ultimo < children.length) partes.push(children.slice(ultimo));
  return <>{partes}</>;
}

function Rotulo({ children }: { children: string }) {
  return (
    <p className="mb-6 inline-block border border-bh-ember px-2.5 py-0.5 font-code text-[13px] tracking-[0.06em] text-bh-ember">
      {children}
    </p>
  );
}

function Secao({
  id,
  rotulo,
  titulo,
  children,
}: {
  id: SecaoId;
  rotulo: string;
  titulo: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`t-${id}`} className="scroll-mt-14 border-t border-bh-line py-16 sm:py-20">
      <div className="mx-auto w-[min(1120px,100%-2.5rem)]">
        <Rotulo>{rotulo}</Rotulo>
        <h2 id={`t-${id}`} className="mb-8 text-3xl sm:text-4xl">
          {titulo}
        </h2>
        {children}
      </div>
    </section>
  );
}

function Linha({ rotulo, valor }: { rotulo: string; valor: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[6rem_1fr] gap-4 border-b border-bh-line py-2.5">
      <dt className="font-code text-xs text-bh-mute">{rotulo}</dt>
      <dd className="m-0 [overflow-wrap:anywhere]">{valor}</dd>
    </div>
  );
}

function SocialLinks({ profile }: { profile: Profile }) {
  const cls = "flex h-9 w-9 items-center justify-center text-bh-mute no-underline transition hover:text-bh-flare";
  return (
    <span className="flex items-center">
      {profile.githubUrl && (
        <a href={profile.githubUrl} target="_blank" rel="noopener noreferrer" aria-label="GitHub" className={cls}>
          <GithubIcon />
        </a>
      )}
      {profile.linkedinUrl && (
        <a href={profile.linkedinUrl} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className={cls}>
          <LinkedinIcon />
        </a>
      )}
      {profile.email && (
        <a href={`mailto:${profile.email}`} aria-label="Enviar e-mail" className={cls}>
          <MailIcon />
        </a>
      )}
    </span>
  );
}

/** Retrato: a foto enviada pelo admin; se falhar, o retrato em ASCII; sem nada, as iniciais. */
function Portrait({ profile }: { profile: Profile }) {
  const [failed, setFailed] = useState(false);
  const src = profile.photoUrl || "/foto.jpg";
  const initials = profile.name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("");

  return (
    <figure className="m-0 border border-bh-line bg-bh-surface p-4">
      <div className="grid aspect-[4/5] w-full place-items-center overflow-hidden border border-bh-line bg-bh-void">
        {!failed ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={src}
            alt={`Foto de ${profile.name}`}
            className="h-full w-full object-cover"
            onError={() => setFailed(true)}
          />
        ) : profile.photoAscii ? (
          <pre
            aria-label={`Retrato de ${profile.name} em ASCII`}
            className="overflow-hidden whitespace-pre font-code text-[3px] leading-[3px] text-bh-amber"
          >
            {profile.photoAscii}
          </pre>
        ) : (
          <span className="text-5xl font-medium text-bh-amber">{initials}</span>
        )}
      </div>
      <figcaption className="mt-3 font-code text-xs text-bh-mute">Fig. 1 — {profile.name}</figcaption>
    </figure>
  );
}

function sinceLabel(since: number, year: number) {
  const y = year - since;
  const span = y <= 0 ? "menos de 1 ano" : y === 1 ? "1 ano" : `${y} anos`;
  return `desde ${since} · ${span}`;
}

function SkillsPanel({
  skills,
  projects,
  year,
  onOpenProject,
}: {
  skills: Skill[];
  projects: OrbitProject[];
  year: number;
  onOpenProject: (id: number) => void;
}) {
  if (skills.length === 0) return <p className="text-bh-mute">Nenhuma tecnologia cadastrada ainda.</p>;
  return (
    <div>
      <p className="mb-6 max-w-[64ch] font-code text-xs leading-relaxed text-bh-mute">
        em vez de porcentagem: desde quando eu uso cada tecnologia e os projetos em que ela aparece. Toque num projeto para ir até ele.
      </p>
      <div className="grid grid-cols-1 gap-x-10 gap-y-8 md:grid-cols-2">
        {SKILL_CATEGORIES.map((category) => {
          const items = skills
            .filter((s) => s.category === category)
            .map((skill) => ({ skill, used: projectsUsing(skill.name, projects) }))
            .sort(
              (a, b) =>
                b.used.length - a.used.length ||
                (a.skill.since ?? 9999) - (b.skill.since ?? 9999) ||
                b.skill.level - a.skill.level,
            );
          if (items.length === 0) return null;
          return (
            <section key={category}>
              <h3 className="mb-3 font-code text-sm font-normal tracking-normal text-bh-amber">
                {SKILL_CATEGORY_LABELS[category]}
              </h3>
              <ul className="space-y-3">
                {items.map(({ skill, used }) => (
                  <li key={skill.id} className="border-b border-bh-line pb-3">
                    <div className="flex items-baseline justify-between gap-3">
                      <span>{skill.name}</span>
                      {skill.since && (
                        <span className="shrink-0 font-code text-xs text-bh-ember">{sinceLabel(skill.since, year)}</span>
                      )}
                    </div>
                    <p className="mt-0.5 font-code text-xs text-bh-mute">
                      {used.length === 0
                        ? "sem projeto cadastrado"
                        : `usada em ${used.length} ${used.length === 1 ? "projeto" : "projetos"}`}
                    </p>
                    {used.length > 0 && (
                      <ul className="mt-1.5 flex flex-wrap gap-1.5">
                        {used.map((p) => (
                          <li key={p.id}>
                            <button
                              type="button"
                              onClick={() => onOpenProject(p.id)}
                              className="border border-bh-line px-2.5 py-0.5 font-code text-xs text-bh-text transition hover:border-bh-ember hover:text-bh-flare"
                            >
                              {p.title}
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}

/** Grade editorial assimétrica 7/5 · 5/7 (12 colunas). */
function ProjectCard({ project, indice, destacado }: { project: OrbitProject; indice: number; destacado: boolean }) {
  const [imgFailed, setImgFailed] = useState(false);
  const larga = indice % 4 === 0 || indice % 4 === 3;
  return (
    <article
      id={`projeto-${project.id}`}
      className={`scroll-mt-20 border bg-bh-surface p-6 transition-colors ${
        destacado ? "border-bh-amber" : "border-bh-line hover:border-bh-amber"
      } ${larga ? "md:col-span-7" : "md:col-span-5"}`}
    >
      <p className="font-code text-xs text-bh-mute">P.{String(indice + 1).padStart(2, "0")}</p>
      {project.imageUrl && !imgFailed && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={project.imageUrl}
          alt={`Imagem do projeto ${project.title}`}
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="mt-3 h-auto max-h-60 w-full border border-bh-line bg-bh-void/50 object-contain"
        />
      )}
      <h3 className="mb-3 mt-3 text-xl">{project.title}</h3>
      <p className="whitespace-pre-line text-sm leading-relaxed text-bh-text/90 [overflow-wrap:anywhere]">
        <Texto>{project.description}</Texto>
      </p>
      {project.technologies.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-1.5">
          {project.technologies.map((t) => (
            <li key={t} className={ds.tag}>
              {t}
            </li>
          ))}
        </ul>
      )}
      {(project.liveUrl || project.githubUrl) && (
        <div className="mt-5 flex flex-wrap gap-2">
          {project.liveUrl && (
            <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className={ds.btnPrimary}>
              Ver online
            </a>
          )}
          {project.githubUrl && (
            <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className={ds.btnGhost}>
              Código no GitHub
            </a>
          )}
        </div>
      )}
    </article>
  );
}

function FaqPanel({ faqs }: { faqs: Faq[] }) {
  if (faqs.length === 0) return <p className="text-bh-mute">Nenhuma pergunta cadastrada ainda.</p>;
  return (
    <div className="divide-y divide-bh-line border-y border-bh-line">
      {faqs.map((f) => (
        <details key={f.id} className="group py-3">
          <summary className="flex cursor-pointer list-none items-start justify-between gap-3 text-bh-flare marker:hidden">
            <span>{f.question}</span>
            <span aria-hidden className="font-code text-bh-ember transition group-open:rotate-45">
              +
            </span>
          </summary>
          <p className="mt-2 whitespace-pre-line text-bh-text/85 [overflow-wrap:anywhere]">
            <Texto>{f.answer}</Texto>
          </p>
        </details>
      ))}
    </div>
  );
}
