import type { APIRoute } from 'astro';
import { z } from 'zod';

export const prerender = false;

const schema = z.object({
  name: z.string().min(1).max(120),
  email: z.string().email().max(200),
  subject: z.string().max(200).optional().default(''),
  message: z.string().min(1).max(5000),
  lang: z.enum(['da', 'en']).optional().default('da'),
  company: z.string().max(0).optional().default(''), // honeypot — must be empty
});

export const POST: APIRoute = async ({ request }) => {
  const contentType = request.headers.get('content-type') ?? '';
  let raw: Record<string, unknown> = {};
  if (contentType.includes('application/json')) {
    raw = await request.json();
  } else {
    const form = await request.formData();
    raw = Object.fromEntries(form.entries());
  }

  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    return new Response(JSON.stringify({ ok: false, error: 'invalid' }), {
      status: 400,
      headers: { 'content-type': 'application/json' },
    });
  }
  const data = parsed.data;
  if (data.company) {
    return new Response(JSON.stringify({ ok: true }), { status: 200 });
  }

  const apiKey = import.meta.env.RESEND_API_KEY;
  const to = import.meta.env.CONTACT_TO_EMAIL;
  const from = import.meta.env.CONTACT_FROM_EMAIL || 'noreply@example.com';

  if (!apiKey || !to) {
    console.log('[contact] (no RESEND_API_KEY/CONTACT_TO_EMAIL configured) submission:', data);
    return new Response(JSON.stringify({ ok: true, delivered: false }), {
      status: 200,
      headers: { 'content-type': 'application/json' },
    });
  }

  const subject = data.subject ? `[Web] ${data.subject}` : `[Web] New message from ${data.name}`;
  const text = `From: ${data.name} <${data.email}>\nLanguage: ${data.lang}\n\n${data.message}`;

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: data.email,
        subject,
        text,
      }),
    });
    if (!res.ok) {
      const body = await res.text();
      console.error('[contact] resend error', res.status, body);
      return new Response(JSON.stringify({ ok: false, error: 'send_failed' }), {
        status: 502,
        headers: { 'content-type': 'application/json' },
      });
    }
  } catch (err) {
    console.error('[contact] fetch error', err);
    return new Response(JSON.stringify({ ok: false, error: 'send_failed' }), {
      status: 502,
      headers: { 'content-type': 'application/json' },
    });
  }

  return new Response(JSON.stringify({ ok: true, delivered: true }), {
    status: 200,
    headers: { 'content-type': 'application/json' },
  });
};
