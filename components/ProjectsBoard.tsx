'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { ArrowRight, Github } from 'lucide-react'
import type { WhiteboardIdeaMeta } from '@/lib/types'

const statusBadge: Record<string, string> = {
  amber: 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400',
  green: 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400',
  blue: 'bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-400',
  violet: 'bg-violet-50 dark:bg-violet-950/40 text-violet-700 dark:text-violet-400',
}

const statusDot: Record<string, string> = {
  amber: 'bg-amber-500',
  green: 'bg-emerald-500',
  blue: 'bg-sky-500',
  violet: 'bg-violet-500',
}

function StatusPill({ idea }: { idea: WhiteboardIdeaMeta }) {
  return (
    <span
      className={`shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono font-medium ${statusBadge[idea.statusColor]}`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${idea.status !== 'Done' ? 'animate-pulse' : ''} ${statusDot[idea.statusColor]}`}
      />
      {idea.status}
    </span>
  )
}

function GlanceRow({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex justify-between gap-4 py-3 border-t border-slate-200 dark:border-slate-800 text-sm">
      <span className="text-slate-500 dark:text-slate-400">{label}</span>
      <span
        className={`text-right font-medium text-slate-900 dark:text-slate-100 ${mono ? 'font-mono' : ''}`}
      >
        {value}
      </span>
    </div>
  )
}

function startedLabel(date: string) {
  const d = new Date(date)
  return Number.isNaN(d.getTime())
    ? date
    : d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
}

interface Props {
  ideas: WhiteboardIdeaMeta[]
}

export default function ProjectsBoard({ ideas }: Props) {
  const featured = ideas.find((i) => i.featured) ?? ideas[0]
  const shelf = ideas.filter((i) => i !== featured)

  return (
    <section id="projects" className="py-24 px-6 bg-white dark:bg-[#0a0a0a]">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mb-10"
        >
          <span className="font-mono text-xs text-slate-500 dark:text-slate-400 uppercase tracking-widest">
            Builds &amp; Ideas
          </span>
          <h2 className="mt-2 text-3xl font-bold text-slate-900 dark:text-white">Projects</h2>
          <p className="mt-3 text-slate-500 dark:text-slate-400 text-sm max-w-2xl leading-relaxed">
            Each project has a written design doc: why I built it, how it is put together, and the
            trade-offs I made along the way.
          </p>
        </motion.div>

        {/* Featured project */}
        {featured && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45 }}
            className="grid lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden mb-12"
          >
            <div className="p-8 sm:p-10 flex flex-col gap-5">
              <div className="flex flex-wrap items-center gap-3">
                {featured.rfc && (
                  <span className="font-mono text-xs tracking-widest text-slate-500 dark:text-slate-400">
                    {featured.rfc}
                  </span>
                )}
                <StatusPill idea={featured} />
              </div>
              <h3 className="text-2xl sm:text-3xl font-bold leading-tight tracking-tight text-slate-900 dark:text-white">
                {featured.title}
              </h3>
              <p className="text-base sm:text-lg leading-relaxed text-slate-600 dark:text-slate-300 max-w-xl">
                {featured.brief}
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href={`/whiteboard/${featured.slug}`}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-sm font-semibold hover:bg-slate-700 dark:hover:bg-slate-200 transition-colors"
                >
                  Read the design doc
                  <ArrowRight size={15} />
                </Link>
                {featured.github && (
                  <a
                    href={featured.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-semibold text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors"
                  >
                    <Github size={15} />
                    GitHub
                  </a>
                )}
              </div>
            </div>

            <div className="p-8 sm:p-10 bg-slate-50 dark:bg-[#111111] border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-800 flex flex-col">
              <span className="font-mono text-[11px] uppercase tracking-widest text-slate-500 dark:text-slate-400 pb-3">
                At a glance
              </span>
              <GlanceRow label="Sector" value={featured.sector} />
              <GlanceRow label="Core stack" value={featured.stack.slice(0, 3).join(', ')} />
              {featured.cost && <GlanceRow label="Cost to run" value={featured.cost.total} mono />}
              {featured.cost?.perUnit && (
                <GlanceRow label="Per unit" value={featured.cost.perUnit} mono />
              )}
              <GlanceRow label="Started" value={startedLabel(featured.date)} />

              {featured.stages && featured.stages.length > 0 && (
                <div className="pt-5 mt-1 border-t border-slate-200 dark:border-slate-800">
                  <span className="font-mono text-[11px] uppercase tracking-widest text-slate-500 dark:text-slate-400">
                    Pipeline
                  </span>
                  <div className="mt-3 flex flex-wrap items-center gap-1.5 font-mono text-xs">
                    {featured.stages.map((s, i) => {
                      const last = i === featured.stages!.length - 1
                      return (
                        <span key={s.name} className="inline-flex items-center gap-1.5">
                          <span
                            className={`px-2.5 py-1.5 rounded-md border ${
                              last
                                ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-400'
                                : 'bg-white dark:bg-[#1a1a1a] border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                            }`}
                          >
                            {s.name.replace(/^\d+\s*/, '')}
                          </span>
                          {!last && <span className="text-slate-500">&rarr;</span>}
                        </span>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* Shelf */}
        {shelf.length > 0 && (
          <div>
            <span className="font-mono text-xs uppercase tracking-widest text-slate-500 dark:text-slate-400">
              More on the shelf
            </span>
            <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {shelf.map((idea, i) => (
                <motion.div
                  key={idea.slug}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.35, delay: i * 0.05 }}
                  whileHover={{ y: -4, transition: { duration: 0.18, ease: 'easeOut' } }}
                  className="h-full"
                >
                  <Link
                    href={`/whiteboard/${idea.slug}`}
                    className="group flex flex-col gap-3 h-full p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111111] hover:shadow-lg dark:hover:shadow-black/40 hover:border-slate-300 dark:hover:border-slate-700 transition-all"
                  >
                    <span className="font-mono text-[11px] tracking-widest text-slate-500 dark:text-slate-400">
                      {idea.rfc || 'Site'}
                    </span>
                    <h3 className="text-lg font-semibold leading-snug text-slate-900 dark:text-white">
                      {idea.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-slate-500 dark:text-slate-400 line-clamp-4">
                      {idea.brief}
                    </p>
                    <div className="mt-auto pt-4 flex items-center justify-between border-t border-slate-100 dark:border-slate-800">
                      <StatusPill idea={idea} />
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 dark:text-slate-400 group-hover:text-slate-800 dark:group-hover:text-slate-200 transition-colors">
                        Read
                        <ArrowRight
                          size={13}
                          className="group-hover:translate-x-0.5 transition-transform"
                        />
                      </span>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
