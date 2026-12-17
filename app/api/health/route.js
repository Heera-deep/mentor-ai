import { NextResponse, connection } from 'next/server';
import { isElevenLabsConfigured } from '@/lib/elevenlabs/server';

export async function GET() {
  await connection();
  const supabaseConfigured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  );
  const adminConfigured = Boolean(
    process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY
  );

  return NextResponse.json({
    ok: true,
    supabaseConfigured,
    elevenlabsConfigured: isElevenLabsConfigured(),
    webhookSecretConfigured: Boolean(process.env.ELEVENLABS_WEBHOOK_SECRET),
    adminConfigured,
  });
}