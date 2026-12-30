import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { getWhiteboardIdea, getAllWhiteboardIdeas } from '@/lib/mdx'
import WhiteboardClient from './WhiteboardClient'

function Prose({ items }: { items: string[] }) {
  return (
    <>
      {items.map((text, i) => (
        <p key={i} className="text-base text-slate-600 dark:text-slate-300 leading-[1.75]">
          {text}
        </p>
      ))}
    </>
  )
}

function DocSection({
  id,
  n,
  title,
  children,
}: {
  id: string
  n: number
  title: string
  children: React.ReactNode
}) {
  return (
    <section id={id} className="scroll-mt-24 flex flex-col gap-4">
      <h2 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
        <span className="font-mono text-[15px] text-slate-500 dark:text-slate-400 mr-3">{n}</span>
        {title}
      </h2>
      {children}
    </section>
  )
}

export async function generateStaticParams() {
  const ideas = getAllWhiteboardIdeas()
  return ideas.map((i) => ({ slug: i.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const idea = getWhiteboardIdea(slug)
  if (!idea) return {}
  return {
    title: `${idea.title} | Shailendra Singh`,
    description: idea.brief,
  }
}

const statusBadge: Record<string, string> = {
  amber: 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800',
  green: 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800',
  blue: 'bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-400 border-sky-200 dark:border-sky-800',
  violet: 'bg-violet-50 dark:bg-violet-950/40 text-violet-700 dark:text-violet-400 border-violet-200 dark:border-violet-800',
}

const statusDot: Record<string, string> = {
  amber: 'bg-amber-500',
  green: 'bg-emerald-500',
  blue: 'bg-sky-500',
  violet: 'bg-violet-500',
}

export default async function WhiteboardIdeaPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const idea = getWhiteboardIdea(slug)
  if (!idea) notFound()

  const started = new Date(idea.date)
  const meta: { label: string; value: string; href?: string; mono?: boolean }[] = [
    { label: 'Status', value: idea.status },
    {
      label: 'Started',
      value: Number.isNaN(started.getTime())
        ? idea.date
        : started.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
    },
    { label: 'Sector', value: idea.sector },
  ]
  if (idea.github) {
    meta.push({
      label: 'Repo',
      value: idea.github.replace('https://github.com/', ''),
      href: idea.github,
    })
  }
  if (idea.cost) meta.push({ label: 'Runs at', value: idea.cost.total, mono: true })

  const sections = [
    { id: 'motivation', label: 'Motivation', show: idea.why.length > 0 },
    { id: 'scope', label: 'What it does', show: idea.what.length > 0 },
    { id: 'design', label: 'Design', show: idea.how.length > 0 || (idea.stages?.length ?? 0) > 0 },
    { id: 'stack', label: 'Tech stack', show: true },
    { id: 'cost', label: 'Cost to run', show: !!idea.cost },
    { id: 'alternatives', label: 'Alternatives', show: (idea.alternatives?.length ?? 0) > 0 },
  ].filter((x) => x.show)
  const nOf = (id: string) => sections.findIndex((x) => x.id === id) + 1
  const toc = [
    { id: 'summary', label: 'Summary', n: 0 },
    ...sections.map((x, i) => ({ id: x.id, label: x.label, n: i + 1 })),
  ]

  return (
    <main className="min-h-screen bg-white dark:bg-[#0a0a0a] text-slate-900 dark:text-slate-100 font-sans antialiased">
      {/* Top bar — back nav + copy link (client) */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-white/80 dark:bg-[#0a0a0a]/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/#projects"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-colors"
            >
              <ArrowLeft size={15} />
              Projects
            </Link>
            {idea.rfc && (
              <>
                <span className="text-slate-300 dark:text-slate-700">/</span>
                <span className="font-mono text-xs text-slate-400 dark:text-slate-500">{idea.rfc}</span>
              </>
            )}
          </div>
          {/* Copy link lives in client component */}
          <WhiteboardClient idea={idea} topBarOnly />
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 pt-28 pb-24 flex flex-wrap lg:flex-nowrap gap-x-14 gap-y-8 items-start">
        {/* Contents */}
        <nav
          aria-label="Contents"
          className="w-full lg:w-48 lg:shrink-0 lg:sticky lg:top-24 flex flex-col gap-0.5"
        >
          <span className="font-mono text-[11px] uppercase tracking-widest text-slate-500 dark:text-slate-400 pb-2">
            Contents
          </span>
          <div className="flex flex-wrap lg:flex-col gap-x-5 lg:gap-x-0">
            {toc.map((t) => (
              <a
                key={t.id}
                href={`#${t.id}`}
                className="flex gap-2.5 py-1.5 lg:pl-3 lg:border-l-2 border-slate-200 dark:border-slate-800 text-sm text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:border-slate-900 dark:hover:border-white transition-colors"
              >
                <span className="font-mono text-xs text-slate-500 dark:text-slate-500 pt-0.5">
                  {t.n}
                </span>
                {t.label}
              </a>
            ))}
          </div>
        </nav>

        <article className="flex-1 min-w-0 max-w-3xl flex flex-col gap-12">
          {/* Header */}
          <header id="summary" className="scroll-mt-24 flex flex-col gap-5">
            <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white leading-tight tracking-tight">
              {idea.title}
            </h1>
            <dl className="grid sm:grid-cols-2 rounded-xl border border-slate-200 dark:border-slate-800 text-sm overflow-hidden">
              {meta.map((m, i) => (
                <div
                  key={m.label}
                  className={`flex gap-3 px-4 py-3 border-slate-200 dark:border-slate-800 ${i >= 2 ? 'border-t' : ''} ${i % 2 === 1 ? 'sm:border-l' : ''} ${i === 1 ? 'border-t sm:border-t-0' : ''}`}
                >
                  <dt className="w-16 shrink-0 text-slate-500 dark:text-slate-400">{m.label}</dt>
                  <dd className="min-w-0 font-medium text-slate-900 dark:text-slate-100 break-words">
                    {m.href ? (
                      <a
                        href={m.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-mono text-[13px] underline decoration-slate-300 dark:decoration-slate-600 underline-offset-2 hover:decoration-current"
                      >
                        {m.value}
                      </a>
                    ) : (
                      <span className={m.mono ? 'font-mono text-[13px]' : ''}>{m.value}</span>
                    )}
                  </dd>
                </div>
              ))}
            </dl>
            <p className="text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
              <b className="font-semibold text-slate-900 dark:text-white">Summary.</b> {idea.brief}
            </p>
          </header>

          {idea.why.length > 0 && (
            <DocSection id="motivation" n={nOf('motivation')} title="Motivation">
              <Prose items={idea.why} />
            </DocSection>
          )}

          {idea.what.length > 0 && (
            <DocSection id="scope" n={nOf('scope')} title="What it does">
              <Prose items={idea.what} />
            </DocSection>
          )}

          {(idea.how.length > 0 || (idea.stages?.length ?? 0) > 0) && (
            <DocSection id="design" n={nOf('design')} title="Design">
              {idea.stages && idea.stages.length > 0 && (
                <div className="flex flex-wrap gap-2.5 p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#111111]">
                  {idea.stages.map((st, i) => {
                    const last = i === idea.stages!.length - 1
                    return (
                      <div
                        key={st.name}
                        className={`flex-1 basis-36 min-w-0 flex flex-col gap-1.5 p-3.5 rounded-lg border ${
                          last
                            ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800'
                            : 'bg-white dark:bg-[#1a1a1a] border-slate-300 dark:border-slate-700'
                        }`}
                      >
                        <span className="font-mono text-xs font-medium text-slate-900 dark:text-slate-100">
                          {st.name}
                        </span>
                        <span className="text-[13px] leading-snug text-slate-600 dark:text-slate-400">
                          {st.note}
                        </span>
                      </div>
                    )
                  })}
                </div>
              )}
              <Prose items={idea.how} />
            </DocSection>
          )}

          <DocSection id="stack" n={nOf('stack')} title="Tech stack">
            {idea.stackWhy && idea.stackWhy.length > 0 ? (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-x-auto">
                <table className="w-full min-w-[480px] text-sm text-left">
                  <thead className="bg-slate-50 dark:bg-[#111111] font-mono text-[11px] uppercase tracking-widest text-slate-500 dark:text-slate-400">
                    <tr>
                      <th scope="col" className="px-4 py-2.5 font-normal w-44">Choice</th>
                      <th scope="col" className="px-4 py-2.5 font-normal">Why this one</th>
                    </tr>
                  </thead>
                  <tbody>
                    {idea.stackWhy.map((k) => (
                      <tr key={k.name} className="border-t border-slate-200 dark:border-slate-800 align-top">
                        <th scope="row" className="px-4 py-3 font-semibold text-slate-900 dark:text-slate-100">
                          {k.name}
                        </th>
                        <td className="px-4 py-3 leading-relaxed text-slate-600 dark:text-slate-300">
                          {k.why}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {idea.stack.map((tech) => (
                  <span
                    key={tech}
                    className="px-2.5 py-1 text-xs font-mono rounded-md border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-[#1a1a1a]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            )}
          </DocSection>

          {idea.cost && (
            <DocSection id="cost" n={nOf('cost')} title="Cost to run">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-x-auto">
                <table className="w-full min-w-[420px] text-sm">
                  <tbody>
                    {idea.cost.items.map((c) => (
                      <tr key={c.item} className="border-b border-slate-200 dark:border-slate-800">
                        <td className="px-4 py-3 text-slate-900 dark:text-slate-100">
                          {c.item}
                          {c.note && (
                            <span className="ml-2 text-slate-500 dark:text-slate-400">{c.note}</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-slate-900 dark:text-slate-100">
                          {c.amount}
                        </td>
                      </tr>
                    ))}
                    <tr className="bg-slate-50 dark:bg-[#111111] font-semibold">
                      <td className="px-4 py-3 text-slate-900 dark:text-white">Total</td>
                      <td className="px-4 py-3 text-right font-mono text-slate-900 dark:text-white">
                        {idea.cost.total}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              {idea.cost.note && (
                <p className="text-xs text-slate-500 dark:text-slate-400">{idea.cost.note}</p>
              )}
            </DocSection>
          )}

          {idea.alternatives && idea.alternatives.length > 0 && (
            <DocSection id="alternatives" n={nOf('alternatives')} title="Alternatives considered">
              {idea.alternatives.map((a) => (
                <p key={a.title} className="text-base text-slate-600 dark:text-slate-300 leading-[1.75]">
                  <b className="font-semibold text-slate-900 dark:text-white">{a.title}.</b> {a.text}
                </p>
              ))}
            </DocSection>
          )}

        {/* Interactive: upvotes, comments, media (full mode) */}
        <WhiteboardClient idea={idea} />
        </article>
      </div>
    </main>
  )
}
