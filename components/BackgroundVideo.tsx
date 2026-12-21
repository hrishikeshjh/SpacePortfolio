export default function BackgroundVideo() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 w-full h-full overflow-hidden z-[1] pointer-events-none"
      style={{ transform: 'translateZ(0)' }}
    >
      <img
        src="/Gemini_Generated_Image_d45120cbef625733.png"
        alt=""
        decoding="async"
        className="w-full h-full object-cover object-[50%_25%] scale-[1.03] opacity-40"
      />
      {/* Dark tint & vignette to keep foreground white text readable over bright highlights */}
      <div className="absolute inset-0 bg-[#0a0a0f]/55" />
      <div className="absolute inset-0 bg-gradient-to-b from-[#0a0a0f]/75 via-[#0a0a0f]/25 to-[#0a0a0f]/85" />
    </div>
  )
}
