import Noise from './Noise'

export function DeskSurface({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative w-full h-screen overflow-hidden bg-desk">
      <Noise patternAlpha={8} patternRefreshInterval={6} />
      {children}
    </div>
  )
}
