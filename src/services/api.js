import axios from "axios"

export const createApiClient = ({ apiUrl, apiKey }) => {
  if (!apiUrl) {
    throw new Error("API URL no proporcionada")
  }

  return axios.create({
    baseURL: apiUrl,
    headers: {
      "Content-Type": "application/json",
      "X-API-Key": apiKey ?? "",
    },
    timeout: 15000,
  })
}

export const fetchTemplate = async ({ client, productId }) => {
  if (!client) throw new Error("Cliente API no inicializado")
  if (!productId) throw new Error("product_id no proporcionado")

  const { data } = await client.get(`/api/dental/product/${productId}/template`)
  if (!data?.success) {
    throw new Error(data?.message ?? "No fue posible obtener la plantilla")
  }

  return data
}

export const saveAnnotatedImage = async ({
  client,
  invoiceId,
  lineId,
  imageData,
}) => {
  if (!client) throw new Error("Cliente API no inicializado")
  if (!invoiceId || !lineId) {
    throw new Error("Parámetros de factura incompletos")
  }

  const { data } = await client.post(
    `/api/dental/invoice/${invoiceId}/line/${lineId}/save`,
    { image_data: imageData },
  )

  if (!data?.success) {
    throw new Error(data?.message ?? "No fue posible guardar la plantilla")
  }

  return data
}

