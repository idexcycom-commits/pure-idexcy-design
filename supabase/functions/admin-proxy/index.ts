import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors'

const API_BASE = 'https://d1-server.idexcy-com.workers.dev/api/admin'
const ALLOWED = new Set(['users', 'products', 'orders'])

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })

  try {
    const url = new URL(req.url)
    const resource = url.searchParams.get('resource') ?? ''
    if (!ALLOWED.has(resource)) {
      return new Response(JSON.stringify({ ok: false, error: 'Invalid resource' }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    let target = `${API_BASE}/${resource}`
    let init: RequestInit = { method: 'GET', headers: { 'Content-Type': 'application/json' } }

    if (req.method === 'PUT' || req.method === 'PATCH' || req.method === 'POST') {
      const id = url.searchParams.get('id')
      const body = await req.json().catch(() => ({}))
      const status = (body as any)?.order_status
      const VALID = ['Received', 'In Transit', 'Delivered', 'Unable to Reach']
      if (!id || resource !== 'orders' || !VALID.includes(status)) {
        return new Response(JSON.stringify({ ok: false, error: 'Invalid id or order_status' }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }
      target = `${API_BASE}/orders/${encodeURIComponent(id)}/status`
      init = {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ order_status: status }),
      }
    }

    const upstream = await fetch(target, init)
    const text = await upstream.text()
    let data: any = {}
    try { data = text ? JSON.parse(text) : {} } catch { data = { message: text } }

    if (!upstream.ok) {
      return new Response(JSON.stringify({ ok: false, error: data?.error || data?.message || `Request failed (${upstream.status})` }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }
    return new Response(JSON.stringify({ ok: true, data }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (e) {
    return new Response(JSON.stringify({ ok: false, error: e instanceof Error ? e.message : 'Proxy error' }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
