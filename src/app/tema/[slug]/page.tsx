import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { getTopic, topicIdFromSlug, topicSlug } from "@/lib/content/queries";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { LessonBody } from "@/components/lesson-body";
import { lessonHeadings } from "@/lib/content/lesson-markdown";
import { ArrowUpRight, Target } from "lucide-react";
import { QuestionCard } from "@/components/questions/question-card";
import { readLesson } from "@/lib/content/lessons";
import { getCurrentUser } from "@/lib/auth/session";
import { canAccessModule, hasFullAccess, isFreeModule, moduleOfTopic, requireSignUpForFreeModule } from "@/lib/billing/access";
import { FullCourseUpsell } from "@/components/billing/full-course-upsell";
import { lockedTotals } from "@/lib/billing/upsell";
import { Paywall } from "@/components/billing/paywall";

export const dynamic = "force-dynamic";

/** Nodarbības sākums viesim: pirmā rindkopa (bez virsraksta beigās). */
function lessonTeaser(body: string) {
  const chunks = body.split(/\n\s*\n/);
  const out: string[] = [];
  for (const c of chunks) {
    if (c.startsWith("## ")) break;
    out.push(c);
  }
  return (out.length ? out : chunks.slice(0, 1)).join("\n\n");
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const data = await getTopic(topicIdFromSlug((await params).slug));
  return { title: data ? `${data.topic.id} ${data.topic.titleLv}` : undefined };
}

