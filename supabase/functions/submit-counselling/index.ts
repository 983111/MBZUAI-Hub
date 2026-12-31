import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

function toBase64(bytes: Uint8Array) {
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (request.method !== 'POST') return json({ error: 'Method not allowed.' }, 405);

  try {
    const authorization = request.headers.get('Authorization') || '';
    const jwt = authorization.replace(/^Bearer\s+/i, '');
    if (!jwt) return json({ error: 'Google sign-in is required.' }, 401);

    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY');
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    const scriptUrl = Deno.env.get('GOOGLE_APPS_SCRIPT_URL');
    const webhookSecret = Deno.env.get('GOOGLE_APPS_SCRIPT_SECRET');
    if (!supabaseUrl || !anonKey || !serviceKey || !scriptUrl || !webhookSecret) {
      return json({ error: 'The counselling email service is not configured.' }, 503);
    }

    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: `Bearer ${jwt}` } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: { user }, error: userError } = await userClient.auth.getUser();
    if (userError || !user) return json({ error: 'Your sign-in session is invalid. Please sign in again.' }, 401);

    const body = await request.json();
    const requestId = typeof body.request_id === 'string' ? body.request_id : '';
    if (!requestId) return json({ error: 'A request ID is required.' }, 400);

    const admin = createClient(supabaseUrl, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: record, error: recordError } = await admin
      .from('counselling_requests')
      .select('id, applicant_id, submission_type, full_name, email, category, message, target_intake, achievements, extracurriculars, statement_of_purpose, cv_path, consent_reviewers, created_at')
      .eq('id', requestId)
      .eq('applicant_id', user.id)
      .single();

    if (recordError || !record) return json({ error: 'The request could not be found for this account.' }, 404);
    if (record.submission_type === 'review' && (!record.consent_reviewers || !record.cv_path || !record.statement_of_purpose)) {
      return json({ error: 'The application review is missing required consent or documents.' }, 400);
    }

    let attachment: { filename: string; mimeType: string; content: string } | null = null;
    if (record.cv_path) {
      if (!record.cv_path.startsWith(user.id + '/')) return json({ error: 'Invalid private file path.' }, 403);
      const { data: file, error: fileError } = await admin.storage.from('private-applications').download(record.cv_path);
      if (fileError || !file) return json({ error: 'The private CV could not be retrieved.' }, 500);
      const bytes = new Uint8Array(await file.arrayBuffer());
      if (bytes.byteLength > 10 * 1024 * 1024) return json({ error: 'The CV exceeds the 10 MB limit.' }, 413);
      attachment = {
        filename: record.cv_path.split('/').pop() || 'applicant-cv',
        mimeType: file.type || 'application/octet-stream',
        content: toBase64(bytes),
      };
    }

    const emailPayload = {
      secret: webhookSecret,
      to: 'think42ailabs@gmail.com',
      requestId: record.id,
      submissionType: record.submission_type,
      submittedAt: record.created_at,
      applicantName: record.full_name || 'Not provided',
      applicantEmail: record.email || user.email || 'Not provided',
      topic: record.category,
      message: record.message || '',
      targetIntake: record.target_intake || '',
      achievements: record.achievements || '',
      extracurriculars: record.extracurriculars || '',
      statementOfPurpose: record.statement_of_purpose || '',
      attachment,
    };

    const mailResponse = await fetch(scriptUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(emailPayload),
      redirect: 'follow',
    });
    const mailText = await mailResponse.text();
    if (!mailResponse.ok || !mailText.includes('MAIL_SENT')) {
      return json({ error: 'Your request was saved securely, but the email notification failed. Contact the site team with your submission ID.', request_id: record.id }, 502);
    }

    return json({ success: true, request_id: record.id });
  } catch (_error) {
    return json({ error: 'The request could not be processed. Please try again or contact the site team.' }, 500);
  }
});
