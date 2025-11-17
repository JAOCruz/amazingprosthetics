import ColorPicker from "./ColorPicker.jsx"

const TOOL_CONFIG = [
  { id: "select", label: "Seleccionar", icon: "👆", shortLabel: "Select" },
  { id: "pencil", label: "Lápiz", icon: "✏️", shortLabel: "Dibujar" },
  { id: "rectangle", label: "Rectángulo", icon: "⬜", shortLabel: "Rect" },
  { id: "circle", label: "Círculo", icon: "⭕", shortLabel: "Circle" },
  { id: "text", label: "Texto", icon: "🔤", shortLabel: "Texto" },
  { id: "eraser", label: "Borrar", icon: "🗑️", shortLabel: "Borrar" },
]

// Compact icon-only button for left sidebar
const CompactToolButton = ({ tool, activeTool, onToolChange }) => {
  const isActive = activeTool === tool.id
  
  return (
    <button
      type="button"
      onClick={() => onToolChange(tool.id)}
      title={tool.label}
      className={`
        w-full aspect-square flex items-center justify-center rounded-lg transition-all
        ${isActive 
          ? 'bg-brand-gold text-brand-navy shadow-md' 
          : 'text-gray-600 hover:bg-gray-100'
        }
      `}
    >
      <span className="text-2xl">{tool.icon}</span>
    </button>
  )
}

// Left sidebar - icon only, vertical
export const ToolbarDesktopLeft = ({ activeTool, onToolChange }) => {
  return (
    <div className="flex flex-col gap-2 p-2">
      {TOOL_CONFIG.map((tool) => (
        <CompactToolButton
          key={tool.id}
          tool={tool}
          activeTool={activeTool}
          onToolChange={onToolChange}
        />
      ))}
    </div>
  )
}

// Right sidebar - compact controls
export const ToolbarDesktopRight = ({
  strokeColor,
  onColorChange,
  strokeWidth,
  onStrokeWidthChange,
  onUndo,
  onRedo,
  canUndo,
  canRedo,
  onDeleteSelection,
  onClearCanvas,
  onSave,
  saving,
}) => {
  return (
    <div className="p-3 space-y-3">
      <div>
        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
          Ajustes
        </h3>
      </div>

      {/* Color */}
      <div className="space-y-1.5">
        <label className="text-xs font-medium text-gray-700">Color</label>
        <ColorPicker value={strokeColor} onChange={onColorChange} />
      </div>

      {/* Stroke width */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label className="text-xs font-medium text-gray-700">Grosor</label>
          <span className="text-xs text-gray-500">{strokeWidth}px</span>
        </div>
        <input
          type="range"
          min="1"
          max="20"
          value={strokeWidth}
          onChange={(e) => onStrokeWidthChange(Number(e.target.value))}
          className="w-full h-1.5 accent-brand-gold"
        />
      </div>

      {/* Actions */}
      <div className="space-y-2 pt-2 border-t border-gray-200">
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onUndo}
            disabled={!canUndo}
            className="px-2 py-1.5 text-xs font-medium rounded bg-gray-100 hover:bg-gray-200 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            ↩️ Deshacer
          </button>
          <button
            type="button"
            onClick={onRedo}
            disabled={!canRedo}
            className="px-2 py-1.5 text-xs font-medium rounded bg-gray-100 hover:bg-gray-200 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            ↪️ Rehacer
          </button>
        </div>
        
        <button
          type="button"
          onClick={onDeleteSelection}
          className="w-full px-2 py-1.5 text-xs font-medium rounded bg-gray-100 hover:bg-gray-200"
        >
          🗑️ Borrar
        </button>
        
        <button
          type="button"
          onClick={onClearCanvas}
          className="w-full px-2 py-1.5 text-xs font-medium rounded bg-gray-100 hover:bg-gray-200 text-red-600"
        >
          ❌ Limpiar todo
        </button>
      </div>

      {/* Save button */}
      <button
        type="button"
        onClick={onSave}
        disabled={saving}
        className="w-full px-3 py-2.5 bg-brand-gold hover:bg-brand-gold-600 text-brand-navy font-semibold text-sm rounded-lg shadow-sm hover:shadow transition-all disabled:opacity-50"
      >
        {saving ? "⏳ Guardando..." : "💾 Guardar"}
      </button>
    </div>
  )
}

// Top toolbar - compact, horizontal
const Toolbar = ({
  activeTool,
  onToolChange,
  strokeColor,
  onColorChange,
  strokeWidth,
  onStrokeWidthChange,
  onUndo,
  onRedo,
  canUndo,
  canRedo,
  onDeleteSelection,
  onClearCanvas,
  onSave,
  saving,
}) => {
  return (
    <div className="flex items-center justify-between px-3 py-2 gap-4">
      {/* Left: Tools */}
      <div className="flex items-center gap-1">
        {TOOL_CONFIG.map((tool) => {
          const isActive = activeTool === tool.id
          return (
            <button
              key={tool.id}
              type="button"
              onClick={() => onToolChange(tool.id)}
              title={tool.label}
              className={`
                px-2 py-1.5 rounded-lg text-sm font-medium transition-all flex items-center gap-1.5
                ${isActive 
                  ? 'bg-brand-gold text-brand-navy shadow-sm' 
                  : 'text-gray-600 hover:bg-gray-100'
                }
              `}
            >
              <span className="text-base">{tool.icon}</span>
              <span className="hidden sm:inline text-xs">{tool.shortLabel}</span>
            </button>
          )
        })}
      </div>

      {/* Center: Color & Stroke */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <ColorPicker value={strokeColor} onChange={onColorChange} compact />
          <div className="hidden md:flex items-center gap-2">
            <input
              type="range"
              min="1"
              max="20"
              value={strokeWidth}
              onChange={(e) => onStrokeWidthChange(Number(e.target.value))}
              className="w-24 h-1 accent-brand-gold"
            />
            <span className="text-xs text-gray-600 w-8">{strokeWidth}px</span>
          </div>
        </div>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onUndo}
          disabled={!canUndo}
          title="Deshacer"
          className="p-2 rounded hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          ↩️
        </button>
        <button
          type="button"
          onClick={onRedo}
          disabled={!canRedo}
          title="Rehacer"
          className="p-2 rounded hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          ↪️
        </button>
        <button
          type="button"
          onClick={onDeleteSelection}
          title="Borrar selección"
          className="p-2 rounded hover:bg-gray-100"
        >
          🗑️
        </button>
        <button
          type="button"
          onClick={onClearCanvas}
          title="Limpiar todo"
          className="p-2 rounded hover:bg-gray-100"
        >
          ❌
        </button>
        <div className="h-6 w-px bg-gray-300 mx-1"></div>
        <button
          type="button"
          onClick={onSave}
          disabled={saving}
          className="px-4 py-1.5 bg-brand-gold hover:bg-brand-gold-600 text-brand-navy font-semibold text-sm rounded-lg shadow-sm transition-all disabled:opacity-50"
        >
          {saving ? "⏳" : "💾 Guardar"}
        </button>
      </div>
    </div>
  )
}

export default Toolbar