// Floating bubbles, hearts and sparkles. Change COUNT or SHAPES to taste.
const COUNT = 22
const SHAPES = ['bubble', '♡', 'bubble', '✦', 'bubble']

export default function Ambient({ className = 'fixed' }) {
  return (
    <div aria-hidden="true" className={`${className} pointer-events-none inset-0 -z-10 overflow-hidden`}>
      {Array.from({ length: COUNT }, (_, i) => {
        const shape = SHAPES[i % SHAPES.length], size = 12 + ((i * 17) % 46)
        const style = { left: `${(i * 37) % 100}%`, animationDuration: `${14 + ((i * 7) % 16)}s`, animationDelay: `-${(i * 5) % 29}s` }
        return <span key={i} className="rise" style={style}>{shape === 'bubble'
          ? <span className="bubble" style={{ width: size, height: size }} />
          : <span className="text-mauve/50" style={{ fontSize: size * 0.7 }}>{shape}</span>}</span>
      })}
    </div>
  )
}
