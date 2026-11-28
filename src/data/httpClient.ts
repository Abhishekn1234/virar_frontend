const API = import.meta.env.VITE_API_URL || '/api'

export async function httpRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('virar-token')
  const isFormData = options.body instanceof FormData
  const response = await fetch(`${API}${path}`, {
    ...options,
    headers: {
      ...(!isFormData ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(data.message || `Request failed (${response.status})`)
  return data as T
}

export function resolveImageUrl(image: string): string {
  if (
    image.startsWith('http://')
    || image.startsWith('https://')
    || image.startsWith('data:')
    || image.startsWith('blob:')
    || image.startsWith('//')
  ) return image
  const apiOrigin = new URL(API, window.location.origin).origin
  return new URL(image, `${apiOrigin}/`).toString()
}
