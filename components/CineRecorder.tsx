"use client"

import { useState, useRef, useCallback } from "react"

interface CineRecorderProps {
  onRecordingComplete: (imageIds: string[], metadata: { fps: number; frameCount: number }) => void
  className?: string
}

export default function CineRecorder({ onRecordingComplete, className = "" }: CineRecorderProps) {
  const [isProcessing, setIsProcessing] = useState(false)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [fileInfo, setFileInfo] = useState<{ name: string; frames: number } | null>(null)

  const fileInputRef = useRef<HTMLInputElement>(null)

  const processMultiframeDicom = useCallback(async (file: File) => {
    setIsProcessing(true)
    setError(null)
    setProgress(0)

    try {
      // Dynamically import cornerstone modules
      const [
        cornerstone,
        cornerstoneTools,
        dicomImageLoader,
      ] = await Promise.all([
        import("@cornerstonejs/core"),
        import("@cornerstonejs/tools"),
        import("@cornerstonejs/dicom-image-loader"),
      ])

      const { init: csRenderInit } = cornerstone
      const { init: csToolsInit } = cornerstoneTools

      await csRenderInit()
      await csToolsInit()

      // Initialize dicom image loader (only once)
      const dicomImageLoaderModule = dicomImageLoader.default || dicomImageLoader
      if (typeof dicomImageLoaderModule.init === 'function') {
        try {
          dicomImageLoaderModule.init({ maxWebWorkers: navigator.hardwareConcurrency || 4 })
        } catch {
          // Already initialized
        }
      }

      setProgress(10)

      // Add file to the file manager
      const baseImageId = dicomImageLoader.wadouri.fileManager.add(file)
      
      setProgress(20)

      // Load the image to get metadata
      const image = await cornerstone.imageLoader.loadAndCacheImage(baseImageId)
      
      setProgress(40)

      // Check for number of frames using the raw image data
      const imageData = (image as unknown as Record<string, unknown>).data as { string?: (tag: string) => string | undefined }
      let numberOfFrames = 1
      if (imageData?.string) {
        const framesStr = imageData.string('x00280008')
        if (framesStr) {
          numberOfFrames = parseInt(framesStr, 10)
        }
      }

      const imageIds: string[] = []

      if (numberOfFrames > 1) {
        // Multi-frame DICOM - create imageId for each frame
        for (let i = 0; i < numberOfFrames; i++) {
          const frameImageId = `${baseImageId}?frame=${i}`
          imageIds.push(frameImageId)
          setProgress(40 + (i / numberOfFrames) * 50)
        }
      } else {
        // Single frame
        imageIds.push(baseImageId)
      }

      setProgress(95)

      setFileInfo({ name: file.name, frames: numberOfFrames })

      // Estimate FPS - common DICOM cine rates
      const fps = numberOfFrames > 1 ? 30 : 1

      onRecordingComplete(imageIds, { fps, frameCount: numberOfFrames })
      
      setProgress(100)
      setIsProcessing(false)

    } catch (err) {
      console.error("Error processing DICOM:", err)
      setError("Failed to process DICOM file. Ensure it's a valid DICOM file.")
      setIsProcessing(false)
    }
  }, [onRecordingComplete])

  const handleFileChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      setFileInfo(null)
      processMultiframeDicom(file)
    }
  }, [processMultiframeDicom])

  return (
    <div className={className}>
      <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg overflow-hidden">
        {/* Status Display */}
        <div className="relative bg-black aspect-video flex items-center justify-center min-h-[200px]">
          {isProcessing ? (
            <div className="flex flex-col items-center gap-4 p-6">
              <div className="w-12 h-12 border-3 border-[var(--accent-primary)] border-t-transparent rounded-full animate-spin" />
              <div className="text-center">
                <p className="text-white text-sm font-medium">Processing DICOM</p>
                <p className="text-gray-400 text-xs mt-1">{Math.round(progress)}% complete</p>
              </div>
              <div className="w-48 h-1.5 bg-gray-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[var(--accent-primary)] transition-all duration-200"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          ) : fileInfo ? (
            <div className="flex flex-col items-center gap-3 p-6">
              <div className="w-14 h-14 rounded-full bg-green-500/20 flex items-center justify-center">
                <svg className="w-7 h-7 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <div className="text-center">
                <p className="text-white text-sm font-medium">{fileInfo.name}</p>
                <p className="text-gray-400 text-xs mt-1">{fileInfo.frames} frames loaded</p>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3 p-6">
              <div className="w-14 h-14 rounded-full bg-gray-800 flex items-center justify-center">
                <svg className="w-7 h-7 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
              </div>
              <p className="text-gray-400 text-sm">No DICOM file selected</p>
            </div>
          )}
        </div>

        {/* Controls */}
        <div className="p-4 space-y-3 border-t border-[var(--border-subtle)]">
          {error && (
            <div className="px-3 py-2 bg-red-500/10 border border-red-500/20 rounded text-xs text-red-400 flex items-center gap-2">
              <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              {error}
            </div>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept=".dcm,.dicom,application/dicom"
            onChange={handleFileChange}
            className="hidden"
          />

          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={isProcessing}
            className="w-full px-4 py-2.5 bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
            </svg>
            {fileInfo ? 'Upload Another DICOM' : 'Upload Multi-frame DICOM'}
          </button>

          <p className="text-xs text-[var(--text-tertiary)] text-center">
            Supports single and multi-frame DICOM files (cine, ultrasound, etc.)
          </p>
        </div>
      </div>
    </div>
  )
}
