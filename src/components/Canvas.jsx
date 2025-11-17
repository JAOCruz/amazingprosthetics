import { forwardRef } from "react"

const Canvas = forwardRef(function Canvas({ width, height }, ref) {
  return (
    <div className="relative rounded-3xl border-4 border-white shadow-2xl overflow-hidden bg-white">
      <canvas
        ref={ref}
        width={width}
        height={height}
        className="block max-w-full h-auto touch-none"
      />
    </div>
  )
})

export default Canvas

