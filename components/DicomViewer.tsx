"use client"

import { useEffect, useRef, useState } from "react"
import type { Types } from "@cornerstonejs/core"

interface DicomViewerProps {
  imageId: string
  width?: number | string
  height?: number | string
  className?: string
}

export default function DicomViewer({
  imageId,
  width = "100%",
  height = "100%",
  className = "",
}: DicomViewerProps) {
  const elementRef = useRef<HTMLDivElement>(null)
  const renderingEngineRef = useRef<any>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let isMounted = true

    const setupViewer = async () => {
      if (!elementRef.current || !imageId) return

      setIsLoading(true)
      setError(null)

      try {
        const [
          cornerstone,
          cornerstoneTools,
          dicomImageLoader,
        ] = await Promise.all([
          import("@cornerstonejs/core"),
          import("@cornerstonejs/tools"),
          import("@cornerstonejs/dicom-image-loader"),
        ])

        const { RenderingEngine, Enums, init: csRenderInit } = cornerstone
        const { init: csToolsInit } = cornerstoneTools

        await csRenderInit()
        await csToolsInit()

        if (!dicomImageLoader.default.initialized) {
          dicomImageLoader.init({ maxWebWorkers: navigator.hardwareConcurrency || 4 })
        }

        if (!isMounted) return

        if (renderingEngineRef.current) {
          renderingEngineRef.current.destroy()
        }

        const renderingEngineId = `dicomRenderingEngine_${Date.now()}`
        const renderingEngine = new RenderingEngine(renderingEngineId)
        renderingEngineRef.current = renderingEngine

        const viewportId = `DICOM_VIEWPORT_${Date.now()}`

        const viewportInput = {
          viewportId,
          type: Enums.ViewportType.STACK,
          element: elementRef.current,
        }

        renderingEngine.enableElement(viewportInput)

        const viewport = renderingEngine.getViewport(viewportId) as Types.IStackViewport

        if (!viewport) {
          throw new Error("Failed to create viewport")
        }

        await viewport.setStack([imageId])
        renderingEngine.render()

        // Handle resize
        const resizeObserver = new ResizeObserver(() => {
          if (renderingEngine && !renderingEngine.hasBeenDestroyed) {
            renderingEngine.resize(true, false)
          }
        })
        resizeObserver.observe(elementRef.current)

        if (isMounted) {
          setIsLoading(false)
        }

        return () => {
          resizeObserver.disconnect()
        }

      } catch (err) {
        console.error("Error setting up DICOM viewer:", err)
        if (isMounted) {
          setError("Failed to load DICOM image")
          setIsLoading(false)
        }
      }
    }

    const cleanup = setupViewer()

    return () => {
      isMounted = false
      if (renderingEngineRef.current) {
        renderingEngineRef.current.destroy()
        renderingEngineRef.current = null
      }
    }
  }, [imageId])

  return (
    <div className={`relative ${className}`} style={{ width, height }}>
      {isLoading && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/50 z-10 backdrop-blur-sm">
          <div className="w-8 h-8 border-2 border-[var(--accent-primary)] border-t-transparent rounded-full animate-spin" />
          <p className="mt-3 text-xs text-[var(--text-secondary)]">Loading image...</p>
        </div>
      )}

      {error && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 z-10">
          <div className="text-red-400 mb-2">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <p className="text-sm text-[var(--text-secondary)]">{error}</p>
        </div>
      )}

      <div
        ref={elementRef}
        className="w-full h-full bg-black"
        onContextMenu={(e) => e.preventDefault()}
      />
    </div>
  )
}
