import 'server-only'
import { SignJWT, jwtVerify } from 'jose'
import { cookies } from 'next/headers'

const key = new TextEncoder().encode(process.env.JWT_SECRET || 'default_secret_key_change_me_in_prod')

export type SessionPayload = {
    userId: string
    email: string
    role: 'MEMBER' | 'TEAM_LEADER' | 'MANAGER' | 'SUPER_ADMIN'
    department?: string
    name: string
    expires: Date
}

export async function encrypt(payload: any) {
    return await new SignJWT(payload)
        .setProtectedHeader({ alg: 'HS256' })
        .setIssuedAt()
        .setExpirationTime('24h')
        .sign(key)
}

export async function decrypt(input: string): Promise<any> {
    try {
        const { payload } = await jwtVerify(input, key, {
            algorithms: ['HS256'],
        })
        return payload
    } catch (error) {
        return null
    }
}

export async function login(userData: Omit<SessionPayload, 'expires'>) {
    // Create the session
    const expires = new Date(Date.now() + 24 * 60 * 60 * 1000)
    const session = await encrypt({ ...userData, expires })

    // Save the session in a cookie
    const cookieStore = await cookies()
    cookieStore.set('session', session, { expires, httpOnly: true, sameSite: 'lax', path: '/' })
}

export async function logout() {
    const cookieStore = await cookies()
    cookieStore.delete('session')
}

export async function getSession(): Promise<SessionPayload | null> {
    const cookieStore = await cookies()
    const session = cookieStore.get('session')?.value
    if (!session) return null
    return await decrypt(session)
}
