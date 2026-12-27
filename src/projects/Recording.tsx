import { useEffect, useRef } from 'react'
import { useSite, type Text } from '../content/text'

export const recordingFrames: { time: number; image: string; alt: Text }[] = [
  { time: 4, image: 'media/field-04.webp', alt: { en: 'The ball between the robot and a person', id: 'Bola di antara robot dan seseorang' } },
  { time: 9, image: 'media/field-09.webp', alt: { en: 'The robot near the ball', id: 'Robot di dekat bola' } },
  { time: 14, image: 'media/field-14.webp', alt: { en: 'The robot down on the left side of the field', id: 'Robot terjatuh di sisi kiri lapangan' } },
]

export function Recording() {
  const { t, asset } = useSite()
  const video = useRef<HTMLVideoElement>(null)
  function seek(time: number) {
    const element = video.current
    if (!element) return
    element.pause()
    if (element.readyState) element.currentTime = time
    else { element.addEventListener('loadedmetadata', () => { element.currentTime = time }, { once: true }); element.preload = 'metadata'; element.load() }
  }
  useEffect(() => {
    const cue = Number(location.hash.match(/^#t-(\d+)$/)?.[1])
    if (recordingFrames.some((frame) => frame.time === cue)) seek(cue)
  }, [])
  return (
    <figure className="flex flex-col gap-2">
      <video ref={video} controls muted playsInline preload="none" width={420} height={246} poster={asset('media/field-04.webp')} src={asset('media/keeper.mp4')} className="aspect-[420/246] w-full bg-navy" aria-label={t({ en: 'Silent goalkeeper field recording', id: 'Rekaman lapangan kiper tanpa suara' })} />
      <div className="grid grid-cols-3 gap-2">
        {recordingFrames.map((frame) => (
          <button key={frame.time} type="button" onClick={() => seek(frame.time)} className="group text-left text-[15px]">
            <img src={asset(frame.image)} width={420} height={246} alt={t(frame.alt)} className="block w-full transition-opacity group-hover:opacity-75" />
            <span className="link mt-1 inline-block tabular-nums">00:{String(frame.time).padStart(2, '0')}</span>
          </button>
        ))}
      </div>
      <figcaption className="text-[15px]">{t({ en: 'Field recording, 35.4 seconds, no sound', id: 'Rekaman lapangan, 35,4 detik, tanpa suara' })}</figcaption>
    </figure>
  )
}
