import { useCallback, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Leaf, Upload, Camera } from 'lucide-react'

const CORNERS = ['top-0 left-0 border-t-2 border-l-2', 'top-0 right-0 border-t-2 border-r-2',
  'bottom-0 left-0 border-b-2 border-l-2', 'bottom-0 right-0 border-b-2 border-r-2']

export default function ScanUploader({ onImage, scanning, previewUrl }) {
  const [dragOver, setDragOver] = useState(false)
  const fileInputRef = useRef(null)
  const cameraInputRef = useRef(null)

  const handleFiles = useCallback(
    (files) => {
      const file = files?.[0]
      if (!file) return
      if (!file.type.startsWith('image/')) return
      onImage(file)
    },
    [onImage]
  )

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault()
        setDragOver(true)
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        e.preventDefault()
        setDragOver(false)
        handleFiles(e.dataTransfer.files)
      }}
      className={`bg-specimen-grid relative aspect-square w-full max-w-md overflow-hidden rounded-2xl border-2 border-dashed transition-colors ${
        dragOver ? 'border-chlorophyll bg-fern-50/60' : 'border-bark/30 dark:border-mist/20'
      } bg-parchment dark:bg-moss-soft`}
    >
      {/* corner brackets — specimen mounting board */}
      {CORNERS.map((pos, i) => (
        <span key={i} className={`pointer-events-none absolute h-6 w-6 border-fern-600/60 ${pos}`} />
      ))}

      {previewUrl ? (
        <img src={previewUrl} alt="Uploaded specimen" className="h-full w-full object-cover" />
      ) : (
        <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
          <motion.span
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            className="text-fern-600 dark:text-chlorophyll"
          >
            <Leaf size={40} strokeWidth={1.5} />
          </motion.span>
          <p className="font-display text-lg font-medium text-moss dark:text-parchment">
            Mount a specimen
          </p>
          <p className="max-w-[220px] text-sm text-moss/60 dark:text-mist/60">
            Drag &amp; drop a leaf, flower, fruit, or bark photo — or choose a method below.
          </p>
        </div>
      )}

      {scanning && (
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute inset-x-0 h-1 bg-chlorophyll/80 shadow-[0_0_16px_4px_rgba(143,191,111,0.7)] animate-scanline" />
          <div className="absolute inset-0 bg-fern-900/10" />
        </div>
      )}

      <div className="absolute inset-x-0 bottom-0 flex justify-center gap-2 bg-gradient-to-t from-moss/70 to-transparent p-4">
        <button
          onClick={() => fileInputRef.current?.click()}
          className="focus-ring flex items-center gap-1.5 rounded-full bg-parchment/95 px-3 py-1.5 text-xs font-medium text-moss shadow hover:bg-white"
        >
          <Upload size={13} /> Upload
        </button>
        <button
          onClick={() => cameraInputRef.current?.click()}
          className="focus-ring flex items-center gap-1.5 rounded-full bg-parchment/95 px-3 py-1.5 text-xs font-medium text-moss shadow hover:bg-white"
        >
          <Camera size={13} /> Camera
        </button>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />
    </div>
  )
}
