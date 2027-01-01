import { useEffect } from 'react'

export default function useMutedAutoplay(videoRef, enabled = true) {
  useEffect(() => {
    const video = videoRef.current
    if (!video || !enabled) return

    video.muted = true
    video.defaultMuted = true
    video.playsInline = true
    video.setAttribute('muted', '')
    video.setAttribute('playsinline', '')
    video.setAttribute('webkit-playsinline', '')

    const play = () => {
      if (document.visibilityState === 'visible') video.play().catch(() => {})
    }
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible' && video.paused) play()
    }

    if (video.readyState >= 2) play()
    video.addEventListener('loadedmetadata', play)
    video.addEventListener('canplay', play)
    document.addEventListener('visibilitychange', onVisibilityChange)

    return () => {
      video.removeEventListener('loadedmetadata', play)
      video.removeEventListener('canplay', play)
      document.removeEventListener('visibilitychange', onVisibilityChange)
    }
  }, [videoRef, enabled])
}
