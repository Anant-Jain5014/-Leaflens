import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Search as SearchIcon, ScanSearch, Stethoscope, Sprout, ScrollText, Plus, Minus } from 'lucide-react'
import { api } from '../lib/api'
import PlantCard from '../components/PlantCard'
import ScrollReveal from '../components/ScrollReveal'
import { SkeletonGrid, SkeletonLine } from '../components/Skeleton'

const FAQS = [
  {
    q: 'How accurate is the plant identification?',
    a: 'LeafLens AI shows a confidence score with every result so you can judge reliability. Clear, well-lit photos of a single leaf or flower give the best results.',
  },
  {
    q: 'Is the medicinal information medical advice?',
    a: 'No. All traditional-use content is educational only. Always consult a qualified professional before using any plant medicinally.',
  },
  {
    q: 'Do I need an account to identify a plant?',
    a: 'No — recognition works as a guest. Signing in lets you save favorites and keep a history of past identifications.',
  },
]

const FEATURES = [
  { icon: ScanSearch, title: 'Instant recognition', body: 'Identify species from leaf, flower, fruit, or bark photos in seconds.' },
  { icon: Stethoscope, title: 'Disease detection', body: 'Spot visible symptoms and get prevention guidance for common plant diseases.' },
  { icon: Sprout, title: 'Care guidance', body: 'Light, water, and soil recommendations tailored to each species.' },
  { icon: ScrollText, title: 'Traditional medicine', body: 'Educational context on traditional uses — always with safety notes.' },
]

const FLOATERS = [
  { top: '4%', left: '6%', delay: 0, size: 26 },
  { top: '58%', left: '2%', delay: 1.4, size: 20 },
  { top: '10%', left: '92%', delay: 0.8, size: 22 },
  { top: '64%', left: '90%', delay: 2.1, size: 18 },
]

