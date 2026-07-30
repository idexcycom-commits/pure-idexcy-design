import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors'

const API_URL = 'https://d1-server.idexcy-com.workers.dev/api/orders'

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })

  try {
    if (req.method === 'GET') {
      const url = new URL(req.url)
      const userId = url.searchParams.get('userId')
      const orderId = url.searchParams.get('orderId')
      const target = orderId
        ? `${API_URL}/${encodeURIComponent(orderId)}`
        : userId
        ? `${API_URL}?userId=${encodeURIComponent(userId)}`
        : API_URL
      const upstream = await fetch(target)
      const text = await upstream.text()
      let data: any = {}
      try { data = text ? JSON.parse(text) : {} } catch { data = { message: text } }
      if (!upstream.ok) {
        return new Response(JSON.stringify({ ok: false, error: data?.error || data?.message || `Request failed (${upstream.status})`, data }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }
      return new Response(JSON.stringify({ ok: true, data }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const body = await req.json()
    const upstream = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    const text = await upstream.text()
    let data: any = {}
    try { data = text ? JSON.parse(text) : {} } catch { data = { message: text } }

    if (!upstream.ok) {
      return new Response(JSON.stringify({ ok: false, error: data?.error || data?.message || `Request failed (${upstream.status})`, data }), {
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
