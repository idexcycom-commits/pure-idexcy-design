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

    const upstream = await fetch(`${API_BASE}/${resource}`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
    })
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
