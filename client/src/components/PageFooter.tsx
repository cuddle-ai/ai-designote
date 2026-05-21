interface PageFooterProps {
  currentPage: number
  totalPages: number
  hasPrevPage: boolean
  hasNextPage: boolean
}

export function PageFooter({ currentPage, totalPages, hasPrevPage, hasNextPage }: PageFooterProps) {
  return (
    <div
      className="absolute pointer-events-none"
      style={{ bottom: '16px', left: '60px', right: '24px', zIndex: 10 }}
    >
      <div className="flex items-center justify-between">
        <span
          className="font-caveat"
          style={{ fontSize: 9, color: '#C0B9AD' }}
        >
          {hasPrevPage ? '← prev' : '← prev week'}
        </span>

        <span
          className="font-serif"
          style={{ fontSize: 10, color: '#B0ADA6', letterSpacing: '0.2em' }}
        >
          {currentPage + 1} / {totalPages}
        </span>

        <span
          className="font-caveat"
          style={{ fontSize: 9, color: '#C0B9AD' }}
        >
          {hasNextPage ? 'next →' : 'next week →'}
        </span>
      </div>
    </div>
  )
}
