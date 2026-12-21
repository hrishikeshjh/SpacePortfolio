export default function BackgroundVideo() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 w-full h-[100lvh] overflow-hidden z-[1] pointer-events-none bg-[#18181d]"
      style={{ transform: 'translateZ(0)' }}
    >
      {/* Expanded blurred backdrop so the zoomed-out photo fills every screen seamlessly */}
      <picture className="block absolute inset-0 w-full h-full">
        <source
          media="(max-width: 768px)"
          srcSet="/background-mobile.webp"
          type="image/webp"
        />
        <img
          src="/background.webp"
          alt=""
          decoding="async"
          className="w-full h-full object-cover object-center blur-xl md:blur-2xl opacity-65 brightness-110 contrast-[0.92]"
          style={{ transform: 'scale(1.18) translateZ(0)' }}
        />
      </picture>

      {/* Zoomed-out foreground portrait with fully feathered edges blending into the blur */}
      <div className="absolute inset-0 flex items-center justify-center md:p-6">
        <picture className="flex items-center justify-center w-full h-full">
          <source
            media="(max-width: 768px)"
            srcSet="/background-mobile.webp"
            type="image/webp"
          />
          <img
            src="/background.webp"
            alt=""
            decoding="async"
            className="bg-edge-feather block w-auto h-auto max-w-[100vw] max-h-[84lvh] md:max-w-[78vw] brightness-105 contrast-[0.92]"
            style={{ opacity: 0.72 }}
          />
        </picture>
      </div>

      {/* Softer charcoal shade to lift pure blacks while keeping foreground text crisp */}
      <div className="absolute inset-0 bg-[#18181e]/38 md:bg-[#18181e]/32" />
      <div className="absolute inset-0 bg-gradient-to-b from-[#16161c]/55 via-transparent to-[#16161c]/75 md:from-[#16161c]/45 md:to-[#16161c]/55" />
    </div>
  )
}
