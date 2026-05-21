export function NotebookPage({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="relative flex-shrink-0"
      style={{
        width: '680px',
        maxWidth: 'calc(100vw - 80px)',
        maxHeight: '88vh',
        aspectRatio: '3 / 4',
        backgroundColor: 'var(--bg-card)',
        borderRadius: '1px',
        boxShadow: '4px 6px 20px rgba(0,0,0,0.15), 1px 2px 4px rgba(0,0,0,0.08), 0 0 1px rgba(0,0,0,0.1)',
      }}
    >
      {children}

      {/* Right edge — page thickness */}
      <div
        className="absolute pointer-events-none"
        style={{
          right: '-3px',
          top: '2px',
          bottom: '-2px',
          width: '3px',
          background: 'repeating-linear-gradient(180deg, #F5F0E6 0px, #F5F0E6 1px, #EDE8DE 1px, #EDE8DE 2px)',
          borderRadius: '0 1px 1px 0',
          boxShadow: '1px 0 2px rgba(0,0,0,0.04)',
        }}
      />

      {/* Bottom edge — page thickness */}
      <div
        className="absolute pointer-events-none"
        style={{
          bottom: '-3px',
          left: '2px',
          right: '0',
          height: '3px',
          background: 'repeating-linear-gradient(90deg, #F5F0E6 0px, #F5F0E6 1px, #EDE8DE 1px, #EDE8DE 2px)',
          borderRadius: '0 0 1px 1px',
          boxShadow: '0 1px 2px rgba(0,0,0,0.04)',
        }}
      />

      {/* Bottom-right corner curl */}
      <div
        className="absolute pointer-events-none"
        style={{
          right: 0,
          bottom: 0,
          width: '40px',
          height: '40px',
          background: 'linear-gradient(315deg, rgba(0,0,0,0.06) 0%, rgba(0,0,0,0.03) 30%, transparent 60%)',
        }}
      />
      <div
        className="absolute pointer-events-none"
        style={{
          right: 0,
          bottom: 0,
          width: '24px',
          height: '24px',
          background: 'linear-gradient(315deg, rgba(0,0,0,0.04) 50%, transparent 50%)',
        }}
      />
    </div>
  )
}
