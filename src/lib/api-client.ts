import { env, isApiConfigured } from '../config/env'

export type ApiErrorKind =
  | 'not_configured'
  | 'network'
  | 'http'
  | 'parse'
  | 'unknown'

export class ApiError extends Error {
  readonly kind: ApiErrorKind
  readonly status?: number
  readonly code?: string

  constructor(
    message: string,
    kind: ApiErrorKind,
    options?: { status?: number; code?: string },
  ) {
    super(message)
    this.name = 'ApiError'
    this.kind = kind
    this.status = options?.status
    this.code = options?.code
  }
}

export function normalizeApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error
  if (error instanceof TypeError) {
    return new ApiError(
      'Unable to reach the festival server. Please check your connection and try again.',
      'network',
    )
  }
  if (error instanceof Error) {
    return new ApiError(error.message, 'unknown')
  }
  return new ApiError('An unexpected error occurred.', 'unknown')
}

export interface RequestOptions extends Omit<RequestInit, 'body'> {
  params?: Record<string, string | number | boolean | undefined | null>
  body?: unknown
}

function buildUrl(
  path: string,
  params?: Record<string, string | number | boolean | undefined | null>,
): string {
  const base = env.VITE_API_BASE_URL.replace(/\/+$/, '')
  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  const url = new URL(`${base}${normalizedPath}`, window.location.origin)

  if (params) {
    for (const [key, val] of Object.entries(params)) {
      if (val !== undefined && val !== null && val !== '') {
        url.searchParams.set(key, String(val))
      }
    }
  }

  return base ? url.toString() : `${normalizedPath}${url.search}`
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  if (!isApiConfigured) {
    throw new ApiError(
      'Backend API base URL (VITE_API_BASE_URL) is not configured yet. Connect the backend endpoint to load live festival data.',
      'not_configured',
    )
  }

  const { params, body, headers, ...init } = options
  const url = buildUrl(path, params)

  let response: Response
  try {
    response = await fetch(url, {
      ...init,
      headers: {
        Accept: 'application/json',
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...headers,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
  } catch (err) {
    throw normalizeApiError(err)
  }

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`
    let code: string | undefined

    try {
      const payload = (await response.json()) as {
        message?: string
        error?: string
        code?: string
      }
      if (payload.message) message = payload.message
      else if (payload.error) message = payload.error
      code = payload.code
    } catch {
      // Keep default status message when error body is not JSON
    }

    throw new ApiError(message, 'http', { status: response.status, code })
  }

  if (response.status === 204) {
    return undefined as T
  }

  try {
    return (await response.json()) as T
  } catch {
    throw new ApiError('Received an invalid response from the server.', 'parse')
  }
}

export async function apiDownloadBlob(
  path: string,
  params?: Record<string, string | number | boolean | undefined | null>,
): Promise<Blob> {
  if (!isApiConfigured) {
    throw new ApiError(
      'Backend API base URL (VITE_API_BASE_URL) is not configured yet.',
      'not_configured',
    )
  }

  const url = buildUrl(path, params)
  const response = await fetch(url, {
    headers: { Accept: 'text/csv, application/octet-stream, */*' },
  })

  if (!response.ok) {
    throw new ApiError(
      `Download failed with status ${response.status}`,
      'http',
      { status: response.status },
    )
  }

  return response.blob()
}
