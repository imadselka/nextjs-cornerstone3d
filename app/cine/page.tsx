"use client"

import { useState, useCallback } from "react"
import Link from "next/link"
import CineRecorder from "../../components/CineRecorder"
import StreamViewer from "../../components/StreamViewer"

interface LoadedDicom {
  imageIds: string[]
  fps: number
  frameCount: number
}

export default function CinePage() {
  const [loadedDicom, setLoadedDicom] = useState<LoadedDicom | null>(null)

  const handleRecordingComplete = useCallback((
    imageIds: string[], 
    metadata: { fps: number; frameCount: number }
  ) => {
    setLoadedDicom({
      imageIds,
      fps: metadata.fps,
      frameCount: metadata.frameCount,
    })
  }, [])

  const handleReset = useCallback(() => {
    setLoadedDicom(null)
  }, [])

  return (
    <main className="min-h-screen bg-[var(--bg-app)] text-[var(--text-primary)]">
      {/* Header */}
      <header className="border-b border-[var(--border-subtle)] bg-[var(--bg-panel)]">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
            </div>
            <div>
              <h1 className="font-bold text-lg">Cine DICOM Viewer</h1>
              <p className="text-xs text-[var(--text-tertiary)]">Multi-frame DICOM Playback</p>
            </div>
          </div>
          <Link 
            href="/"
            className="text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to Home
          </Link>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-6 py-10">
        {!loadedDicom ? (
          <div className="max-w-xl mx-auto space-y-8">
            {/* Title */}
            <div className="text-center">
              <h2 className="text-2xl font-bold mb-2">Upload Multi-frame DICOM</h2>
              <p className="text-[var(--text-secondary)] text-sm">
                Load cine, ultrasound, or other multi-frame DICOM files for playback
              </p>
            </div>

            {/* Uploader */}
            <CineRecorder onRecordingComplete={handleRecordingComplete} />

            {/* Info Cards */}
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg">
                <div className="flex items-center gap-2 text-purple-400 mb-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className="font-medium text-sm">Cine Loops</span>
                </div>
                <p className="text-xs text-[var(--text-tertiary)]">
                  Play cardiac, echo, and fluoroscopy sequences
                </p>
              </div>
              <div className="p-4 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg">
                <div className="flex items-center gap-2 text-pink-400 mb-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                  <span className="font-medium text-sm">Frame Control</span>
                </div>
                <p className="text-xs text-[var(--text-tertiary)]">
                  Scrub through frames with precise control
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* File info bar */}
            <div className="flex items-center justify-between bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4 rounded-xl">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-purple-500/20 to-pink-600/20 border border-purple-500/30 flex items-center justify-center">
                  <svg className="w-6 h-6 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                </div>
                <div>
                  <h2 className="font-semibold">Multi-frame DICOM</h2>
                  <p className="text-sm text-[var(--text-tertiary)]">
                    {loadedDicom.frameCount} frames • {loadedDicom.fps} fps
                  </p>
                </div>
              </div>
              <button
                onClick={handleReset}
                className="px-4 py-2 text-sm font-medium bg-[var(--bg-app)] hover:bg-[var(--border-subtle)] rounded-lg transition-colors flex items-center gap-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                </svg>
                Load New
              </button>
            </div>

            {/* Player */}
            <div className="max-w-2xl mx-auto">
              <StreamViewer 
                imageIds={loadedDicom.imageIds} 
                fps={loadedDicom.fps}
              />
            </div>

            {/* Controls Help */}
            <div className="max-w-2xl mx-auto bg-gradient-to-br from-purple-500/10 to-pink-600/10 border border-purple-500/20 rounded-xl p-4">
              <h4 className="font-semibold text-purple-300 mb-3 text-sm flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Playback Controls
              </h4>
              <div className="grid grid-cols-3 gap-4 text-xs">
                <div>
                  <span className="text-[var(--text-tertiary)]">Play/Pause</span>
                  <p className="text-[var(--text-secondary)] mt-0.5">Center button</p>
                </div>
                <div>
                  <span className="text-[var(--text-tertiary)]">Frame Step</span>
                  <p className="text-[var(--text-secondary)] mt-0.5">← → arrows</p>
                </div>
                <div>
                  <span className="text-[var(--text-tertiary)]">Scrub</span>
                  <p className="text-[var(--text-secondary)] mt-0.5">Drag timeline</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  )
}
