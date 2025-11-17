import { useEffect } from "react"
import Canvas from "./Canvas.jsx"
import Toolbar, {
  ToolbarDesktopLeft,
  ToolbarDesktopRight,
} from "./Toolbar.jsx"
import Loader from "./Loader.jsx"
import { useCanvasSize, useFabricCanvas } from "../hooks/useCanvas.js"

const Editor = ({
  templateImage,
  productName,
  loading = false,
  error = null,
  saving = false,
  onSave,
  reference = {},
}) => {
  const { width, height } = useCanvasSize()
  const {
    canvasRef,
    setTool,
    setStrokeColor,
    setStrokeWidth,
    activeTool,
    strokeColor,
    strokeWidth,
    canUndo,
    canRedo,
    undo,
    redo,
    deleteSelection,
    clearCanvas,
    initializeBackground,
    exportCanvas,
    resizeCanvas,
  } = useFabricCanvas()

  useEffect(() => {
    resizeCanvas(width, height)
  }, [height, resizeCanvas, width])

  useEffect(() => {
    if (templateImage) {
      initializeBackground(templateImage, { width, height })
    }
  }, [templateImage, width, height, initializeBackground])

  const handleSave = async () => {
    if (!onSave) return
    const dataUrl = exportCanvas?.()
    if (!dataUrl) return
    await onSave(dataUrl)
  }

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      {/* Compact top toolbar - Canva style */}
      <div className="flex-shrink-0 bg-white border-b border-gray-200 shadow-sm">
        <Toolbar
          activeTool={activeTool}
          onToolChange={setTool}
          strokeColor={strokeColor}
          onColorChange={setStrokeColor}
          strokeWidth={strokeWidth}
          onStrokeWidthChange={setStrokeWidth}
          onUndo={undo}
          onRedo={redo}
          canUndo={canUndo}
          canRedo={canRedo}
          onDeleteSelection={deleteSelection}
          onClearCanvas={clearCanvas}
          onSave={handleSave}
          saving={saving}
        />
      </div>

      {/* Main content area - maximized */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left sidebar - compact */}
        <aside className="hidden lg:block w-16 xl:w-20 bg-white border-r border-gray-200 flex-shrink-0">
          <ToolbarDesktopLeft activeTool={activeTool} onToolChange={setTool} />
        </aside>

        {/* Canvas area - takes all available space */}
        <main className="flex-1 flex flex-col overflow-hidden">
          {/* Minimal header */}
          <div className="flex-shrink-0 px-4 py-2 bg-white/80 backdrop-blur border-b border-gray-100">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <h2 className="text-sm font-semibold text-gray-900">
                  {productName || "Producto sin nombre"}
                </h2>
                {reference.productId && (
                  <span className="text-xs text-gray-500">
                    #{reference.productId}
                  </span>
                )}
              </div>
              {loading && (
                <span className="text-xs text-gray-500">Cargando...</span>
              )}
            </div>
          </div>

          {/* Canvas container - fills remaining space */}
          <div className="flex-1 flex items-center justify-center p-4 overflow-auto bg-gray-50">
            {error && (
              <div className="absolute top-20 left-1/2 transform -translate-x-1/2 px-4 py-2 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
                ❌ {error}
              </div>
            )}

            {loading ? (
              <Loader label="Cargando..." />
            ) : (
              <div className="relative">
                <Canvas ref={canvasRef} width={width} height={height} />
              </div>
            )}

            {!templateImage && !loading && (
              <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center">
                <p className="text-sm text-gray-500">
                  Esperando plantilla...
                </p>
              </div>
            )}
          </div>
        </main>

        {/* Right sidebar - compact */}
        <aside className="hidden lg:block w-56 xl:w-64 bg-white border-l border-gray-200 flex-shrink-0 overflow-y-auto">
          <ToolbarDesktopRight
            strokeColor={strokeColor}
            onColorChange={setStrokeColor}
            strokeWidth={strokeWidth}
            onStrokeWidthChange={setStrokeWidth}
            onUndo={undo}
            onRedo={redo}
            canUndo={canUndo}
            canRedo={canRedo}
            onDeleteSelection={deleteSelection}
            onClearCanvas={clearCanvas}
            onSave={handleSave}
            saving={saving}
          />
        </aside>
      </div>
    </div>
  )
}

export default Editor