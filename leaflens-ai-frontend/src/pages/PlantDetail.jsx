import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { jsPDF } from 'jspdf'
import { Heart, Download, Bug, ShieldAlert } from 'lucide-react'
import { api } from '../lib/api'
import { useAppData } from '../context/AppDataContext'
import { useAuth } from '../context/AuthContext'
import Breadcrumbs from '../components/Breadcrumbs'
import ScrollReveal from '../components/ScrollReveal'
import { SkeletonLine } from '../components/Skeleton'

export default function PlantDetail() {
  const { id } = useParams()
  const { isFavorite, toggleFavorite } = useAppData()
  const { user } = useAuth()
  const [plant, setPlant] = useState(null)
  const [diseases, setDiseases] = useState([])
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    setLoading(true)
    setNotFound(false)
    api
      .get(`/api/plants/${id}`)
      .then((data) => {
        setPlant(data.plant)
        return api.get(`/api/plants/${id}/disease-detection`)
      })
      .then((data) => setDiseases(data.diseases))
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-5 py-12 md:px-8">
        <SkeletonLine className="h-64 w-full rounded-2xl" />
        <SkeletonLine className="mt-6 h-8 w-1/2" />
        <SkeletonLine className="mt-3 h-4 w-1/3" />
      </div>
    )
  }

  if (notFound || !plant) {
    return (
      <div className="mx-auto max-w-xl px-5 py-24 text-center">
        <p className="font-display text-2xl font-semibold text-moss dark:text-parchment">
          Specimen not found
        </p>
        <Link to="/search" className="mt-4 inline-block text-fern-700 underline dark:text-chlorophyll">
          Back to search
        </Link>
      </div>
    )
  }

  const isFav = isFavorite(plant.id)

  function downloadReport() {
    const doc = new jsPDF()
    doc.setFontSize(18)
    doc.text(plant.commonName, 14, 20)
    doc.setFontSize(11)
    doc.setTextColor(90)
    doc.text(plant.scientificName, 14, 28)
    doc.setTextColor(20)
    doc.setFontSize(13)
    doc.text('Description', 14, 42)
    doc.setFontSize(10)
    const desc = doc.splitTextToSize(plant.description || '', 180)
    doc.text(desc, 14, 49)

    let y = 49 + desc.length * 5 + 8
    doc.setFontSize(13)
    doc.text('Care Guide', 14, y)
    doc.setFontSize(10)
    y += 7
    Object.entries(plant.care).forEach(([k, v]) => {
      doc.text(`${k}: ${v}`, 14, y)
      y += 6
    })

    y += 4
    doc.setFontSize(13)
    doc.text('Traditional Medicinal Use (Educational Only)', 14, y)
    doc.setFontSize(10)
    y += 7
    ;(plant.medicine?.traditionalUses || []).forEach((u) => {
      const lines = doc.splitTextToSize(`• ${u}`, 180)
      doc.text(lines, 14, y)
      y += lines.length * 5 + 2
    })

    doc.save(`${plant.id}-leaflens-report.pdf`)
  }

  return (
    <div className="mx-auto max-w-5xl px-5 py-12 md:px-8">
      <Breadcrumbs items={[{ label: 'Search', to: '/search' }, { label: plant.commonName }]} />

      <div className="grid gap-8 md:grid-cols-2">
        <div className="relative overflow-hidden rounded-2xl border border-bark/20 dark:border-mist/15">
          <img src={plant.image} alt={plant.commonName} className="h-full w-full object-cover" />
          <span className="absolute left-3 top-3 rounded-full bg-moss/80 px-2 py-0.5 font-mono text-[10px] tracking-widest text-parchment">
            No. {plant.specimenNo}
          </span>
        </div>

        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-spore">{plant.family}</p>
          <h1 className="mt-1 font-display text-3xl font-semibold text-moss dark:text-parchment">
            {plant.commonName}
          </h1>
          <p className="font-mono italic text-fern-700 dark:text-chlorophyll">{plant.scientificName}</p>
          <p className="mt-4 text-sm leading-relaxed text-moss/75 dark:text-mist/65">{plant.description}</p>
          <p className="mt-2 text-xs text-moss/50 dark:text-mist/45">Distribution: {plant.distribution}</p>

          <div className="mt-6 flex gap-3">
            {user && (
              <button
                onClick={() => toggleFavorite(plant.id)}
                className="focus-ring flex items-center gap-1.5 rounded-full border border-fern-600/40 px-4 py-2 text-sm font-medium text-fern-700 hover:bg-fern-50 dark:text-chlorophyll dark:hover:bg-moss-soft"
              >
                <Heart size={14} fill={isFav ? '#4C7A46' : 'none'} />
                {isFav ? 'Saved' : 'Save to favorites'}
              </button>
            )}
            <button
              onClick={downloadReport}
              className="focus-ring flex items-center gap-1.5 rounded-full bg-fern-600 px-4 py-2 text-sm font-medium text-parchment hover:bg-fern-700"
            >
              <Download size={14} /> Download PDF report
            </button>
          </div>
        </div>
      </div>

      {/* Care guide */}
      <ScrollReveal className="mt-12">
        <h2 className="font-display text-xl font-semibold text-moss dark:text-parchment">Care Guide</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-4">
          {Object.entries(plant.care).map(([k, v]) => (
            <div key={k} className="glass rounded-xl border border-bark/15 p-4 dark:border-mist/10">
              <p className="font-mono text-[10px] uppercase tracking-widest text-bark dark:text-mist/50">{k}</p>
              <p className="mt-1 text-sm font-medium text-moss dark:text-parchment">{v || '—'}</p>
            </div>
          ))}
        </div>
      </ScrollReveal>

      {/* Medicinal info */}
      <ScrollReveal className="mt-12 rounded-2xl border border-spore/30 bg-spore/5 p-6">
        <div className="flex items-center gap-2">
          <ShieldAlert size={18} className="text-spore" />
          <h2 className="font-display text-xl font-semibold text-moss dark:text-parchment">
            Traditional Medicinal Use
          </h2>
        </div>
        <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-spore">
          Educational only — not medical advice
        </p>

        {plant.medicine?.partsUsed?.length > 0 && (
          <p className="mt-3 text-sm text-moss/75 dark:text-mist/65">
            <span className="font-medium">Parts used: </span>
            {plant.medicine.partsUsed.join(', ')}
          </p>
        )}
        <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-moss/75 dark:text-mist/65">
          {plant.medicine?.traditionalUses?.map((u) => <li key={u}>{u}</li>)}
        </ul>
        <p className="mt-3 text-sm text-moss/75 dark:text-mist/65">
          <span className="font-medium">Preparation: </span>{plant.medicine?.preparation}
        </p>

        <p className="mt-3 text-sm font-medium text-spore">Safety precautions</p>
        <ul className="mt-1 list-inside list-disc space-y-1 text-sm text-moss/75 dark:text-mist/65">
          {plant.medicine?.precautions?.map((p) => <li key={p}>{p}</li>)}
        </ul>

        <p className="mt-3 text-xs text-moss/50 dark:text-mist/45">
          References: {plant.medicine?.references?.join('; ')}
        </p>
      </ScrollReveal>

      {/* Disease detection */}
      {diseases.length > 0 && (
        <ScrollReveal className="mt-12">
          <div className="flex items-center gap-2">
            <Bug size={18} className="text-fern-600 dark:text-chlorophyll" />
            <h2 className="font-display text-xl font-semibold text-moss dark:text-parchment">
              Common Diseases
            </h2>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {diseases.map((d) => (
              <div key={d.slug} className="glass rounded-xl border border-bark/15 p-4 dark:border-mist/10">
                <p className="font-display font-semibold text-moss dark:text-parchment">{d.name}</p>
                <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-bark dark:text-mist/50">Symptoms</p>
                <ul className="mt-1 list-inside list-disc text-sm text-moss/70 dark:text-mist/60">
                  {d.symptoms.map((s) => <li key={s}>{s}</li>)}
                </ul>
                <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-bark dark:text-mist/50">Prevention</p>
                <ul className="mt-1 list-inside list-disc text-sm text-moss/70 dark:text-mist/60">
                  {d.prevention.map((s) => <li key={s}>{s}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </ScrollReveal>
      )}
    </div>
  )
}
