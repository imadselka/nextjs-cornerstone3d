"use client"

import { useCallback, useState, useRef } from "react"

interface DicomUploaderProps {
  onFileLoaded: (imageId: string, file: File) => void
  accept?: string
  className?: string
}

export default function DicomUploader({
  onFileLoaded,
  accept = ".dcm,.dicom,application/dicom",
  className = "",
}: DicomUploaderProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const processFile = useCallback(
    async (file: File) => {
      setIsLoading(true)
      setError(null)

      try {
        const dicomImageLoader = await import("@cornerstonejs/dicom-image-loader")
        const imageId = dicomImageLoader.wadouri.fileManager.add(file)
        onFileLoaded(imageId, file)
      } catch (err) {
        console.error("Error loading DICOM file:", err)
        setError("Invalid DICOM file. Please check the file and try again.")
      } finally {
        setIsLoading(false)
      }
    },
    [onFileLoaded]
  )

  const handleFileChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0]
      if (file) processFile(file)
    },
    [processFile]
  )

  const handleDrop = useCallback(
    (event: React.DragEvent<HTMLDivElement>) => {
      event.preventDefault()
      setIsDragging(false)
      const file = event.dataTransfer.files?.[0]
      if (file) processFile(file)
    },
    [processFile]
  )

  const handleDragOver = useCallback((event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setIsDragging(false)
  }, [])

  return (
    <div className={className}>
      <div
        onClick={() => fileInputRef.current?.click()}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        className={`
          relative group flex flex-col items-center justify-center
          w-full h-64 border border-dashed rounded-lg
          cursor-pointer transition-all duration-200
          ${isDragging
            ? "border-[var(--accent-primary)] bg-[var(--accent-subtle)]"
            : "border-[var(--border-strong)] bg-[var(--bg-surface)] hover:border-[var(--text-tertiary)] hover:bg-[var(--bg-panel)]"
          }
          ${isLoading ? "pointer-events-none opacity-50" : ""}
        `}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept={accept}
          onChange={handleFileChange}
          className="hidden"
        />

        {isLoading ? (
          <div className="flex flex-col items-center gap-3">
            <div className="w-6 h-6 border-2 border-[var(--accent-primary)] border-t-transparent rounded-full animate-spin" />
            <p className="text-sm font-medium text-[var(--text-secondary)]">Processing...</p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4 text-center p-6">
            <div className={`
              w-12 h-12 rounded-full flex items-center justify-center transition-colors
              ${isDragging ? "bg-[var(--accent-primary)] text-white" : "bg-[var(--bg-app)] text-[var(--text-tertiary)] group-hover:text-[var(--text-primary)]"}
            `}>
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
            </div>
            <div>
              <p className="text-sm font-medium text-[var(--text-primary)]">
                Click to upload or drag and drop
              </p>
              <p className="text-xs text-[var(--text-tertiary)] mt-1">
                Supports .dcm, .dicom files
              </p>
            </div>
          </div>
        )}
      </div>

      {error && (
        <div className="mt-3 px-3 py-2 bg-red-500/10 border border-red-500/20 rounded text-xs text-red-400 flex items-center gap-2">
          <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          {error}
        </div>
      )}
    </div>
  )
}
