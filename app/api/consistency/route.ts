import { NextResponse } from 'next/server';
import { createClient } from '../../lib/supabase/server';

const TABLE_NAME = 'consistency_logs';

function isValidLogDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

async function readEntry(request: Request) {
  try {
    const body: unknown = await request.json();
    if (
      !body ||
      typeof body !== 'object' ||
      !('log_date' in body) ||
      !('activity' in body) ||
      !isValidLogDate(body.log_date) ||
      typeof body.activity !== 'string'
    ) {
      return { error: 'Provide a valid log_date (YYYY-MM-DD) and activity string.' };
    }

    return { entry: { log_date: body.log_date, activity: body.activity } };
  } catch {
    return { error: 'Invalid JSON request body.' };
  }
}

async function getAuthenticatedClient() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      error: NextResponse.json({ error: 'Authentication required.' }, { status: 401 }),
    };
  }

  return { supabase, user };
}

function updatedAtDate() {
  return new Date().toISOString().slice(0, 10);
}

export async function GET(request: Request) {
  const auth = await getAuthenticatedClient();
  if ('error' in auth) return auth.error;

  const logDate = new URL(request.url).searchParams.get('log_date');
  if (logDate !== null && !isValidLogDate(logDate)) {
    return NextResponse.json(
      { error: 'log_date must be a valid date (YYYY-MM-DD).' },
      { status: 400 }
    );
  }

  let query = auth.supabase
    .from(TABLE_NAME)
    .select('user_id, log_date, activity, updated_at')
    .eq('user_id', auth.user.id);

  if (logDate !== null) query = query.eq('log_date', logDate);

  const { data, error } = await query.order('log_date', { ascending: true });
  if (error) {
    console.error('Failed to fetch consistency logs:', error);
    return NextResponse.json({ error: 'Failed to fetch consistency logs.' }, { status: 500 });
  }

  return NextResponse.json(data ?? [], { status: 200 });
}

export async function POST(request: Request) {
  const auth = await getAuthenticatedClient();
  if ('error' in auth) return auth.error;

  const parsed = await readEntry(request);
  if ('error' in parsed) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  const { data, error } = await auth.supabase
    .from(TABLE_NAME)
    .insert({
      ...parsed.entry,
      user_id: auth.user.id,
      updated_at: updatedAtDate(),
    })
    .select('user_id, log_date, activity, updated_at')
    .single();

  if (error) {
    console.error('Failed to create consistency log:', error);
    return NextResponse.json(
      {
        error:
          error.code === '23505'
            ? 'A consistency log already exists for this date.'
            : 'Failed to create consistency log.',
      },
      { status: error.code === '23505' ? 409 : 500 }
    );
  }

  return NextResponse.json(data, { status: 201 });
}

export async function PUT(request: Request) {
  const auth = await getAuthenticatedClient();
  if ('error' in auth) return auth.error;

  const parsed = await readEntry(request);
  if ('error' in parsed) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  const { data, error } = await auth.supabase
    .from(TABLE_NAME)
    .update({ activity: parsed.entry.activity, updated_at: updatedAtDate() })
    .eq('user_id', auth.user.id)
    .eq('log_date', parsed.entry.log_date)
    .select('user_id, log_date, activity, updated_at')
    .maybeSingle();

  if (error) {
    console.error('Failed to update consistency log:', error);
    return NextResponse.json({ error: 'Failed to update consistency log.' }, { status: 500 });
  }
  if (!data) {
    return NextResponse.json({ error: 'Consistency log not found.' }, { status: 404 });
  }

  return NextResponse.json(data);
}

export async function DELETE(request: Request) {
  const auth = await getAuthenticatedClient();
  if ('error' in auth) return auth.error;

  const logDate = new URL(request.url).searchParams.get('log_date');
  if (!isValidLogDate(logDate)) {
    return NextResponse.json(
      { error: 'Provide a valid log_date query parameter (YYYY-MM-DD).' },
      { status: 400 }
    );
  }

  const { data, error } = await auth.supabase
    .from(TABLE_NAME)
    .delete()
    .eq('user_id', auth.user.id)
    .eq('log_date', logDate)
    .select('log_date')
    .maybeSingle();

  if (error) {
    console.error('Failed to delete consistency log:', error);
    return NextResponse.json({ error: 'Failed to delete consistency log.' }, { status: 500 });
  }
  if (!data) {
    return NextResponse.json({ error: 'Consistency log not found.' }, { status: 404 });
  }

  return new NextResponse(null, { status: 204 });
}
