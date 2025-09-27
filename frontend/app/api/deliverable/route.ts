export const runtime = 'nodejs';

export async function POST(req: Request) {
  try {
    const inForm = await req.formData();
    const files = inForm.getAll('files'); // client should send one or more <input name="files" />
    if (!files.length) return new Response(JSON.stringify({ error: 'no files' }), { status: 400 });

    const outForm = new FormData();
    for (const f of files) {
      // forward each file under the expected "file" field name
      outForm.append('file', f as File);
    }

    // Optional: also forward a manifest as JSON
    const manifest = inForm.get('manifest');
    if (manifest) {
      outForm.append('file', new Blob([manifest as string], { type: 'application/json' }), 'deliverable.json');
    }

    const res = await fetch('https://upload.lighthouse.storage/api/v0/add', {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.LIGHTHOUSE_API_KEY}` },
      body: outForm,
    });

    if (!res.ok) {
      const text = await res.text();
      return new Response(JSON.stringify({ error: text }), { status: 500 });
    }

    const out = await res.json(); // { data: { Hash: <CID> } } for the root
    return Response.json({ cid: out.data.Hash });
  } catch (e: any) {
    return new Response(JSON.stringify({ error: e?.message || 'upload failed' }), { status: 500 });
  }
}
