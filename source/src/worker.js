import { api } from './api.js'
import { page } from './page.js'
export default {
  async fetch(request, env) {
    let url = new URL(request.url)
    if (!url.pathname.startsWith('/api/')) return page(url)
    if (Number(request.headers.get('Content-Length')) > 200000)
      return Response.json({ error: 'Request too large.' }, { status: 413 })
    try {
      return await api(request, env)
    } catch {
      return Response.json(
        { error: 'Service unavailable. Please try again.' },
        { status: 503 },
      )
    }
  },
}
