import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = process.env.SUPABASE_URL || ''
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY || ''

if (!SUPABASE_URL || !SUPABASE_KEY) {
  console.warn('Supabase env vars are not set: SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY/SUPABASE_ANON_KEY')
}

function makeErrorRes(msg: string) {
  return async () => ({ data: null, error: { message: msg } })
}

function createStub(msg = 'Supabase not configured') {
  const res = async () => ({ data: null, error: { message: msg } })

  const makeChainable = () => {
    const obj: any = {}
    obj.eq = (_k: string, _v: any) => obj
    obj.limit = async (_n?: number) => ({ data: [], error: null })
    obj.single = async () => ({ data: null, error: null })
    obj.match = (_m: any) => obj
    obj.order = (_a: any, _b?: any) => obj
    obj.select = (..._args: any[]) => obj
    return obj
  }

  const fromStub = (_table: string) => ({
    select: (..._args: any[]) => makeChainable(),
    insert: async (payload: any) => {
      const nowId = `local-${Date.now()}`
      if (Array.isArray(payload)) {
        return { data: payload.map((p, i) => ({ id: `${nowId}-${i}`, ...p })), error: null }
      }
      return { data: { id: nowId, ...payload }, error: null }
    },
    update: async (payload: any) => ({ data: [{ ...payload }], error: null }),
    delete: async (_payload: any) => ({ data: null, error: null }),
    upsert: async (payload: any) => ({ data: payload, error: null }),
  })

  const storageFrom = (_: string) => ({ download: res, upload: res, list: res, remove: res, createSignedUrl: async () => ({ data: { signedUrl: null }, error: null }) })

  return {
    from: fromStub,
    rpc: async () => ({ data: null, error: { message: msg } }),
    storage: { from: storageFrom },
    auth: {
      signInWithPassword: res,
      signUp: res,
      getUser: res,
      getSession: res,
    },
  } as any
}

const supabase = (SUPABASE_URL && SUPABASE_KEY)
  ? createClient(SUPABASE_URL, SUPABASE_KEY)
  : createStub('Supabase env missing: set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY or SUPABASE_ANON_KEY')

export default supabase

export async function getStudentByQr(qr: string) {
  if (!qr) return null
  try {
    // try common column names: qr, qr_code, device_id
    const cols = ['qr', 'qr_code', 'device_id']
    for (const c of cols) {
      // @ts-ignore
      const res = await supabase.from('students').select('id, name, student_no, email').eq(c, qr).maybeSingle()
      if (res && (res.data || res.error === null) && res.data) return res.data
    }
    // fallback: try matching against metadata JSON field if present
    const res2: any = await supabase.from('students').select('id, name, student_no, email').ilike('metadata', `%${qr}%`).limit(1)
    if (res2 && res2.data && res2.data.length) return res2.data[0]
  } catch (err) {
    console.warn('getStudentByQr error', err)
  }
  return null
}
