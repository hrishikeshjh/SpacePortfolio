export default function BackgroundVideo() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 w-full h-[100lvh] overflow-hidden z-[1] pointer-events-none bg-[#0a0a0f]"
      style={{ transform: 'translateZ(0)' }}
    >
      <picture className="block w-full h-full">
        <source
          media="(max-width: 768px)"
          srcSet="/background-mobile.webp"
          type="image/webp"
        />
        <img
          src="/background.webp"
          alt=""
          decoding="async"
          className="w-full h-full object-cover object-[48%_28%] md:object-[50%_35%] opacity-40"
        />
      </picture>
      {/* Dark tint & vignette to keep foreground white text readable over bright highlights */}
      <div className="absolute inset-0 bg-[#0a0a0f]/55" />
      <div className="absolute inset-0 bg-gradient-to-b from-[#0a0a0f]/75 via-[#0a0a0f]/25 to-[#0a0a0f]/85" />
    </div>
  )
}