export default function Home() {
  const navigate = useNavigate()
  const [openFaq, setOpenFaq] = useState(null)
  const [plants, setPlants] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api
      .get('/api/plants/search')
      .then((data) => setPlants(data.results))
      .catch(() => setPlants([]))
      .finally(() => setLoading(false))
  }, [])

  const plantOfDay = useMemo(
    () => (plants.length ? plants[new Date().getDate() % plants.length] : null),
    [plants]
  )
  const popular = plants.slice(0, 4)

  return (
    <div>
      {/* Hero */}
      <section className="bg-specimen-grid relative overflow-hidden border-b border-bark/10 dark:border-mist/10">
        {FLOATERS.map((f, i) => (
          <motion.span
            key={i}
            className="pointer-events-none absolute text-fern-600/40 dark:text-chlorophyll/30"
            style={{ top: f.top, left: f.left }}
            animate={{ y: [0, -16, 0], rotate: [0, 8, 0] }}
            transition={{ duration: 6, delay: f.delay, repeat: Infinity, ease: 'easeInOut' }}
          >
            <Sprout size={f.size} />
          </motion.span>
        ))}

        <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-16 md:grid-cols-2 md:px-8 md:py-24">
          <div>
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-spore">
              Field Catalogue — Est. Digital Herbarium
            </span>
            <h1 className="mt-4 font-display text-4xl font-semibold leading-tight text-moss dark:text-parchment md:text-5xl">
              Every leaf tells a story.
              <br />
              <span className="text-fern-600 dark:text-chlorophyll">LeafLens reads it.</span>
            </h1>
            <p className="mt-5 max-w-md text-moss/70 dark:text-mist/70">
              Upload a photo of a leaf, flower, fruit, or bark and get an instant AI identification —
              complete with confidence scores, care guidance, and traditional medicinal context.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => navigate('/recognize')}
                className="focus-ring rounded-full bg-fern-600 px-6 py-3 text-sm font-semibold text-parchment shadow-md hover:bg-fern-700"
              >
                Identify a plant →
              </motion.button>
              <Link
                to="/search"
                className="focus-ring rounded-full border border-fern-600/40 px-6 py-3 text-sm font-semibold text-fern-700 hover:bg-fern-50 dark:text-chlorophyll dark:hover:bg-moss-soft"
              >
                Browse the catalogue
              </Link>
            </div>

            <dl className="mt-10 grid max-w-md grid-cols-3 gap-4 border-t border-bark/15 pt-6 dark:border-mist/15">
              <div>
                <dt className="font-mono text-[10px] uppercase tracking-widest text-bark dark:text-mist/50">Species</dt>
                <dd className="font-display text-2xl font-semibold text-moss dark:text-parchment">{plants.length || '—'}+</dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] uppercase tracking-widest text-bark dark:text-mist/50">Identifications</dt>
                <dd className="font-display text-2xl font-semibold text-moss dark:text-parchment">12.4k</dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] uppercase tracking-widest text-bark dark:text-mist/50">Avg. speed</dt>
                <dd className="font-display text-2xl font-semibold text-moss dark:text-parchment">1.8s</dd>
              </div>
            </dl>
          </div>

          <div className="relative flex justify-center">
            {plantOfDay ? (
              <div className="glass relative aspect-square w-full max-w-sm overflow-hidden rounded-2xl border-2 border-dashed border-bark/30 shadow-xl dark:border-mist/20">
                <img
                  src={plantOfDay.image}
                  alt={plantOfDay.commonName}
                  className="h-full w-full object-cover"
                />
                <span className="absolute left-3 top-3 rounded-full bg-moss/80 px-2 py-0.5 font-mono text-[10px] tracking-widest text-parchment">
                  Plant of the Day
                </span>
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-moss/85 to-transparent p-4">
                  <p className="font-display text-lg font-semibold text-parchment">{plantOfDay.commonName}</p>
                  <p className="font-mono text-xs italic text-mist">{plantOfDay.scientificName}</p>
                </div>
              </div>
            ) : (
              <SkeletonLine className="aspect-square w-full max-w-sm rounded-2xl" />
            )}
          </div>
        </div>
      </section>

      {/* Feature cards */}
      <section className="mx-auto max-w-7xl px-5 py-16 md:px-8">
        <ScrollReveal>
          <h2 className="font-display text-2xl font-semibold text-moss dark:text-parchment">What LeafLens does</h2>
        </ScrollReveal>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f, i) => (
            <ScrollReveal key={f.title} delay={i * 0.08}>
              <div className="glass h-full rounded-xl border border-bark/15 p-5 dark:border-mist/10">
                <f.icon size={22} className="text-fern-600 dark:text-chlorophyll" />
                <p className="mt-3 font-display font-semibold text-moss dark:text-parchment">{f.title}</p>
                <p className="mt-1 text-sm text-moss/65 dark:text-mist/60">{f.body}</p>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* Popular plants */}
      <section className="mx-auto max-w-7xl px-5 pb-16 md:px-8">
        <ScrollReveal>
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-semibold text-moss dark:text-parchment">Popular specimens</h2>
            <Link to="/search" className="focus-ring flex items-center gap-1 text-sm font-medium text-fern-700 hover:underline dark:text-chlorophyll">
              <SearchIcon size={13} /> View all
            </Link>
          </div>
        </ScrollReveal>
        {loading ? (
          <div className="mt-8"><SkeletonGrid count={4} /></div>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {popular.map((p, i) => (
              <ScrollReveal key={p.id} delay={i * 0.06}>
                <PlantCard plant={p} />
              </ScrollReveal>
            ))}
          </div>
        )}
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-3xl px-5 pb-20 md:px-8">
        <ScrollReveal>
          <h2 className="font-display text-2xl font-semibold text-moss dark:text-parchment">Frequently asked</h2>
        </ScrollReveal>
        <div className="mt-6 divide-y divide-bark/15 dark:divide-mist/10">
          {FAQS.map((f, i) => (
            <div key={f.q} className="py-4">
              <button
                onClick={() => setOpenFaq(openFaq === i ? null : i)}
                className="focus-ring flex w-full items-center justify-between text-left"
              >
                <span className="font-medium text-moss dark:text-parchment">{f.q}</span>
                <span className="text-fern-600 dark:text-chlorophyll">
                  {openFaq === i ? <Minus size={16} /> : <Plus size={16} />}
                </span>
              </button>
              {openFaq === i && <p className="mt-2 text-sm text-moss/70 dark:text-mist/65">{f.a}</p>}
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
