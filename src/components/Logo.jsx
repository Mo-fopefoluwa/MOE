import { siteConfig as s } from '../config/siteConfig'

export default function Logo() {
  return s.logo.type === 'image' && s.logo.imageSrc ? (
    <img
      src={s.logo.imageSrc}
      alt={`${s.storeName} logo`}
      className="h-10 w-auto object-contain"
      draggable="false"
    />
  ) : (
    <span className="font-accent text-2xl tracking-wide">
      {s.storeName}
    </span>
  )
}