import nodemailer from 'nodemailer';

export interface ContactPayload {
  name?: unknown;
  fullName?: unknown;
  email?: unknown;
  subject?: unknown;
  message?: unknown;
  website?: unknown;
  formStartedAt?: unknown;
}

export interface ContactServiceResult {
  ok: boolean;
  status: number;
  code?: string;
  message: string;
  fieldErrors?: Partial<Record<'fullName' | 'email' | 'subject' | 'message', string>>;
  retryAfterSeconds?: number;
}

export interface EmailDiagnostics {
  configured: boolean;
  provider: 'gmail' | 'custom-smtp' | 'unconfigured';
  smtpHost: string;
  smtpPort: number;
  receiverEmail: string;
  missingVars: string[];
}

const DEFAULT_RECEIVER_EMAIL = 'amankumarroy548@gmail.com';
const EMAIL_PATTERN =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+$/;

const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 5;
const MAX_TRACKED_IPS = 2000;
const MIN_FORM_FILL_MS = 600;

const rateLimitStore = new Map<string, number[]>();

function stripHeaderControls(value: string): string {
  return value.replace(/[\r\n\0]+/g, ' ').trim();
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function checkRateLimit(clientIp: string): { allowed: boolean; retryAfterSeconds: number } {
  const now = Date.now();
  const key = clientIp || 'unknown';

  if (rateLimitStore.size > MAX_TRACKED_IPS) {
    for (const [ip, timestamps] of rateLimitStore.entries()) {
      const fresh = timestamps.filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
      if (fresh.length === 0) {
        rateLimitStore.delete(ip);
      } else {
        rateLimitStore.set(ip, fresh);
      }
    }
  }

  const existing = rateLimitStore.get(key) ?? [];
  const recent = existing.filter((timestamp) => now - timestamp < RATE_LIMIT_WINDOW_MS);

  if (recent.length >= RATE_LIMIT_MAX_REQUESTS) {
    const oldest = recent[0] ?? now;
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((RATE_LIMIT_WINDOW_MS - (now - oldest)) / 1000)
    );
    rateLimitStore.set(key, recent);
    return { allowed: false, retryAfterSeconds };
  }

  recent.push(now);
  rateLimitStore.set(key, recent);
  return { allowed: true, retryAfterSeconds: 0 };
}

function isPlaceholderCredential(value: string | undefined): boolean {
  if (!value) return true;
  const trimmed = value.trim();
  if (!trimmed) return true;
  const lower = trimmed.toLowerCase();
  return (
    lower.startsWith('my_') ||
    lower.startsWith('your_') ||
    lower === 'changeme' ||
    lower === 'replace_me'
  );
}

function resolveEnvConfig() {
  const rawUser = (process.env.EMAIL_USER ?? process.env.SMTP_USER)?.trim();
  const rawPass = (process.env.EMAIL_PASS ?? process.env.SMTP_PASS)?.trim();
  const smtpHost = process.env.SMTP_HOST?.trim() || '';
  const smtpPortRaw = process.env.SMTP_PORT?.trim();
  const smtpSecureRaw = process.env.SMTP_SECURE?.trim();

  const receiverCandidate = process.env.RECEIVER_EMAIL?.trim();
  const receiverEmail =
    receiverCandidate && EMAIL_PATTERN.test(receiverCandidate)
      ? receiverCandidate
      : DEFAULT_RECEIVER_EMAIL;

  const missingVars: string[] = [];
  if (isPlaceholderCredential(rawUser)) missingVars.push('EMAIL_USER');
  if (isPlaceholderCredential(rawPass)) missingVars.push('EMAIL_PASS');

  const isGmail = !smtpHost || smtpHost.toLowerCase().includes('gmail');
  const host = smtpHost || 'smtp.gmail.com';
  const parsedPort = smtpPortRaw ? Number(smtpPortRaw) : isGmail ? 465 : 587;
  const port = Number.isFinite(parsedPort) && parsedPort > 0 ? parsedPort : 587;
  const secure =
    smtpSecureRaw !== undefined && smtpSecureRaw !== ''
      ? smtpSecureRaw.toLowerCase() === 'true'
      : port === 465;

  // Google displays 16-character App Passwords with spaces ("xxxx xxxx xxxx xxxx").
  // Normalize whitespace for Gmail SMTP so pasted App Passwords authenticate reliably.
  const normalizedPass =
    rawPass && isGmail ? rawPass.replace(/\s+/g, '') : rawPass ?? '';

  return {
    emailUser: rawUser ?? '',
    emailPass: normalizedPass,
    host,
    port,
    secure,
    isGmail,
    receiverEmail,
    missingVars,
  };
}

