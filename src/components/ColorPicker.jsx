const ColorPicker = ({ value, onChange, compact = false }) => {
  const colors = [
    "#2e4159", // brand-navy
    "#f2a341", // brand-gold  
    "#455a64", // dark gray
    "#9e9e9e", // gray
    "#000000", // black
    "#ef5350", // red
    "#42a5f5", // blue
    "#66bb6a", // green
    "#f5cba7", // skin tone
    "#3d4f5c", // dark navy
  ]

  const swatchSize = compact ? "w-6 h-6" : "w-8 h-8"

  return (
    <div className="flex flex-wrap gap-1.5">
      {colors.map((color) => (
        <button
          key={color}
          type="button"
          onClick={() => onChange(color)}
          className={`
            ${swatchSize} rounded-full border-2 transition-all
            ${value === color 
              ? 'border-gray-900 scale-110 shadow-md' 
              : 'border-gray-300 hover:border-gray-400'
            }
          `}
          style={{ backgroundColor: color }}
          aria-label={color}
        />
      ))}
    </div>
  )
}

export default ColorPicker