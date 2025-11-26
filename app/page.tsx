"use client"

import { useState, useCallback } from "react"
import AcquisitionModeSelector, { AcquisitionMode } from "../components/AcquisitionModeSelector"
import DicomUploader from "../components/DicomUploader"
import DicomViewer from "../components/DicomViewer"
import CineRecorder from "../components/CineRecorder"
import StreamViewer from "../components/StreamViewer"

interface LoadedFile {
  imageId: string
  file: File
}

interface CineData {
  imageIds: string[]
  fps: number
  frameCount: number
}

export default function DashboardPage() {
  const [loadedFile, setLoadedFile] = useState<LoadedFile | null>(null)
  const [cineData, setCineData] = useState<CineData | null>(null)
  const [activeTab, setActiveTab] = useState<'acquisition' | 'viewer'>('acquisition')
  const [acquisitionMode, setAcquisitionMode] = useState<AcquisitionMode>('static')

  const handleFileLoaded = useCallback((imageId: string, file: File) => {
    setLoadedFile({ imageId, file })
    setActiveTab('viewer')
  }, [])

  const handleCineRecordingComplete = useCallback((
    imageIds: string[], 
    metadata: { fps: number; frameCount: number }
  ) => {
    setCineData({ 
      imageIds, 
      fps: metadata.fps, 
      frameCount: metadata.frameCount 
    })
    setActiveTab('viewer')
  }, [])

  const handleReset = useCallback(() => {
    setLoadedFile(null)
    setCineData(null)
    setActiveTab('acquisition')
  }, [])

  const handleModeChange = useCallback((mode: AcquisitionMode) => {
    setAcquisitionMode(mode)
    handleReset()
  }, [handleReset])

  return (
    <div className="flex h-screen bg-[var(--bg-app)] text-[var(--text-primary)]">
      {/* Sidebar Navigation */}
      <aside className="w-16 lg:w-64 border-r border-[var(--border-subtle)] bg-[var(--bg-panel)] flex flex-col">
        <nav className="flex-1 py-6 space-y-1 px-2">
          <button
            onClick={() => setActiveTab('acquisition')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${activeTab === 'acquisition'
                ? 'bg-[var(--accent-subtle)] text-[var(--accent-primary)]'
                : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]'
              }`}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
            </svg>
            <span className="hidden lg:block">Acquisition</span>
          </button>

          <button
            onClick={() => (loadedFile || cineData) && setActiveTab('viewer')}
            disabled={!loadedFile && !cineData}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${activeTab === 'viewer'
                ? 'bg-[var(--accent-subtle)] text-[var(--accent-primary)]'
                : (!loadedFile && !cineData)
                  ? 'opacity-50 cursor-not-allowed text-[var(--text-tertiary)]'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]'
              }`}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
            <span className="hidden lg:block">Viewer</span>
          </button>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden relative">
        {/* Top Bar */}
        <header className="h-16 border-b border-[var(--border-subtle)] bg-[var(--bg-app)] flex items-center justify-between px-6">
          <h1 className="text-lg font-semibold text-[var(--text-primary)]">
            {activeTab === 'acquisition' ? `Acquisition - ${acquisitionMode.charAt(0).toUpperCase() + acquisitionMode.slice(1)}` : 'DICOM Viewer'}
          </h1>

          {(loadedFile || cineData) && (
            <div className="flex items-center gap-4">
              <div className="px-3 py-1 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[var(--status-success)]"></span>
                <span className="text-xs text-[var(--text-secondary)] font-medium">
                  {loadedFile ? loadedFile.file.name : cineData ? `Cine (${cineData.frameCount} frames)` : ''}
                </span>
              </div>
              <button
                onClick={handleReset}
                className="text-xs text-[var(--text-tertiary)] hover:text-[var(--status-error)] transition-colors"
              >
                Clear Data
              </button>
            </div>
          )}
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-auto p-6">
          {activeTab === 'acquisition' && (
            <div className="h-full flex flex-col max-w-3xl mx-auto">
              <div className="mb-8">
                <AcquisitionModeSelector
                  selectedMode={acquisitionMode}
                  onModeChange={handleModeChange}
                />
              </div>

              {acquisitionMode === 'static' && (
                <div className="flex-1 flex flex-col items-center justify-center">
                  <div className="text-center mb-8">
                    <h2 className="text-2xl font-bold text-[var(--text-primary)] mb-2">Upload DICOM File</h2>
                    <p className="text-[var(--text-secondary)]">Select a single DICOM file from your device</p>
                  </div>
                  <DicomUploader onFileLoaded={handleFileLoaded} className="w-full max-w-xl" />
                </div>
              )}

              {acquisitionMode === 'cine' && (
                <div className="flex-1 flex flex-col items-center justify-center">
                  <div className="text-center mb-8">
                    <h2 className="text-2xl font-bold text-[var(--text-primary)] mb-2">Upload Multi-frame DICOM</h2>
                    <p className="text-[var(--text-secondary)]">Load cine, ultrasound, or other multi-frame DICOM files</p>
                  </div>
                  <CineRecorder onRecordingComplete={handleCineRecordingComplete} className="w-full max-w-xl" />
                </div>
              )}
            </div>
          )}

          {activeTab === 'viewer' && loadedFile && (
            <div className="h-full flex flex-col bg-[var(--bg-panel)] rounded-lg border border-[var(--border-subtle)] overflow-hidden">
              <div className="flex-1 relative bg-black flex items-center justify-center">
                <DicomViewer
                  imageId={loadedFile.imageId}
                  className="w-full h-full"
                  width="100%"
                  height="100%"
                />
              </div>
              <div className="h-12 bg-[var(--bg-surface)] border-t border-[var(--border-subtle)] flex items-center justify-between px-4">
                <div className="flex items-center gap-4">
                  <span className="text-xs text-[var(--text-tertiary)]">Mode: Static</span>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'viewer' && cineData && (
            <div className="h-full flex flex-col bg-[var(--bg-panel)] rounded-lg border border-[var(--border-subtle)] overflow-hidden">
              <div className="flex-1 relative bg-black flex items-center justify-center p-4">
                <StreamViewer 
                  imageIds={cineData.imageIds}
                  fps={cineData.fps}
                  className="w-full max-w-2xl"
                />
              </div>
              <div className="h-12 bg-[var(--bg-surface)] border-t border-[var(--border-subtle)] flex items-center justify-between px-4">
                <div className="flex items-center gap-4">
                  <span className="text-xs text-[var(--text-tertiary)]">Mode: Cine • {cineData.frameCount} frames • {cineData.fps} fps</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