export function getEmailDiagnostics(): EmailDiagnostics {
  const cfg = resolveEnvConfig();
  return {
    configured: cfg.missingVars.length === 0,
    provider:
      cfg.missingVars.length > 0
        ? 'unconfigured'
        : cfg.isGmail
          ? 'gmail'
          : 'custom-smtp',
    smtpHost: cfg.host,
    smtpPort: cfg.port,
    receiverEmail: cfg.receiverEmail,
    missingVars: cfg.missingVars,
  };
}

export function logEmailStartupDiagnostics(): void {
  const diag = getEmailDiagnostics();
  if (!diag.configured) {
    console.warn(
      `[contact-api] SMTP email delivery is NOT configured. Missing environment variable(s): ${diag.missingVars.join(
        ', '
      )}. Target receiver: ${diag.receiverEmail}.`
    );
  } else {
    console.info(
      `[contact-api] SMTP config detected (${diag.provider} via ${diag.smtpHost}:${diag.smtpPort} -> ${diag.receiverEmail}). Running SMTP verification...`
    );
  }
}

export async function verifySmtpStartupConnection(): Promise<boolean> {
  logEmailStartupDiagnostics();
  const { cfg, transporter } = createSmtpTransporter();
  if (!transporter) {
    return false;
  }

  try {
    await transporter.verify();
    console.info(
      `[contact-api] SMTP verification succeeded (${cfg.host}:${cfg.port}, secure=${cfg.secure}, receiver=${cfg.receiverEmail}).`
    );
    return true;
  } catch (err) {
    const smtpErr = err as Error & { code?: string; responseCode?: number };
    console.error('[contact-api] Startup SMTP verification failed.', {
      errorCode: smtpErr?.code ?? 'UNKNOWN',
      responseCode: smtpErr?.responseCode ?? null,
      message: smtpErr?.message ?? 'Unknown SMTP verification error',
      smtpHost: cfg.host,
      smtpPort: cfg.port,
      secure: cfg.secure,
    });
    return false;
  }
}

function createSmtpTransporter() {
  const cfg = resolveEnvConfig();

  if (cfg.missingVars.length > 0) {
    return { cfg, transporter: null };
  }

  const transporter = nodemailer.createTransport({
    host: cfg.host,
    port: cfg.port,
    secure: cfg.secure,
    requireTLS: !cfg.secure && cfg.port === 587,
    auth: {
      user: cfg.emailUser,
      pass: cfg.emailPass,
    },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
  });

  return { cfg, transporter };
}

