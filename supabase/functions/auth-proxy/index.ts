import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors'

const API_BASE = 'https://d1-server.idexcy-com.workers.dev/api'

type AuthAction = 'login' | 'register' | 'verify-email'

const json = (body: unknown) =>
  new Response(JSON.stringify(body), {
    status: 200,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    if (req.method !== 'POST') {
      return json({ ok: false, error: 'Method not allowed' })
    }

    const body = await req.json().catch(() => null)
    const action = body?.action as AuthAction | undefined

    if (action !== 'login' && action !== 'register' && action !== 'verify-email') {
      return json({ ok: false, error: 'Invalid auth action' })
    }

    const payload = action === 'register'
      ? { name: body?.name, email: body?.email, password: body?.password }
      : action === 'verify-email'
        ? { email: body?.email, code: body?.code }
        : { email: body?.email, password: body?.password }

    const upstream = await fetch(`${API_BASE}/${action}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })

    const text = await upstream.text()
    let data: any = {}
    try {
      data = text ? JSON.parse(text) : {}
    } catch {
      data = { message: text }
    }

    if (!upstream.ok) {
      return json({
        ok: false,
        error: data?.error || data?.message || `Request failed (${upstream.status})`,
      })
    }

    return json({ ok: true, data })
  } catch (error) {
    return json({ ok: false, error: error instanceof Error ? error.message : 'Authentication failed' })
  }
})