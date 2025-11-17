import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import Editor from "./components/Editor.jsx"
import {
  createApiClient,
  fetchTemplate,
  saveAnnotatedImage,
} from "./services/api.js"

const parseQueryParams = () => {
  const params = new URLSearchParams(window.location.search)
  const apiUrl = params.get("api_url") ?? ""
  const apiKey = params.get("api_key") ?? ""
  const productId = params.get("product_id") ?? ""
  const invoiceId = params.get("invoice_id") ?? ""
  const lineId = params.get("line_id") ?? ""

  return {
    apiUrl,
    apiKey,
    productId,
    invoiceId,
    lineId,
  }
}

function App() {
  const apiConfig = useMemo(() => parseQueryParams(), [])
  const [templateImage, setTemplateImage] = useState("/amazing.png")
  const [productName, setProductName] = useState("Layering Worksheet")
  const [loadingTemplate, setLoadingTemplate] = useState(false)
  const [templateError, setTemplateError] = useState(null)
  const [saving, setSaving] = useState(false)
  const clientRef = useRef(null)

  const hasApiParams = useMemo(
    () =>
      Boolean(
        apiConfig.apiUrl &&
          apiConfig.productId &&
          apiConfig.invoiceId &&
          apiConfig.lineId,
      ),
    [apiConfig.apiUrl, apiConfig.invoiceId, apiConfig.lineId, apiConfig.productId],
  )

  useEffect(() => {
    clientRef.current = null
  }, [apiConfig.apiUrl, apiConfig.apiKey])

  const ensureClient = useCallback(() => {
    if (!apiConfig.apiUrl) return null
    try {
      if (!clientRef.current) {
        clientRef.current = createApiClient({
          apiUrl: apiConfig.apiUrl,
          apiKey: apiConfig.apiKey,
        })
      }
      return clientRef.current
    } catch (error) {
      setTemplateError(error.message)
      clientRef.current = null
      return null
    }
  }, [apiConfig.apiKey, apiConfig.apiUrl])

  useEffect(() => {
    if (!hasApiParams) {
      setProductName("Layering Worksheet")
      setTemplateImage("/amazing.png")
      setLoadingTemplate(false)
      return
    }

    let isMounted = true

    const loadTemplate = async () => {
      const client = ensureClient()
      if (!client) return

      try {
        if (!isMounted) return
        setLoadingTemplate(true)
        setTemplateError(null)
        const data = await fetchTemplate({
          client,
          productId: apiConfig.productId,
        })
        if (!isMounted) return
        setTemplateImage(data?.template_image ?? null)
        setProductName(
          data?.product_name ??
            (apiConfig.productId ? `Producto #${apiConfig.productId}` : ""),
        )
      } catch (error) {
        if (!isMounted) return
        const message =
          error?.response?.data?.message ??
          error?.message ??
          "No fue posible cargar la plantilla."
        setTemplateError(message)
      } finally {
        if (isMounted) {
          setLoadingTemplate(false)
        }
      }
    }

    loadTemplate()

    return () => {
      isMounted = false
    }
  }, [
    apiConfig.productId,
    ensureClient,
    hasApiParams,
  ])

  const handleSave = useCallback(
    async (dataUrl) => {
      if (!dataUrl) return

      if (!hasApiParams) {
        alert("⚠️ Parámetros de Odoo incompletos. Guarda directamente desde la app original.")
        return
      }

      const client = ensureClient()
      if (!client) {
        alert("❌ No se pudo preparar la conexión con Odoo.")
        return
      }

      try {
        setSaving(true)
        const base64 = dataUrl.split(",")[1]
        await saveAnnotatedImage({
          client,
          invoiceId: apiConfig.invoiceId,
          lineId: apiConfig.lineId,
          imageData: base64,
        })
        alert("✅ Guardado exitosamente")
        setTimeout(() => {
          if (window?.close) {
            window.close()
          }
        }, 1000)
      } catch (error) {
        const message =
          error?.response?.data?.message ??
          error?.message ??
          "No fue posible guardar la plantilla."
        alert(`❌ Error al guardar: ${message}`)
      } finally {
        setSaving(false)
      }
    },
    [
      apiConfig.invoiceId,
      apiConfig.lineId,
      ensureClient,
      hasApiParams,
    ],
  )

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      {/* Minimal header - Canva style */}
      <header className="flex-shrink-0 bg-brand-navy text-white shadow-sm">
        <div className="px-4 py-2.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center">
              <svg viewBox="0 0 100 100" className="w-5 h-5" fill="#2e4159">
                <path d="M50,18 L57,45 L84,50 L57,55 L50,82 L43,55 L16,50 L43,45 Z" />
              </svg>
            </div>
            <div>
              <h1 className="text-sm font-semibold">Amazing Prosthetics</h1>
            </div>
          </div>
          <a
            href="tel:809-379-3085"
            className="text-sm hover:text-brand-gold transition-colors hidden sm:block"
          >
            📞 809-379-3085
          </a>
        </div>
      </header>

      {/* Editor takes full remaining height */}
      <div className="flex-1 overflow-hidden">
        <Editor
          templateImage={templateImage}
          productName={productName}
          loading={loadingTemplate}
          error={templateError}
          saving={saving}
          onSave={handleSave}
          reference={apiConfig}
        />
      </div>
    </div>
  )
}

export default App