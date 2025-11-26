"use client"

import { useState, useRef, useCallback, useEffect } from "react"

interface StreamViewerProps {
  imageIds: string[]
  fps?: number
  className?: string
}

export default function StreamViewer({ 
  imageIds, 
  fps = 30, 
  className = "" 
}: StreamViewerProps) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentFrame, setCurrentFrame] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const elementRef = useRef<HTMLDivElement>(null)
  const renderingEngineRef = useRef<any>(null)
  const viewportRef = useRef<any>(null)
  const animationRef = useRef<number | null>(null)
  const lastFrameTimeRef = useRef<number>(0)

  // Initialize the viewer
  useEffect(() => {
    let isMounted = true

    const setupViewer = async () => {
      if (!elementRef.current || imageIds.length === 0) return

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

        // Initialize dicom image loader (only once)
        const dicomImageLoaderModule = dicomImageLoader.default || dicomImageLoader
        if (typeof dicomImageLoaderModule.init === 'function') {
          try {
            dicomImageLoaderModule.init({ maxWebWorkers: navigator.hardwareConcurrency || 4 })
          } catch {
            // Already initialized
          }
        }

        if (!isMounted) return

        if (renderingEngineRef.current) {
          renderingEngineRef.current.destroy()
        }

        const renderingEngineId = `cineEngine_${Date.now()}`
        const renderingEngine = new RenderingEngine(renderingEngineId)
        renderingEngineRef.current = renderingEngine

        const viewportId = `cineViewport_${Date.now()}`

        renderingEngine.enableElement({
          viewportId,
          type: Enums.ViewportType.STACK,
          element: elementRef.current,
        })

        const viewport = renderingEngine.getViewport(viewportId)
        viewportRef.current = viewport

        if (!viewport) throw new Error("Failed to create viewport")

        // Set all image IDs as a stack (cast to any to avoid type issues with dynamic import)
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        await (viewport as any).setStack(imageIds, 0)
        renderingEngine.render()

        if (isMounted) {
          setIsLoading(false)
          setCurrentFrame(0)
        }

      } catch (err) {
        console.error("Error setting up cine viewer:", err)
        if (isMounted) {
          setError("Failed to load DICOM images")
          setIsLoading(false)
        }
      }
    }

    setupViewer()

    return () => {
      isMounted = false
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
      if (renderingEngineRef.current) {
        renderingEngineRef.current.destroy()
        renderingEngineRef.current = null
      }
    }
  }, [imageIds])

  // Animation loop for playback
  const animate = useCallback((timestamp: number) => {
    if (!viewportRef.current || !isPlaying) return

    const frameInterval = 1000 / fps
    const elapsed = timestamp - lastFrameTimeRef.current

    if (elapsed >= frameInterval) {
      lastFrameTimeRef.current = timestamp - (elapsed % frameInterval)
      
      setCurrentFrame(prev => {
        const nextFrame = (prev + 1) % imageIds.length
        viewportRef.current.setImageIdIndex(nextFrame)
        return nextFrame
      })
    }

    animationRef.current = requestAnimationFrame(animate)
  }, [isPlaying, fps, imageIds.length])

  // Start/stop animation based on isPlaying
  useEffect(() => {
    if (isPlaying && !isLoading && imageIds.length > 1) {
      lastFrameTimeRef.current = performance.now()
      animationRef.current = requestAnimationFrame(animate)
    } else if (animationRef.current) {
      cancelAnimationFrame(animationRef.current)
      animationRef.current = null
    }

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [isPlaying, isLoading, animate, imageIds.length])

  const handlePlayPause = useCallback(() => {
    setIsPlaying(prev => !prev)
  }, [])

  const handleFrameChange = useCallback((frameIndex: number) => {
    if (!viewportRef.current) return
    setCurrentFrame(frameIndex)
    viewportRef.current.setImageIdIndex(frameIndex)
  }, [])

  const handlePrevFrame = useCallback(() => {
    const prev = currentFrame > 0 ? currentFrame - 1 : imageIds.length - 1
    handleFrameChange(prev)
  }, [currentFrame, imageIds.length, handleFrameChange])

  const handleNextFrame = useCallback(() => {
    const next = (currentFrame + 1) % imageIds.length
    handleFrameChange(next)
  }, [currentFrame, imageIds.length, handleFrameChange])

  if (imageIds.length === 0) {
    return (
      <div className={`${className} flex items-center justify-center bg-black rounded-lg min-h-[300px]`}>
        <p className="text-gray-500 text-sm">No frames to display</p>
      </div>
    )
  }

  return (
    <div className={className}>
      <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg overflow-hidden">
        {/* Viewport */}
        <div className="relative aspect-square bg-black">
          {isLoading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 z-10">
              <div className="w-10 h-10 border-3 border-[var(--accent-primary)] border-t-transparent rounded-full animate-spin" />
              <p className="mt-3 text-sm text-gray-400">Loading frames...</p>
            </div>
          )}

          {error && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 z-10">
              <svg className="w-10 h-10 text-red-400 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <p className="text-sm text-red-400">{error}</p>
            </div>
          )}

          {/* Frame indicator */}
          {!isLoading && !error && (
            <div className="absolute top-3 right-3 z-10 flex items-center gap-2">
              {isPlaying && (
                <span className="flex items-center gap-1.5 px-2 py-1 bg-red-500 rounded text-xs text-white font-medium">
                  <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                  PLAYING
                </span>
              )}
              <span className="px-2 py-1 bg-black/70 backdrop-blur rounded text-xs text-white font-mono">
                {currentFrame + 1} / {imageIds.length}
              </span>
            </div>
          )}

          <div
            ref={elementRef}
            className="w-full h-full"
            onContextMenu={(e) => e.preventDefault()}
          />
        </div>

        {/* Controls */}
        <div className="p-4 space-y-4 border-t border-[var(--border-subtle)]">
          {/* Timeline */}
          <div className="space-y-2">
            <input
              type="range"
              min={0}
              max={imageIds.length - 1}
              value={currentFrame}
              onChange={(e) => handleFrameChange(Number(e.target.value))}
              disabled={isLoading}
              className="w-full h-1.5 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-[var(--accent-primary)] disabled:opacity-50"
            />
          </div>

          {/* Playback controls */}
          <div className="flex items-center justify-center gap-2">
            <button
              onClick={handlePrevFrame}
              disabled={isLoading}
              className="p-2 rounded-lg bg-[var(--bg-app)] hover:bg-[var(--border-subtle)] disabled:opacity-50 transition-colors"
            >
              <svg className="w-5 h-5 text-[var(--text-secondary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>

            <button
              onClick={handlePlayPause}
              disabled={isLoading || imageIds.length <= 1}
              className="p-3 rounded-full bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] disabled:opacity-50 transition-colors"
            >
              {isPlaying ? (
                <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
                </svg>
              ) : (
                <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M8 5v14l11-7z" />
                </svg>
              )}
            </button>

            <button
              onClick={handleNextFrame}
              disabled={isLoading}
              className="p-2 rounded-lg bg-[var(--bg-app)] hover:bg-[var(--border-subtle)] disabled:opacity-50 transition-colors"
            >
              <svg className="w-5 h-5 text-[var(--text-secondary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>

          <p className="text-xs text-[var(--text-tertiary)] text-center">
            {imageIds.length} frames • {fps} fps
          </p>
        </div>
      </div>
    </div>
  )
}
