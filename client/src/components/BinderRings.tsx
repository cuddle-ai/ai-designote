export function BinderRings() {
  const positions = ['20%', '50%', '80%']

  return (
    <div className="absolute pointer-events-none" style={{ left: 0, top: 0, bottom: 0, width: '48px', zIndex: 5 }}>
      {/* Spine gutter */}
      <div
        className="absolute inset-0"
        style={{
          background: 'linear-gradient(to right, rgba(0,0,0,0.08) 0%, rgba(0,0,0,0.03) 40%, transparent 100%)',
        }}
      />

      {/* Ring shadows */}
      {positions.map((top, i) => (
        <div
          key={`shadow-${i}`}
          className="absolute"
          style={{
            top,
            left: '22px',
            width: '24px',
            height: '28px',
            transform: 'translateY(-50%)',
            background: 'radial-gradient(ellipse at center, rgba(0,0,0,0.06) 0%, transparent 70%)',
          }}
        />
      ))}

      {/* Metal rings */}
      {positions.map((top, i) => (
        <div
          key={i}
          className="binder-ring absolute"
          style={{ top, left: '10px', transform: 'translateY(-50%)' }}
        />
      ))}
    </div>
  )
}
