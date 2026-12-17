import { useState, type CSSProperties } from 'react'
import clsx from 'clsx'
import { meta, srcSet, url } from '../data/images'

type Props = {
  k: string
  alt: string
  sizes?: string
  className?: string
  imgClassName?: string
  priority?: boolean
  style?: CSSProperties
  fit?: 'cover' | 'contain'
  /** keep the natural aspect ratio instead of filling the parent */
  natural?: boolean
}

/** Responsive webp with a blurred placeholder that fades out once the real image is decoded. */
export default function Img({ k, alt, sizes = '100vw', className, imgClassName, priority, style, fit = 'cover', natural }: Props) {
  const m = meta(k)
  const [loaded, setLoaded] = useState(false)
  return (
    <div
      className={clsx('relative overflow-hidden', !natural && 'h-full w-full', className)}
      style={{ ...(natural ? { aspectRatio: `${m.w} / ${m.h}` } : null), ...style }}
    >
      {m.lqip && (
        <img
          src={m.lqip}
          alt=""
          aria-hidden
          className={clsx('absolute inset-0 h-full w-full scale-110 blur-xl transition-opacity duration-700', loaded && 'opacity-0')}
          style={{ objectFit: fit }}
        />
      )}
      <img
        src={url(k, m.sizes[Math.min(1, m.sizes.length - 1)])}
        srcSet={srcSet(k)}
        sizes={sizes}
        alt={alt}
        width={m.w}
        height={m.h}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        fetchPriority={priority ? 'high' : undefined}
        onLoad={() => setLoaded(true)}
        className={clsx('absolute inset-0 h-full w-full transition-[opacity,transform] duration-1000 ease-out-expo', loaded ? 'opacity-100' : 'opacity-0', imgClassName)}
        style={{ objectFit: fit }}
      />
    </div>
  )
}
