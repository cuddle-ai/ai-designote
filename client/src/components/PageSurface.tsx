interface PageSurfaceProps {
  pageNumber: number
}

export function PageSurface({ pageNumber: _pageNumber }: PageSurfaceProps) {
  return (
    <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
      {/* Left margin line — red rule */}
      <div
        className="absolute top-0 bottom-0"
        style={{
          left: '52px',
          width: '1px',
          background: 'rgba(200, 80, 80, 0.15)',
        }}
      />

      {/* Horizontal ruled lines */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `repeating-linear-gradient(
            180deg,
            transparent 0px,
            transparent 27px,
            rgba(100, 140, 180, 0.08) 27px,
            rgba(100, 140, 180, 0.08) 28px
          )`,
          backgroundPosition: '0 80px',
        }}
      />
    </div>
  )
}
