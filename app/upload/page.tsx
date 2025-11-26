"use client"

import { useState, useCallback } from "react"
import Link from "next/link"
import DicomUploader from "../../components/DicomUploader"
import DicomViewer from "../../components/DicomViewer"

interface LoadedFile {
  imageId: string
  file: File
}

export default function UploadPage() {
  const [loadedFile, setLoadedFile] = useState<LoadedFile | null>(null)

  const handleFileLoaded = useCallback((imageId: string, file: File) => {
    setLoadedFile({ imageId, file })
  }, [])

  const handleReset = useCallback(() => {
    setLoadedFile(null)
  }, [])

  return (
    <main className="min-h-screen bg-[#0a0a0f] text-white">
      {/* Header */}
      <header className="border-b border-gray-800 bg-[#0d0d14]">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <div>
              <h1 className="font-bold text-lg">DICOM Viewer</h1>
              <p className="text-xs text-gray-500">Medical Imaging Platform</p>
            </div>
          </div>
          <Link 
            href="/"
            className="text-sm text-gray-400 hover:text-white transition-colors flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to Home
          </Link>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-6 py-10">
        {!loadedFile ? (
          <div className="max-w-2xl mx-auto">
            {/* Title Section */}
            <div className="text-center mb-10">
              <h2 className="text-3xl font-bold mb-3 bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
                Upload DICOM File
              </h2>
              <p className="text-gray-500">
                Upload your medical imaging file to view and analyze
              </p>
            </div>

            {/* Uploader */}
            <DicomUploader onFileLoaded={handleFileLoaded} />

            {/* Features */}
            <div className="grid grid-cols-3 gap-4 mt-10">
              {[
                { icon: "🔒", title: "Secure", desc: "Files stay on your device" },
                { icon: "⚡", title: "Fast", desc: "Instant preview" },
                { icon: "🎯", title: "Accurate", desc: "Medical-grade rendering" },
              ].map((feature) => (
                <div key={feature.title} className="text-center p-4 rounded-lg bg-gray-800/30">
                  <span className="text-2xl">{feature.icon}</span>
                  <h4 className="font-medium text-sm mt-2 text-gray-200">{feature.title}</h4>
                  <p className="text-xs text-gray-500 mt-1">{feature.desc}</p>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* File info bar */}
            <div className="flex items-center justify-between bg-gray-800/50 backdrop-blur border border-gray-700/50 p-4 rounded-xl">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-cyan-500/20 to-blue-600/20 border border-cyan-500/30 flex items-center justify-center">
                  <svg className="w-6 h-6 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <div>
                  <h2 className="font-semibold text-white">{loadedFile.file.name}</h2>
                  <p className="text-sm text-gray-500">
                    {(loadedFile.file.size / 1024).toFixed(2)} KB • DICOM Image
                  </p>
                </div>
              </div>
              <button
                onClick={handleReset}
                className="px-5 py-2.5 text-sm font-medium bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors flex items-center gap-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                </svg>
                Upload New
              </button>
            </div>

            {/* Main viewer area */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              {/* Viewer */}
              <div className="lg:col-span-3 bg-gray-800/30 border border-gray-700/50 rounded-xl p-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-gray-200 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                    Live Preview
                  </h3>
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <span className="px-2 py-1 bg-gray-700/50 rounded">512 × 512</span>
                  </div>
                </div>
                <div className="flex justify-center bg-[#0a0a0a] rounded-lg p-2">
                  <DicomViewer
                    imageId={loadedFile.imageId}
                    width={512}
                    height={512}
                    className="rounded-lg"
                  />
                </div>
              </div>

              {/* Sidebar */}
              <div className="space-y-4">
                {/* Controls */}
                <div className="bg-gray-800/30 border border-gray-700/50 rounded-xl p-4">
                  <h4 className="font-semibold text-gray-200 mb-4 flex items-center gap-2">
                    <svg className="w-4 h-4 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                    </svg>
                    Controls
                  </h4>
                  <div className="space-y-3">
                    {[
                      { action: "Zoom", key: "Scroll wheel", icon: "🔍" },
                      { action: "Pan", key: "Click + Drag", icon: "✋" },
                      { action: "Window/Level", key: "Right-click", icon: "🎨" },
                    ].map((control) => (
                      <div key={control.action} className="flex items-center justify-between text-sm">
                        <span className="text-gray-400 flex items-center gap-2">
                          <span>{control.icon}</span>
                          {control.action}
                        </span>
                        <span className="text-xs px-2 py-1 bg-gray-700/50 rounded text-gray-500">
                          {control.key}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Info */}
                <div className="bg-gradient-to-br from-cyan-500/10 to-blue-600/10 border border-cyan-500/20 rounded-xl p-4">
                  <h4 className="font-semibold text-cyan-300 mb-2 text-sm">💡 Pro Tip</h4>
                  <p className="text-xs text-gray-400 leading-relaxed">
                    Use window/level adjustment to enhance contrast and visibility of different tissue types.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  )
}