export default async function TopicPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ cilne?: string }>;
}) {
  const data = await getTopic(topicIdFromSlug((await params).slug));
  const tab =
    (await searchParams).cilne === "jautajumi" ? "questions" : "lesson";
  if (!data) notFound();
  const { topic, questions, prev, next } = data;
  const t = await getTranslations("topic");
  const lesson = readLesson(topic.id);
  const userId = (await getCurrentUser())?.id;
  requireSignUpForFreeModule(userId, topic.module.id, `/tema/${topicSlug(topic.id)}`);
  const allowed = await canAccessModule(userId, topic.module.id);
  // pēdējā bezmaksas tēma: nākamā ir slēgta → aicinājums uz pilno kursu
  const upsell =
    allowed && next && isFreeModule(topic.module.id) && !isFreeModule(moduleOfTopic(next.id)) && !(await hasFullAccess(userId)) ? (
      <FullCourseUpsell title="Šī ir pēdējā bezmaksas tēma" {...(await lockedTotals())} />
    ) : null;
  // bez piekļuves — nodarbības sākums (pirmās divas rindkopas) un aicinājums iegādāties
  const lessonBody =
    lesson && !allowed ? lessonTeaser(lesson.body) : lesson?.body;

  const headings = lesson && allowed ? lessonHeadings(lesson.body) : [];
  const siblings = topic.module.topics;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <Breadcrumbs
        items={[
          { href: "/#moduli", label: "Moduļi" },
          { href: `/modulis/${topic.module.id}`, label: topic.module.titleLv },
          { label: topic.titleLv },
        ]}
      />

      <div className="mt-8 grid gap-10 lg:grid-cols-[15rem_1fr] lg:gap-14">
        <aside className="hidden lg:block">
          <nav
            aria-label="Moduļa tēmas"
            className="sticky top-6 border-r border-line pr-6"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">
              Tēmas
            </p>
            <ol className="mt-5 space-y-1">
              {siblings.map((s, i) => {
                const current = s.id === topic.id;
                return (
                  <li key={s.id}>
                    <Link
                      href={`/tema/${topicSlug(s.id)}`}
                      aria-current={current ? "page" : undefined}
                      className={`flex gap-3 rounded-lg py-2 text-[15px] leading-snug ${current ? "font-semibold text-accent-strong" : "text-muted hover:text-ink"}`}
                    >
                      <span className="w-4 shrink-0 tabular-nums">{i + 1}</span>
                      <span>{s.titleLv}</span>
                    </Link>
                  </li>
                );
              })}
            </ol>
            <Link
              href={`/modulis/${topic.module.id}/trenins`}
              className="mt-5 flex items-center gap-2 text-[15px] text-muted hover:text-accent-strong"
            >
              <Target aria-hidden="true" className="size-4" /> Moduļa treniņš
            </Link>
          </nav>
        </aside>

        <article className="min-w-0 max-w-3xl">
          <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold uppercase tracking-[0.16em] text-muted">
            {lesson && (
              <span className="normal-case tracking-normal">~{lesson.minutes} min lasīšanai</span>
            )}
          </p>
          <h1 className="mt-3 text-4xl font-semibold leading-[1.1] tracking-tight text-balance sm:text-5xl">
            {topic.titleLv}
          </h1>
          {lesson && lesson.title !== topic.titleLv && (
            <p className="mt-4 text-lg text-muted">{lesson.title}</p>
          )}

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href={`/tema/${topicSlug(topic.id)}/trenins`}
              className="btn-primary"
            >
              {t("practice", { count: questions.length })}
            </Link>
          </div>

          <nav
            aria-label="Tēmas sadaļas"
            className="mt-8 flex gap-1 border-b border-line"
          >
            {[
              {
                key: "lesson",
                href: `/tema/${topicSlug(topic.id)}`,
                label: "Teorija",
              },
              {
                key: "questions",
                href: `/tema/${topicSlug(topic.id)}?cilne=jautajumi`,
                label: `${t("questionsHeading")} (${questions.length})`,
              },
            ].map((it) => (
              <Link
                key={it.key}
                href={it.href}
                scroll={false}
                aria-current={tab === it.key ? "page" : undefined}
                className={`-mb-px inline-flex min-h-12 items-center border-b-2 px-4 text-[15px] ${tab === it.key ? "border-accent font-semibold text-ink" : "border-transparent text-muted hover:text-ink"}`}
              >
                {it.label}
              </Link>
            ))}
          </nav>

          {tab === "lesson" && (
            <>
              {headings.length > 1 && (
                <nav
                  aria-labelledby="toc-h"
                  className="mt-8 border-l-2 border-brand pl-5"
                >
                  <p
                    id="toc-h"
                    className="text-xs font-semibold uppercase tracking-[0.16em] text-muted"
                  >
                    Šajā tēmā
                  </p>
                  <ol className="mt-3 space-y-2 text-[15px]">
                    {headings.map((h, i) => (
                      <li key={h.id}>
                        <a
                          href={`#${h.id}`}
                          className="hover:text-accent-strong hover:underline"
                        >
                          {i + 1}. {h.text}
                        </a>
                      </li>
                    ))}
                  </ol>
                </nav>
              )}

              <section className="mt-8" aria-label="Teorija">
                {lesson ? (
                  <>
                    <LessonBody markdown={lessonBody ?? ""} />
                    {!allowed && (
                      <div className="mt-8">
                        <Paywall title="Visa tēma pieejama ar pilnu piekļuvi" />
                      </div>
                    )}
                    <p className="mt-10 border-t border-line pt-4 text-sm text-muted">
                      <span className="font-semibold text-ink">
                        {t("lessonSources")}:
                      </span>{" "}
                      {lesson.sources}
                    </p>
                    <p className="mt-1 text-xs text-muted">
                      {t("lessonDraft")}
                    </p>
                    {allowed && (
                      <div className="mt-8 rounded-2xl bg-accent-soft p-6">
                        <p className="text-xl font-semibold tracking-tight">
                          Pārbaudi, ko atceries
                        </p>
                        <p className="mt-1 text-sm text-muted">
                          {questions.length} jautājumi par šo tēmu, ar
                          skaidrojumu pēc katras atbildes.
                        </p>
                        <Link
                          href={`/tema/${topicSlug(topic.id)}/trenins`}
                          className="btn-primary mt-4 gap-2"
                        >
                          {t("practiceAfterLesson", {
                            count: questions.length,
                          })}{" "}
                          <ArrowUpRight aria-hidden="true" className="size-4" />
                        </Link>
                      </div>
                    )}
                  </>
                ) : (
                  <p className="text-muted">{t("lessonSoon")}</p>
                )}
              </section>
            </>
          )}

          {tab === "questions" && (
            <section aria-label={t("questionsHeading")} className="mt-6">
              {allowed ? (
                <ol className="divide-y divide-line">
                  {questions.map((q) => (
                    <li key={q.id} className="py-5">
                      <QuestionCard q={q} allowed />
                    </li>
                  ))}
                </ol>
              ) : (
                // bez piekļuves maksas moduļa jautājumi netiek rādīti vispār
                <Paywall title={`${questions.length} jautājumi par šo tēmu — pilnajā kursā`} />
              )}
            </section>
          )}

          {upsell && <div className="mt-10">{upsell}</div>}

          <nav
            className="mt-10 flex flex-wrap justify-between gap-3 text-sm"
            aria-label="Tēmas"
          >
            {prev ? (
              <Link className="btn-ghost" href={`/tema/${topicSlug(prev.id)}`}>
                ← {prev.titleLv}
              </Link>
            ) : (
              <span />
            )}
            {next && !upsell && (
              <Link className="btn-ghost" href={`/tema/${topicSlug(next.id)}`}>
                {next.titleLv} →
              </Link>
            )}
          </nav>
        </article>
      </div>
    </div>
  );
}
