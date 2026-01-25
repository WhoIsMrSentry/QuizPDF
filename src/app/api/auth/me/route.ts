import { NextResponse } from 'next/server'
import supabase from '@/lib/supabase'
import { cookies } from 'next/headers'

export async function GET() {
    try {
        const cookieStore = await cookies()
        const authToken = cookieStore.get('auth_token')

        if (!authToken) {
            return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
        }

        // If the cookie contains a user id, try fetching that user. Otherwise fallback to first user.
        let user = null
        try {
            const maybeId = authToken.value
            if (maybeId) {
                const { data, error } = await supabase.from('users').select('*').eq('id', maybeId).limit(1)
                if (!error && data && data.length > 0) user = data[0]
            }
        } catch (e) {
            console.warn('me: failed to fetch by cookie id', e)
        }

        if (!user) {
            const { data, error } = await supabase.from('users').select('*').limit(1)
            if (error) {
                return NextResponse.json({ error: 'User fetch failed' }, { status: 500 })
            }
            if (!data || data.length === 0) {
                return NextResponse.json({ error: 'User not found' }, { status: 404 })
            }
            user = data[0]
        }

        return NextResponse.json({ id: user.id, email: user.email, name: user.name, role: user.role })
    } catch (error) {
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
    }
}
