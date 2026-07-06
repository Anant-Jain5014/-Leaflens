import { useCallback, useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Satellite, Microscope, AlertTriangle, Leaf, Info } from 'lucide-react'
import ScanUploader from '../components/ScanUploader'
import SpecimenLabel from '../components/SpecimenLabel'
import Breadcrumbs from '../components/Breadcrumbs'
import { api, ApiError } from '../lib/api'
import { useAppData } from '../context/AppDataContext'

const MAX_SIZE_MB = 8

export default function Recognition() {
  const [previewUrl, setPreviewUrl] = useState(null)
  const [status, setStatus] = useState('idle') // idle | uploading | done | error
  const [error, setError] = useState(null)
  const [result, setResult] = useState(null) // { rawLabel, confidence, plant }
  const [alternatives, setAlternatives] = useState([])
  const [quality, setQuality] = useState(null)
  const [source, setSource] = useState(null)
  const { refreshHistory } = useAppData()

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    }
  }, [previewUrl])

  const handleImage = useCallback(
    async (file) => {
      setError(null)
      setResult(null)
      setAlternatives([])
      setQuality(null)

      if (!file.type.startsWith('image/')) {
        setError('Unsupported file format. Please upload a JPG, PNG, or WEBP image.')
        setStatus('error')
        return
      }
      if (file.size > MAX_SIZE_MB * 1024 * 1024) {
        setError(`Image is too large. Please use a file under ${MAX_SIZE_MB}MB.`)
        setStatus('error')
        return
      }

      setPreviewUrl(URL.createObjectURL(file))
      setStatus('uploading')

      const formData = new FormData()
      formData.append('image', file)

      try {
        const data = await api.postForm('/api/plants/predict', formData)
        setResult({
          rawLabel: data.topPrediction.label,
          confidence: data.topPrediction.confidence,
          plant: data.topPrediction.plant,
        })
        setAlternatives(data.alternatives || [])
        setQuality(data.imageQuality)
        setSource(data.source)
        setStatus('done')
        refreshHistory()
      } catch (err) {
        const message =
          err instanceof ApiError
            ? err.message
            : 'Could not reach the recognition server. Is the backend running?'
        setError(message)
        setStatus('error')
      }
    },
    [refreshHistory]
  )

  return (
    <div className="mx-auto max-w-5xl px-5 py-12 md:px-8">
      <Breadcrumbs items={[{ label: 'Recognize' }]} />
      <span className="font-mono text-xs uppercase tracking-[0.2em] text-spore">Core Module</span>
      <h1 className="mt-2 font-display text-3xl font-semibold text-moss dark:text-parchment">
        Plant Recognition
      </h1>
      <p className="mt-2 max-w-xl text-moss/70 dark:text-mist/65">
        Mount a specimen below. Recognition runs server-side on a pretrained MobileNetV2 model
        (Flask + TensorFlow) — the image is sent to the backend for inference.
      </p>

      <div className="mt-10 flex flex-col items-center gap-8 md:flex-row md:items-start md:justify-center">
        <ScanUploader onImage={handleImage} scanning={status === 'uploading'} previewUrl={previewUrl} />

        <div className="flex w-full max-w-md flex-col gap-4">
          {status === 'uploading' && (
            <StatusCard icon={<Satellite size={20} />} title="Analyzing specimen" body="Uploading image and running server-side inference…" pulse />
          )}
          {status === 'error' && (
            <StatusCard icon={<AlertTriangle size={20} />} title="Couldn't complete recognition" body={error} tone="error" />
          )}
          {status === 'done' && result && (
            <>
              <SpecimenLabel plant={result.plant} rawLabel={result.rawLabel} confidence={result.confidence} />
              {source && (
                <p className="text-center text-xs text-moss/40 dark:text-mist/35">
                  Identified via {source === 'plantnet' ? 'Pl@ntNet' : 'local demo model'}
                </p>
              )}
              {quality && quality.issues?.length > 0 && (
                <div className="glass flex gap-2 rounded-xl border border-spore/30 p-4 text-xs text-spore">
                  <Info size={14} className="mt-0.5 shrink-0" />
                  <ul className="space-y-1">
                    {quality.issues.map((issue) => <li key={issue}>{issue}</li>)}
                  </ul>
                </div>
              )}
              {alternatives.length > 0 && (
                <div className="glass rounded-xl border border-bark/15 p-4 dark:border-mist/10">
                  <p className="font-mono text-[10px] uppercase tracking-widest text-bark dark:text-mist/50">
                    Other possibilities
                  </p>
                  <ul className="mt-2 space-y-1">
                    {alternatives.map((a) => (
                      <li key={a.label} className="flex justify-between text-sm text-moss/70 dark:text-mist/60">
                        <span>{a.label}</span>
                        <span className="font-mono">{Math.round(a.confidence * 100)}%</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}
          {status === 'idle' && (
            <StatusCard
              icon={<Leaf size={20} />}
              title="Ready when you are"
              body="Supported: leaf, flower, fruit, bark, or whole-plant photos. Clear, well-lit shots work best."
            />
          )}
        </div>
      </div>
    </div>
  )
}

function StatusCard({ icon, title, body, tone = 'default', pulse = false }) {
  return (
    <div
      className={`glass rounded-xl border p-5 ${
        tone === 'error'
          ? 'border-spore/40 bg-spore/5 text-spore'
          : 'border-bark/15 text-moss dark:border-mist/10 dark:text-parchment'
      }`}
    >
      <motion.span
        animate={pulse ? { scale: [1, 1.15, 1] } : {}}
        transition={{ duration: 1.4, repeat: pulse ? Infinity : 0 }}
        className="inline-block"
      >
        {icon}
      </motion.span>
      <p className="mt-2 font-display font-semibold">{title}</p>
      <p className="mt-1 text-sm opacity-80">{body}</p>
    </div>
  )
}
