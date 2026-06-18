import { NextRequest, NextResponse } from 'next/server';
import {
  findUserByUsername, validatePassword,
  logLoginAttempt, countRecentAttempts, ensureAdminExists,
} from '@/lib/db';
import { setSessionCookie } from '@/lib/auth';
import { MOCK_ENABLED } from '@/lib/mock-data';

export async function POST(request: NextRequest) {
  try {
    await ensureAdminExists();

    const { username, password } = await request.json();

    if (!username || !password) {
      return NextResponse.json({ error: 'Credenciales requeridas.' }, { status: 400 });
    }

    // Rate limiting: max 5 attempts per 15 min
    const attempts = await countRecentAttempts(username);
    if (attempts >= 5) {
      return NextResponse.json(
        { error: 'Demasiados intentos. Espera 15 minutos.' },
        { status: 429 }
      );
    }

    const user = await findUserByUsername(username);

    // En modo demo (sin Supabase) no hay password real que validar.
    const passwordOk = MOCK_ENABLED ? !!user : user && (await validatePassword(password, user.password));

    if (!user || !passwordOk) {
      await logLoginAttempt(username);
      return NextResponse.json({ error: 'Usuario o contraseña incorrectos.' }, { status: 401 });
    }

    if (!user.activo) {
      return NextResponse.json({ error: 'Cuenta desactivada.' }, { status: 403 });
    }

    await setSessionCookie({
      id: user.id,
      username: user.username,
      role: user.role,
      activo: user.activo,
    });

    return NextResponse.json({
      message: 'Sesión iniciada.',
      user: { id: user.id, username: user.username, role: user.role },
    });
  } catch (err) {
    console.error('[POST /api/auth/login]', err);
    return NextResponse.json({ error: 'Error interno.' }, { status: 500 });
  }
}