export async function handleContactSubmission(
  rawBody: unknown,
  clientIp: string
): Promise<ContactServiceResult> {
  if (!rawBody || typeof rawBody !== 'object' || Array.isArray(rawBody)) {
    return {
      ok: false,
      status: 400,
      code: 'INVALID_PAYLOAD',
      message: 'Invalid request format. Please check your entries and try again.',
    };
  }

  const body = rawBody as ContactPayload;

  // Honeypot spam protection: reject automated bots filling hidden field
  if (typeof body.website === 'string' && body.website.trim().length > 0) {
    console.warn('[contact-api] Blocked submission: honeypot field populated.');
    return {
      ok: false,
      status: 400,
      code: 'SPAM_DETECTED',
      message: 'Unable to process this submission. Please try again.',
    };
  }

  // Timing-based spam protection: reject instantaneous automated posts
  if (typeof body.formStartedAt === 'number' && Number.isFinite(body.formStartedAt)) {
    const elapsed = Date.now() - body.formStartedAt;
    if (elapsed >= 0 && elapsed < MIN_FORM_FILL_MS) {
      console.warn(`[contact-api] Blocked rapid submission (${elapsed}ms).`);
      return {
        ok: false,
        status: 400,
        code: 'SUBMISSION_TOO_FAST',
        message: 'Please take a moment to review your message before sending.',
      };
    }
  }

  const rawName = body.fullName ?? body.name;
  const fullName = typeof rawName === 'string' ? rawName.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim() : '';
  const subject = typeof body.subject === 'string' ? body.subject.trim() : '';
  const message = typeof body.message === 'string' ? body.message.trim() : '';

  const fieldErrors: ContactServiceResult['fieldErrors'] = {};

  if (!fullName) {
    fieldErrors.fullName = 'Full name is required.';
  } else if (fullName.length < 2 || fullName.length > 120) {
    fieldErrors.fullName = 'Full name must be between 2 and 120 characters.';
  }

  if (!email) {
    fieldErrors.email = 'Email address is required.';
  } else if (email.length > 254 || !EMAIL_PATTERN.test(email)) {
    fieldErrors.email = 'Please enter a valid email address.';
  }

  if (!subject) {
    fieldErrors.subject = 'Subject is required.';
  } else if (subject.length < 2 || subject.length > 200) {
    fieldErrors.subject = 'Subject must be between 2 and 200 characters.';
  }

  if (!message) {
    fieldErrors.message = 'Message is required.';
  } else if (message.length < 10) {
    fieldErrors.message = 'Please enter a message of at least 10 characters.';
  } else if (message.length > 5000) {
    fieldErrors.message = 'Message must be 5,000 characters or fewer.';
  }

  if (Object.keys(fieldErrors).length > 0) {
    return {
      ok: false,
      status: 400,
      code: 'VALIDATION_ERROR',
      message: 'Please correct the highlighted fields and try again.',
      fieldErrors,
    };
  }

  // Apply per-IP rate limiting after basic payload checks
  const rateCheck = checkRateLimit(clientIp);
  if (!rateCheck.allowed) {
    console.warn(`[contact-api] Rate limit exceeded for IP=${clientIp}`);
    return {
      ok: false,
      status: 429,
      code: 'RATE_LIMITED',
      message: `Too many messages sent recently. Please wait ${Math.ceil(
        rateCheck.retryAfterSeconds / 60
      )} minute(s) before trying again.`,
      retryAfterSeconds: rateCheck.retryAfterSeconds,
    };
  }

  const { cfg, transporter } = createSmtpTransporter();

  if (!transporter) {
    console.error('[contact-api] Cannot send email: missing SMTP environment variables.', {
      stage: 'config',
      missingVars: cfg.missingVars,
      receiverEmail: cfg.receiverEmail,
      timestamp: new Date().toISOString(),
    });
    return {
      ok: false,
      status: 500,
      code: 'SMTP_NOT_CONFIGURED',
      message: `Email delivery is not configured on the server yet (missing ${cfg.missingVars.join(
        ' and '
      )}). Add EMAIL_USER and EMAIL_PASS (Gmail App Password) in your Secrets / Environment Variables and restart, or email Aman directly at ${
        cfg.receiverEmail
      }.`,
    };
  }

  const safeHeaderName = stripHeaderControls(fullName).replace(/"/g, '');
  const safeHeaderEmail = stripHeaderControls(email);
  const safeHeaderSubject = stripHeaderControls(subject);
  const submittedAt = new Date().toISOString();

  const textBody = [
    'New Portfolio Contact Message',
    '==============================',
    `From: ${safeHeaderName}`,
    `Email: ${safeHeaderEmail}`,
    `Subject: ${safeHeaderSubject}`,
    `Submitted At (UTC): ${submittedAt}`,
    '',
    'Message:',
    message,
  ].join('\n');

  const htmlBody = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #050811; color: #e2e8f0; padding: 28px; border-radius: 12px; max-width: 640px; margin: 0 auto;">
      <p style="font-size: 12px; letter-spacing: 0.14em; text-transform: uppercase; color: #60a5fa; margin: 0 0 8px 0;">AMAN.DEV · Portfolio Contact</p>
      <h2 style="margin: 0 0 20px 0; font-size: 20px; color: #ffffff;">${escapeHtml(safeHeaderSubject)}</h2>
      <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 14px;">
        <tr>
          <td style="padding: 8px 0; color: #94a3b8; width: 110px;">Full Name</td>
          <td style="padding: 8px 0; color: #f8fafc; font-weight: 600;">${escapeHtml(fullName)}</td>
        </tr>
        <tr>
          <td style="padding: 8px 0; color: #94a3b8;">Email</td>
          <td style="padding: 8px 0; color: #93c5fd;"><a href="mailto:${escapeHtml(safeHeaderEmail)}" style="color: #93c5fd; text-decoration: none;">${escapeHtml(safeHeaderEmail)}</a></td>
        </tr>
        <tr>
          <td style="padding: 8px 0; color: #94a3b8;">Subject</td>
          <td style="padding: 8px 0; color: #f8fafc;">${escapeHtml(subject)}</td>
        </tr>
      </table>
      <div style="background-color: #0b1120; border: 1px solid #1e293b; border-radius: 10px; padding: 18px; line-height: 1.65; color: #e2e8f0; white-space: pre-wrap;">${escapeHtml(message)}</div>
      <p style="margin-top: 18px; font-size: 12px; color: #64748b;">Sent via Aman Kumar's Portfolio Contact Form · ${escapeHtml(submittedAt)}</p>
    </div>
  `.trim();

  let stage: 'verify' | 'sendMail' = 'verify';

  try {
    // Explicitly verify SMTP connection & credentials before attempting delivery
    await transporter.verify();

    stage = 'sendMail';
    const info = await transporter.sendMail({
      from: `"${safeHeaderName} (Portfolio)" <${cfg.emailUser}>`,
      to: cfg.receiverEmail,
      replyTo: `"${safeHeaderName}" <${safeHeaderEmail}>`,
      subject: `[Portfolio] ${safeHeaderSubject}`,
      text: textBody,
      html: htmlBody,
    });

    if (!info.accepted || info.accepted.length === 0) {
      console.error('[contact-api] SMTP server did not accept recipient.', {
        stage,
        smtpHost: cfg.host,
        smtpPort: cfg.port,
        receiverEmail: cfg.receiverEmail,
        rejected: info.rejected,
        response: info.response,
        timestamp: submittedAt,
      });
      return {
        ok: false,
        status: 500,
        code: 'SMTP_NOT_ACCEPTED',
        message: `The mail server did not confirm delivery. Please try again shortly or email ${cfg.receiverEmail} directly.`,
      };
    }

    console.info('[contact-api] Contact email delivered successfully.', {
      messageId: info.messageId,
      acceptedCount: info.accepted.length,
      receiverEmail: cfg.receiverEmail,
      smtpHost: cfg.host,
      timestamp: submittedAt,
    });

    return {
      ok: true,
      status: 200,
      code: 'SENT',
      message: 'Your message has been delivered to Aman. Thank you for reaching out!',
    };
  } catch (err) {
    const smtpErr = err as Error & {
      code?: string;
      command?: string;
      responseCode?: number;
      response?: string;
    };

    console.error('[contact-api] SMTP delivery failed.', {
      stage,
      errorCode: smtpErr?.code ?? 'UNKNOWN',
      command: smtpErr?.command ?? null,
      responseCode: smtpErr?.responseCode ?? null,
      message: smtpErr?.message ?? 'Unknown SMTP error',
      smtpHost: cfg.host,
      smtpPort: cfg.port,
      secure: cfg.secure,
      receiverEmail: cfg.receiverEmail,
      timestamp: submittedAt,
    });

    if (smtpErr?.code === 'EAUTH' || smtpErr?.responseCode === 535) {
      return {
        ok: false,
        status: 500,
        code: 'SMTP_AUTH_FAILED',
        message: `Email server authentication failed. Please verify EMAIL_USER and your Gmail App Password (EMAIL_PASS) in environment variables, or email ${cfg.receiverEmail} directly.`,
      };
    }

    if (
      smtpErr?.code === 'ECONNECTION' ||
      smtpErr?.code === 'ETIMEDOUT' ||
      smtpErr?.code === 'ESOCKET'
    ) {
      return {
        ok: false,
        status: 500,
        code: 'SMTP_CONNECTION_FAILED',
        message: `Could not reach the email server (${cfg.host}:${cfg.port}). Please verify SMTP host/port settings or email ${cfg.receiverEmail} directly.`,
      };
    }

    return {
      ok: false,
      status: 500,
      code: 'SMTP_DELIVERY_FAILED',
      message: `The email service could not deliver your message right now. Please try again shortly or email Aman directly at ${cfg.receiverEmail}.`,
    };
  }
}
