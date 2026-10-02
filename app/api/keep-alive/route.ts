export async function GET() {
  try {
    const res = await fetch('https://chopchop-api-t158.onrender.com/health', { cache: 'no-store' });
    const data = await res.json();
    return Response.json({ status: 'ok', render: data });
  } catch (error: any) {
    return Response.json({ status: 'error', message: error.message }, { status: 500 });
  }
}
