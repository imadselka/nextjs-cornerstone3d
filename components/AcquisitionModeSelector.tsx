"use client"

export type AcquisitionMode = 'static' | 'cine'

interface AcquisitionModeSelectorProps {
    selectedMode: AcquisitionMode
    onModeChange: (mode: AcquisitionMode) => void
    disabled?: boolean
}

export default function AcquisitionModeSelector({
    selectedMode,
    onModeChange,
    disabled = false,
}: AcquisitionModeSelectorProps) {
    const modes: { id: AcquisitionMode; label: string; icon: JSX.Element; description: string }[] = [
        {
            id: 'static',
            label: 'Static',
            description: 'Single-frame DICOM',
            icon: (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
            ),
        },
        {
            id: 'cine',
            label: 'Cine',
            description: 'Multi-frame playback',
            icon: (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
            ),
        },
    ]

    return (
        <div className="flex gap-3">
            {modes.map((mode) => (
                <button
                    key={mode.id}
                    onClick={() => onModeChange(mode.id)}
                    disabled={disabled}
                    className={`
            flex-1 p-4 rounded-lg border transition-all
            ${selectedMode === mode.id
                            ? 'bg-[var(--accent-subtle)] border-[var(--accent-primary)] text-[var(--accent-primary)]'
                            : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                        }
            ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
          `}
                >
                    <div className="flex flex-col items-center gap-2">
                        {mode.icon}
                        <div className="text-center">
                            <p className="text-sm font-semibold">{mode.label}</p>
                            <p className="text-xs opacity-75 mt-0.5">{mode.description}</p>
                        </div>
                    </div>
                </button>
            ))}
        </div>
    )
}
