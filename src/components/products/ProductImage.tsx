'use client'

import Image from 'next/image'
import { useState } from 'react'

interface ProductImageProps {
  src: string
  alt: string
  seed: string
  sizes?: string
  className?: string
  priority?: boolean
  /** Unsplash の画像を要求する幅（px）。未指定なら元の URL のまま */
  width?: number
}

export function ProductImage({
  src,
  alt,
  seed,
  sizes = '(min-width: 1024px) 33vw, 100vw',
  className,
  priority = false,
  width,
}: ProductImageProps) {
  const [failed, setFailed] = useState(false)
  const sized = width ? src.replace(/([?&]w=)\d+/, `$1${width}`) : src
  const resolvedSrc = failed ? `https://picsum.photos/seed/${seed}/1200/1200` : sized

  return (
    <Image
      src={resolvedSrc}
      alt={alt}
      fill
      sizes={sizes}
      className={className}
      preload={priority}
      onError={() => setFailed(true)}
    />
  )
}
