import supabase from '@/lib/supabase'
import { NextResponse } from 'next/server'

export async function GET() {
    try {
        const { data, error } = await supabase.from('users').select('*').limit(1)
        if (error) throw error

        let user = data && data.length > 0 ? data[0] : null
        if (!user) {
            const insert = await supabase.from('users').insert({ email: 'demo@propdf.com', name: 'Demo Teacher', role: 'TEACHER' }).select().single()
            if (insert.error) throw insert.error
            user = insert.data
        }
        return NextResponse.json(user)
    } catch (error) {
        console.error(error)
        return NextResponse.json({ error: 'Failed to fetch settings' }, { status: 500 })
    }
}

export async function PATCH(req: Request) {
    try {
        const body = await req.json()
        const { data: found, error: findErr } = await supabase.from('users').select('*').limit(1)
        if (findErr) throw findErr
        const user = found && found.length > 0 ? found[0] : null
        if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })

        const { data: updated, error: updateErr } = await supabase.from('users').update({ name: body.name, email: body.email }).eq('id', user.id).select().single()
        if (updateErr) throw updateErr
        return NextResponse.json(updated)
    } catch (error) {
        console.error(error)
        return NextResponse.json({ error: 'Failed to update settings' }, { status: 500 })
    }
}
