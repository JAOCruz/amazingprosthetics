import { useCallback, useEffect, useRef, useState } from "react"

const ensureFabric = async () => {
  const fabricModule = await import("fabric")
  const { Canvas, PencilBrush, Rect, Circle, IText, Image } = fabricModule
  return { Canvas, PencilBrush, Rect, Circle, IText, FabricImage: Image }
}

export const useCanvasSize = () => {
  const [size, setSize] = useState({ width: 800, height: 600 })

  useEffect(() => {
    const updateSize = () => {
      const width = window.innerWidth
      if (width < 640) {
        setSize({ width: width - 32, height: (width - 32) * 0.75 })
      } else if (width < 1024) {
        setSize({ width: 700, height: 525 })
      } else {
        setSize({ width: 1100, height: 850 })
      }
    }

    updateSize()
    window.addEventListener("resize", updateSize)
    return () => window.removeEventListener("resize", updateSize)
  }, [])

  return size
}

export const useFabricCanvas = () => {
  const canvasRef = useRef(null)
  const [activeTool, setActiveTool] = useState("pencil")
  const fabricRef = useRef(null)

  const [strokeColor, setStrokeColor] = useState("#2e4159")
  const [strokeWidth, setStrokeWidth] = useState(4)
  const [canUndo, setCanUndo] = useState(false)
  const [canRedo, setCanRedo] = useState(false)

  const canvasInstanceRef = useRef(null)
  const historyRef = useRef({ undoStack: [], redoStack: [] })
  const isRestoringRef = useRef(false)
  const drawingStateRef = useRef({
    isDrawing: false,
    shape: null,
    origin: null,
  })
  const toolRef = useRef("pencil")
  const strokeColorRef = useRef(strokeColor)
  const strokeWidthRef = useRef(strokeWidth)
  const backgroundRef = useRef(null)
  const backgroundImageRef = useRef(null) // Store the actual background image
  const pendingSizeRef = useRef(null)
  const imageLoadedRef = useRef(false)

  const getCanvas = useCallback(() => canvasInstanceRef.current, [])

  // ✅ SIMPLE: Save only the drawings, not the background
  const saveHistory = useCallback(() => {
    const canvas = getCanvas()
    if (!canvas || isRestoringRef.current) return

    const history = historyRef.current
    const snapshot = canvas.toJSON(["selectable", "evented", "strokeUniform"])
    
    history.undoStack.push(snapshot)
    if (history.undoStack.length > 60) {
      history.undoStack.shift()
    }
    history.redoStack = []
    setCanUndo(history.undoStack.length > 1)
    setCanRedo(false)
  }, [getCanvas])

  const loadFromJSON = useCallback(
    async (json) => {
      const canvas = getCanvas()
      if (!canvas) return
      
      isRestoringRef.current = true
      
      // Save the background before loading
      const savedBackground = backgroundImageRef.current
      
      await new Promise((resolve) => {
        canvas.loadFromJSON(json ?? {}, () => {
          // Restore the background after loading
          if (savedBackground) {
            canvas.backgroundImage = savedBackground
          }
          
          // Force immediate render
          canvas.requestRenderAll()
          
          // Wait a tiny bit for render to complete, then force again
          setTimeout(() => {
            canvas.requestRenderAll()
            resolve()
          }, 10)
        })
      })
  
      isRestoringRef.current = false
    },
    [getCanvas],
  )

  const applyBackgroundImage = useCallback(
    async (canvas, source, options = {}) => {
      const { skipResize = false } = options
      if (!canvas || !source) return

      if (!fabricRef.current) return

      try {
        const img = await fabricRef.current.FabricImage.fromURL(source, {
          crossOrigin: "anonymous",
        })

        if (!img) return

        // Resize canvas to fit image on first load
        if (!skipResize && !imageLoadedRef.current) {
          imageLoadedRef.current = true
          
          const maxWidth = 1100
          const maxHeight = 850
          
          const imageAspect = img.width / img.height
          const maxAspect = maxWidth / maxHeight
          
          let newWidth, newHeight
          if (imageAspect > maxAspect) {
            newWidth = maxWidth
            newHeight = maxWidth / imageAspect
          } else {
            newHeight = maxHeight
            newWidth = maxHeight * imageAspect
          }
          
          canvas.setWidth(Math.round(newWidth))
          canvas.setHeight(Math.round(newHeight))
        }

        // Configure and scale the image
        const canvasWidth = canvas.getWidth()
        const canvasHeight = canvas.getHeight()
        const scaleX = canvasWidth / img.width
        const scaleY = canvasHeight / img.height
        const scale = Math.min(scaleX, scaleY)

        img.set({
          selectable: false,
          evented: false,
          originX: "center",
          originY: "center",
          scaleX: scale,
          scaleY: scale,
          left: canvasWidth / 2,
          top: canvasHeight / 2,
        })

        // Store the background image reference
        backgroundImageRef.current = img
        canvas.backgroundImage = img
        canvas.renderAll()
        
        // Initialize history with empty state
        const initialSnapshot = canvas.toJSON(["selectable", "evented", "strokeUniform"])
        historyRef.current = {
          undoStack: [initialSnapshot],
          redoStack: [],
        }
        setCanUndo(false)
        setCanRedo(false)
      } catch (error) {
        console.error("❌ Error loading background image:", error)
      }
    },
    [],
  )

  const initializeCanvas = useCallback(() => {
    if (!canvasRef.current || !fabricRef.current) return null

    const { Canvas, PencilBrush } = fabricRef.current
    const fabricCanvas = new Canvas(canvasRef.current, {
      selection: true,
      preserveObjectStacking: true,
    })

    canvasInstanceRef.current = fabricCanvas
    fabricCanvas.freeDrawingBrush = new PencilBrush(fabricCanvas)
    fabricCanvas.freeDrawingBrush.decimate = 4
    fabricCanvas.freeDrawingBrush.color = strokeColorRef.current
    fabricCanvas.freeDrawingBrush.width = strokeWidthRef.current
    fabricCanvas.isDrawingMode = toolRef.current === "pencil"

    fabricCanvas.on("path:created", ({ path }) => {
      if (path) {
        path.set({
          strokeUniform: true,
          stroke: strokeColorRef.current,
          strokeWidth: strokeWidthRef.current,
          fill: "",
        })
      }
      saveHistory()
    })

    fabricCanvas.on("object:modified", () => {
      saveHistory()
    })

    if (pendingSizeRef.current) {
      const { width, height } = pendingSizeRef.current
      fabricCanvas.setWidth(width)
      fabricCanvas.setHeight(height)
    }

    if (backgroundRef.current) {
      applyBackgroundImage(fabricCanvas, backgroundRef.current.source)
    }

    return fabricCanvas
  }, [applyBackgroundImage, saveHistory])

  useEffect(() => {
    let isMounted = true

    const setup = async () => {
      const fabric = await ensureFabric()
      if (!isMounted) return
      fabricRef.current = fabric
      const fabricCanvas = initializeCanvas()

      return () => {
        if (fabricCanvas) {
          fabricCanvas.dispose()
        }
        canvasInstanceRef.current = null
        historyRef.current = { undoStack: [], redoStack: [] }
      }
    }

    const cleanupPromise = setup()

    return () => {
      isMounted = false
      cleanupPromise.then((cleanup) => cleanup?.())
    }
  }, [initializeCanvas])

  useEffect(() => {
    toolRef.current = activeTool
    const canvas = getCanvas()
    if (!canvas) return

    if (activeTool === "pencil") {
      canvas.isDrawingMode = true
      canvas.defaultCursor = "crosshair"
    } else {
      canvas.isDrawingMode = false
      canvas.defaultCursor =
        activeTool === "select" ? "default" : activeTool === "eraser" ? "not-allowed" : "crosshair"
    }
  }, [activeTool, getCanvas])

  useEffect(() => {
    strokeColorRef.current = strokeColor
    const canvas = getCanvas()
    if (!canvas || !canvas.freeDrawingBrush) return
    canvas.freeDrawingBrush.color = strokeColor
  }, [getCanvas, strokeColor])

  useEffect(() => {
    strokeWidthRef.current = strokeWidth
    const canvas = getCanvas()
    if (!canvas || !canvas.freeDrawingBrush) return
    canvas.freeDrawingBrush.width = strokeWidth
  }, [getCanvas, strokeWidth])

  const undo = useCallback(() => {
    const canvas = getCanvas()
    const history = historyRef.current
    
    if (!canvas || history.undoStack.length <= 1) return
    
    const current = history.undoStack.pop()
    history.redoStack.push(current)
    const previous = history.undoStack[history.undoStack.length - 1]
    
    loadFromJSON(previous)
    setCanUndo(history.undoStack.length > 1)
    setCanRedo(history.redoStack.length > 0)
  }, [getCanvas, loadFromJSON])

  const redo = useCallback(() => {
    const canvas = getCanvas()
    const history = historyRef.current
    if (!canvas || history.redoStack.length === 0) return
    
    const next = history.redoStack.pop()
    history.undoStack.push(next)
    loadFromJSON(next)
    setCanUndo(history.undoStack.length > 1)
    setCanRedo(history.redoStack.length > 0)
  }, [getCanvas, loadFromJSON])

  const deleteSelection = useCallback(() => {
    const canvas = getCanvas()
    if (!canvas) return
    const activeObjects = canvas.getActiveObjects()
    if (!activeObjects.length) return
    activeObjects.forEach((object) => canvas.remove(object))
    canvas.discardActiveObject()
    canvas.requestRenderAll()
    saveHistory()
  }, [getCanvas, saveHistory])

  const clearCanvas = useCallback(() => {
    const canvas = getCanvas()
    if (!canvas) return
    
    const objects = canvas.getObjects()
    if (!objects.length) return
    
    objects.forEach((object) => canvas.remove(object))
    canvas.discardActiveObject()
    canvas.renderAll()
    saveHistory()
  }, [getCanvas, saveHistory])

  const initializeBackground = useCallback(
    (imageSource, size) => {
      if (!imageSource) return

      const canvas = getCanvas()
      const canvasReady = !!canvas

      let formattedSource = imageSource
      if (typeof imageSource === "string") {
        const isBase64 = imageSource.startsWith("data:")
        const isAbsoluteHttp =
          imageSource.startsWith("http://") || imageSource.startsWith("https://")
        if (!isBase64 && !isAbsoluteHttp) {
          if (imageSource.startsWith("/")) {
            formattedSource = new URL(imageSource, window.location.origin).href
          } else {
            formattedSource = `data:image/png;base64,${imageSource}`
          }
        }
      }

      backgroundRef.current = { source: formattedSource, size }

      if (!canvasReady) return

      if (size?.width && size?.height && !imageLoadedRef.current) {
        canvas.setWidth(size.width)
        canvas.setHeight(size.height)
      }

      applyBackgroundImage(canvas, formattedSource)
    },
    [applyBackgroundImage, getCanvas],
  )

  const resizeCanvas = useCallback(
    (width, height) => {
      const canvas = getCanvas()
      pendingSizeRef.current = { width, height }
      if (!canvas) return
      
      if (imageLoadedRef.current) return
      
      canvas.setWidth(width)
      canvas.setHeight(height)
      canvas.renderAll()
    },
    [getCanvas],
  )

  const exportCanvas = useCallback(() => {
    const canvas = getCanvas()
    if (!canvas) return null
    return canvas.toDataURL({
      format: "png",
      quality: 1,
      multiplier: 2,
    })
  }, [getCanvas])

  const handleMouseDown = useCallback(
    (event) => {
      const canvas = getCanvas()
      if (!canvas) return

      const fabric = fabricRef.current
      if (!fabric) return
      const { IText, Rect, Circle } = fabric

      const tool = toolRef.current
      const pointer = canvas.getPointer(event.e)

      if (tool === "select") return

      if (tool === "eraser") {
        if (event.target) {
          canvas.remove(event.target)
          canvas.requestRenderAll()
          saveHistory()
        }
        return
      }

      if (tool === "text") {
        const text = new IText("Texto", {
          left: pointer.x,
          top: pointer.y,
          fill: strokeColorRef.current,
          fontFamily: "Work Sans, sans-serif",
          fontSize: 24,
          editable: true,
          selectable: true,
          backgroundColor: "rgba(255,255,255,0.01)",
        })
        canvas.add(text)
        canvas.setActiveObject(text)
        canvas.requestRenderAll()
        text.enterEditing()
        text.selectAll()
        setTimeout(() => {
          text.hiddenTextarea?.focus()
        }, 0)
        saveHistory()
        return
      }

      if (tool === "rectangle") {
        const rect = new Rect({
          left: pointer.x,
          top: pointer.y,
          width: 0,
          height: 0,
          fill: "rgba(255,255,255,0.01)",
          stroke: strokeColorRef.current,
          strokeWidth: strokeWidthRef.current,
          rx: 8,
          ry: 8,
          selectable: true,
          strokeUniform: true,
        })
        canvas.add(rect)
        drawingStateRef.current = {
          tool,
          isDrawing: true,
          origin: pointer,
          shape: rect,
        }
        return
      }

      if (tool === "circle") {
        const circle = new Circle({
          left: pointer.x,
          top: pointer.y,
          radius: 1,
          fill: "rgba(255,255,255,0.01)",
          stroke: strokeColorRef.current,
          strokeWidth: strokeWidthRef.current,
          originX: "center",
          originY: "center",
          selectable: true,
          strokeUniform: true,
        })
        canvas.add(circle)
        drawingStateRef.current = {
          tool,
          isDrawing: true,
          origin: pointer,
          shape: circle,
        }
        return
      }
    },
    [getCanvas, saveHistory],
  )

  const handleMouseMove = useCallback(
    (event) => {
      const canvas = getCanvas()
      if (!canvas) return

      const state = drawingStateRef.current
      if (!state.isDrawing) return

      const pointer = canvas.getPointer(event.e)

      if (state.tool === "rectangle" && state.shape) {
        const { origin, shape } = state
        const width = pointer.x - origin.x
        const height = pointer.y - origin.y
        shape.set({
          left: width < 0 ? pointer.x : origin.x,
          top: height < 0 ? pointer.y : origin.y,
          width: Math.abs(width),
          height: Math.abs(height),
        })
        shape.setCoords()
        canvas.requestRenderAll()
      }

      if (state.tool === "circle" && state.shape) {
        const { origin, shape } = state
        const radius = Math.max(
          Math.abs(pointer.x - origin.x),
          Math.abs(pointer.y - origin.y),
        ) / 2
        shape.set({
          radius,
          left: origin.x + (pointer.x - origin.x) / 2,
          top: origin.y + (pointer.y - origin.y) / 2,
        })
        shape.setCoords()
        canvas.requestRenderAll()
      }
    },
    [getCanvas],
  )

  const handleMouseUp = useCallback(() => {
    const canvas = getCanvas()
    if (!canvas) return

    const state = drawingStateRef.current
    if (!state.isDrawing) return

    if (state.tool === "rectangle" || state.tool === "circle") {
      const { shape } = state
      if (shape) {
        const tooSmall =
          shape.width < 10 && (shape.radius ? shape.radius < 5 : shape.height < 10)
        if (tooSmall) {
          canvas.remove(shape)
          canvas.requestRenderAll()
        } else {
          shape.set({ selectable: true, evented: true })
          saveHistory()
        }
      }
    }

    drawingStateRef.current = {
      isDrawing: false,
      shape: null,
      origin: null,
    }
  }, [getCanvas, saveHistory])

  useEffect(() => {
    const canvas = getCanvas()
    if (!canvas) return

    canvas.on("mouse:down", handleMouseDown)
    canvas.on("mouse:move", handleMouseMove)
    canvas.on("mouse:up", handleMouseUp)

    return () => {
      canvas.off("mouse:down", handleMouseDown)
      canvas.off("mouse:move", handleMouseMove)
      canvas.off("mouse:up", handleMouseUp)
    }
  }, [getCanvas, handleMouseDown, handleMouseMove, handleMouseUp])

  return {
    canvasRef,
    activeTool,
    setTool: setActiveTool,
    strokeColor,
    setStrokeColor,
    strokeWidth,
    setStrokeWidth,
    canUndo,
    canRedo,
    undo,
    redo,
    deleteSelection,
    clearCanvas,
    initializeBackground,
    resizeCanvas,
    exportCanvas,
  }
}