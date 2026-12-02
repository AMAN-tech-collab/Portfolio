import {
  AlertCircle,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  Github,
  Linkedin,
  Loader2,
  Mail,
  Send,
} from 'lucide-react';
import { motion } from 'motion/react';
import { lazy, Suspense, useRef, useState } from 'react';
import { PROFILE } from '../data/profile';
import MagneticButton from './MagneticButton';

const ContactOrbitalCanvas = lazy(() => import('../three/ContactOrbitalCanvas'));

interface ContactProps {
  reducedMotion: boolean;
}

interface FormState {
  fullName: string;
  email: string;
  subject: string;
  message: string;
  website: string; // Honeypot field for automated spam filtering
}

type FieldErrors = Partial<Record<'fullName' | 'email' | 'subject' | 'message', string>>;
type SubmitStatus = 'idle' | 'submitting' | 'success' | 'error';

const EMAIL_PATTERN =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+$/;

const INITIAL_FORM_STATE: FormState = {
  fullName: '',
  email: '',
  subject: '',
  message: '',
  website: '',
};

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').trim().replace(/\/+$/, '');
const CONTACT_ENDPOINT = API_BASE_URL ? `${API_BASE_URL}/api/contact` : '/api/contact';

export default function Contact({ reducedMotion }: ContactProps) {
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [formState, setFormState] = useState<FormState>(INITIAL_FORM_STATE);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<SubmitStatus>('idle');
  const [feedbackMessage, setFeedbackMessage] = useState<string>('');
  const [errorCode, setErrorCode] = useState<string | null>(null);

  const submittingRef = useRef(false);
  const formStartedAtRef = useRef<number>(Date.now());

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2400);
    } catch {
      setCopiedEmail(false);
    }
  };

  const buildDirectMailtoHref = () => {
    const subjectText = formState.subject.trim() || `Portfolio Inquiry from ${formState.fullName.trim()}`;
    const bodyText = `Hi Aman,\n\n${formState.message.trim()}\n\n—\nFrom: ${formState.fullName.trim()}\nEmail: ${formState.email.trim()}`;
    return `mailto:${PROFILE.email}?subject=${encodeURIComponent(subjectText)}&body=${encodeURIComponent(bodyText)}`;
  };

  const updateField = (field: keyof FormState, value: string) => {
    setFormState((prev) => ({ ...prev, [field]: value }));
    if (field !== 'website' && fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (status === 'error' || status === 'success') {
      setStatus('idle');
      setFeedbackMessage('');
      setErrorCode(null);
    }
  };

  const validateClientForm = (): boolean => {
    const errors: FieldErrors = {};
    const fullName = formState.fullName.trim();
    const email = formState.email.trim();
    const subject = formState.subject.trim();
    const message = formState.message.trim();

    if (!fullName) {
      errors.fullName = 'Please enter your full name.';
    } else if (fullName.length < 2 || fullName.length > 120) {
      errors.fullName = 'Full name should be between 2 and 120 characters.';
    }

    if (!email) {
      errors.email = 'Please enter your email address.';
    } else if (!EMAIL_PATTERN.test(email) || email.length > 254) {
      errors.email = 'Please enter a valid email address.';
    }

    if (!subject) {
      errors.subject = 'Please enter a subject for your message.';
    } else if (subject.length < 2 || subject.length > 200) {
      errors.subject = 'Subject should be between 2 and 200 characters.';
    }

    if (!message) {
      errors.message = 'Please write your message.';
    } else if (message.length < 10) {
      errors.message = 'Please include at least 10 characters in your message.';
    } else if (message.length > 5000) {
      errors.message = 'Message must be 5,000 characters or fewer.';
    }

    setFieldErrors(errors);

    if (Object.keys(errors).length > 0) {
      setStatus('error');
      setFeedbackMessage('Please fix the highlighted fields before sending.');
      return false;
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (submittingRef.current || status === 'submitting') {
      return;
    }

    if (!validateClientForm()) {
      return;
    }

    submittingRef.current = true;
    setStatus('submitting');
    setFeedbackMessage('');
    setErrorCode(null);

    try {
      const trimmedName = formState.fullName.trim();
      const response = await fetch(CONTACT_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name: trimmedName,
          fullName: trimmedName,
          email: formState.email.trim(),
          subject: formState.subject.trim(),
          message: formState.message.trim(),
          website: formState.website,
          formStartedAt: formStartedAtRef.current,
        }),
      });

      const contentType = response.headers.get('content-type') || '';
      const isJson = contentType.toLowerCase().includes('application/json');

      const data = isJson
        ? ((await response.json().catch(() => null)) as {
            ok?: boolean;
            code?: string;
            message?: string;
            fieldErrors?: FieldErrors;
          } | null)
        : null;

      if (response.status === 200 && isJson && data?.ok === true && data?.code === 'SENT') {
        setStatus('success');
        setFeedbackMessage(
          data.message ||
            'Your message has been delivered directly to Aman. Thank you for reaching out!'
        );
        setFormState(INITIAL_FORM_STATE);
        setFieldErrors({});
        setErrorCode(null);
        formStartedAtRef.current = Date.now();
      } else {
        if (!isJson) {
          console.warn(
            `[ContactForm] Expected JSON from /api/contact but received HTTP ${response.status} (${contentType || 'unknown content-type'}).`
          );
        } else if (data?.code) {
          console.warn(`[ContactForm] API response (${response.status} ${data.code}): ${data.message}`);
        }

        if (data?.fieldErrors) {
          setFieldErrors(data.fieldErrors);
        }
        setStatus('error');
        setErrorCode(data?.code ?? 'SMTP_UNAVAILABLE');
        setFeedbackMessage(
          data?.message ||
            `Unexpected response (HTTP ${response.status}) from /api/contact. Please verify the backend API and SMTP credentials, or email ${PROFILE.email} directly.`
        );
      }
    } catch (err) {
      console.warn('[ContactForm] Network request to /api/contact failed:', err);
      setStatus('error');
      setErrorCode('NETWORK_ERROR');
      setFeedbackMessage(
        `Could not reach the contact server. Please check your connection or email ${PROFILE.email} directly.`
      );
    } finally {
      submittingRef.current = false;
    }
  };

  const isSubmitting = status === 'submitting';

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="relative bg-[#070A12]/62 border-t border-white/[0.08]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 lg:py-32">
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-3xl mb-12 sm:mb-14"
        >
          <p className="font-mono text-xs sm:text-sm text-[#60A5FA] mb-3">
            06. Contact
          </p>
          <h2
            id="contact-heading"
            className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-white tracking-tight leading-[1.08] text-balance"
          >
            LET&apos;S CREATE SOMETHING AMAZING.
          </h2>
          <p className="mt-4 text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
            Open to internships, project collaborations, and technical discussions around
            frontend development, full-stack systems, and applied AI/ML.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-stretch">
          {/* Left Column: Interactive 3D Beacon + Direct Channels */}
          <div className="lg:col-span-5 flex flex-col gap-6 min-w-0">
            <div className="rounded-2xl border border-white/[0.09] bg-[#0B0E16]/90 overflow-hidden h-56 sm:h-68 lg:h-72 relative">
              <Suspense fallback={<div className="w-full h-full bg-[#0B0E16]" />}>
                <ContactOrbitalCanvas reducedMotion={reducedMotion} />
              </Suspense>
              <div className="pointer-events-none absolute bottom-3 left-4 text-[11px] font-mono text-slate-400">
                Move pointer to tilt sculpture
              </div>
            </div>

            <div className="panel-surface rounded-2xl p-5 sm:p-7 space-y-5 flex-1 min-w-0">
              <div className="min-w-0">
                <p className="font-mono text-xs text-slate-400 mb-2">Direct Email</p>
                <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-3">
                  <a
                    href={`mailto:${PROFILE.email}`}
                    className="inline-flex items-center gap-2 text-sm sm:text-base font-medium text-white hover:text-[#60A5FA] transition-colors break-all min-w-0"
                  >
                    <Mail className="w-4 h-4 text-[#60A5FA] shrink-0" />
                    <span>{PROFILE.email}</span>
                  </a>

                  <MagneticButton
                    variant="secondary"
                    reducedMotion={reducedMotion}
                    magneticStrength={0.18}
                    onClick={handleCopyEmail}
                    className="px-3.5 py-2 text-xs min-h-[44px] sm:min-h-[38px] w-full sm:w-auto"
                    wrapperClassName="w-full sm:w-auto"
                  >
                    {copiedEmail ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Email</span>
                      </>
                    )}
                  </MagneticButton>
                </div>
              </div>

              <div className="pt-5 border-t border-white/[0.08]">
                <p className="font-mono text-xs text-slate-400 mb-3">Profiles</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <a
                    href={PROFILE.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between px-4 py-3 rounded-xl bg-[#111626]/90 border border-white/[0.08] hover:border-[#3B82F6]/50 text-sm font-medium text-slate-200 hover:text-white transition-colors min-h-[46px]"
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <Github className="w-4 h-4 text-[#60A5FA]" />
                      <span>GitHub</span>
                    </span>
                    <ArrowUpRight className="w-4 h-4 text-slate-400" />
                  </a>

                  <a
                    href={PROFILE.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between px-4 py-3 rounded-xl bg-[#111626]/90 border border-white/[0.08] hover:border-[#3B82F6]/50 text-sm font-medium text-slate-200 hover:text-white transition-colors min-h-[46px]"
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <Linkedin className="w-4 h-4 text-[#60A5FA]" />
                      <span>LinkedIn</span>
                    </span>
                    <ArrowUpRight className="w-4 h-4 text-slate-400" />
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Functional Server-Backed Contact Form */}
          <div className="lg:col-span-7 min-w-0">
            <form
              onSubmit={handleSubmit}
              noValidate
              aria-busy={isSubmitting}
              className="panel-surface rounded-2xl p-5 sm:p-8 h-full flex flex-col justify-between gap-6"
            >
              <div className="space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1.5 pb-4 border-b border-white/[0.08]">
                  <h3 className="font-display text-xl font-semibold text-white">
                    Send a Message
                  </h3>
                  <span className="text-xs text-slate-400">
                    Delivered directly to Aman&apos;s inbox
                  </span>
                </div>

                {/* Honeypot anti-spam trap (hidden from real users & screen readers) */}
                <div className="sr-only" aria-hidden="true">
                  <label htmlFor="contact-website">Leave this field blank</label>
                  <input
                    id="contact-website"
                    name="website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={formState.website}
                    onChange={(e) => updateField('website', e.target.value)}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                  <div>
                    <label
                      htmlFor="contact-full-name"
                      className="block text-xs font-medium text-slate-300 mb-2"
                    >
                      Full Name <span className="text-[#60A5FA]">*</span>
                    </label>
                    <input
                      id="contact-full-name"
                      name="fullName"
                      type="text"
                      required
                      disabled={isSubmitting}
                      autoComplete="name"
                      maxLength={120}
                      value={formState.fullName}
                      onChange={(e) => updateField('fullName', e.target.value)}
                      aria-invalid={Boolean(fieldErrors.fullName)}
                      aria-describedby={
                        fieldErrors.fullName ? 'contact-full-name-error' : undefined
                      }
                      placeholder="Your full name"
                      className={`w-full rounded-xl bg-[#060911]/90 border px-4 py-3 text-base sm:text-sm text-white placeholder:text-slate-500 outline-none transition-colors disabled:opacity-60 min-h-[46px] ${
                        fieldErrors.fullName
                          ? 'border-rose-500/80 focus:border-rose-400'
                          : 'border-white/12 focus:border-[#3B82F6]'
                      }`}
                    />
                    {fieldErrors.fullName && (
                      <p
                        id="contact-full-name-error"
                        className="mt-1.5 text-xs text-rose-400"
                      >
                        {fieldErrors.fullName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-medium text-slate-300 mb-2"
                    >
                      Email Address <span className="text-[#60A5FA]">*</span>
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      required
                      disabled={isSubmitting}
                      autoComplete="email"
                      maxLength={254}
                      value={formState.email}
                      onChange={(e) => updateField('email', e.target.value)}
                      aria-invalid={Boolean(fieldErrors.email)}
                      aria-describedby={
                        fieldErrors.email ? 'contact-email-error' : undefined
                      }
                      placeholder="you@example.com"
                      className={`w-full rounded-xl bg-[#060911]/90 border px-4 py-3 text-base sm:text-sm text-white placeholder:text-slate-500 outline-none transition-colors disabled:opacity-60 min-h-[46px] ${
                        fieldErrors.email
                          ? 'border-rose-500/80 focus:border-rose-400'
                          : 'border-white/12 focus:border-[#3B82F6]'
                      }`}
                    />
                    {fieldErrors.email && (
                      <p
                        id="contact-email-error"
                        className="mt-1.5 text-xs text-rose-400"
                      >
                        {fieldErrors.email}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-subject"
                    className="block text-xs font-medium text-slate-300 mb-2"
                  >
                    Subject <span className="text-[#60A5FA]">*</span>
                  </label>
                  <input
                    id="contact-subject"
                    name="subject"
                    type="text"
                    required
                    disabled={isSubmitting}
                    maxLength={200}
                    value={formState.subject}
                    onChange={(e) => updateField('subject', e.target.value)}
                    aria-invalid={Boolean(fieldErrors.subject)}
                    aria-describedby={
                      fieldErrors.subject ? 'contact-subject-error' : undefined
                    }
                    placeholder="Project collaboration, internship, or inquiry"
                    className={`w-full rounded-xl bg-[#060911]/90 border px-4 py-3 text-base sm:text-sm text-white placeholder:text-slate-500 outline-none transition-colors disabled:opacity-60 min-h-[46px] ${
                      fieldErrors.subject
                        ? 'border-rose-500/80 focus:border-rose-400'
                        : 'border-white/12 focus:border-[#3B82F6]'
                    }`}
                  />
                  {fieldErrors.subject && (
                    <p
                      id="contact-subject-error"
                      className="mt-1.5 text-xs text-rose-400"
                    >
                      {fieldErrors.subject}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-medium text-slate-300 mb-2"
                  >
                    Message <span className="text-[#60A5FA]">*</span>
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={5}
                    required
                    disabled={isSubmitting}
                    maxLength={5000}
                    value={formState.message}
                    onChange={(e) => updateField('message', e.target.value)}
                    aria-invalid={Boolean(fieldErrors.message)}
                    aria-describedby={
                      fieldErrors.message ? 'contact-message-error' : undefined
                    }
                    placeholder="Tell me about what you're building or how we can connect..."
                    className={`w-full rounded-xl bg-[#060911]/90 border px-4 py-3 text-base sm:text-sm text-white placeholder:text-slate-500 outline-none transition-colors resize-y disabled:opacity-60 ${
                      fieldErrors.message
                        ? 'border-rose-500/80 focus:border-rose-400'
                        : 'border-white/12 focus:border-[#3B82F6]'
                    }`}
                  />
                  {fieldErrors.message && (
                    <p
                      id="contact-message-error"
                      className="mt-1.5 text-xs text-rose-400"
                    >
                      {fieldErrors.message}
                    </p>
                  )}
                </div>

                {status === 'error' && feedbackMessage && (
                  <div
                    role="alert"
                    className="rounded-xl border border-rose-500/35 bg-rose-950/35 px-4 py-3.5 text-sm text-rose-200 leading-relaxed space-y-3"
                  >
                    <div className="flex items-start gap-3">
                      <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                      <span>{feedbackMessage}</span>
                    </div>
                    {errorCode &&
                      (errorCode.startsWith('SMTP_') || errorCode === 'NETWORK_ERROR') && (
                        <div className="pl-7">
                          <a
                            href={buildDirectMailtoHref()}
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-white bg-white/10 hover:bg-white/18 border border-white/15 rounded-lg px-3 py-2 transition-colors min-h-[38px]"
                          >
                            <Mail className="w-3.5 h-3.5 text-[#93C5FD]" />
                            <span>Send Draft via Your Email App</span>
                            <ArrowUpRight className="w-3.5 h-3.5 text-slate-300" />
                          </a>
                        </div>
                      )}
                  </div>
                )}

                {status === 'success' && feedbackMessage && (
                  <div
                    role="status"
                    className="flex items-start gap-3 rounded-xl border border-emerald-500/35 bg-emerald-950/35 px-4 py-3 text-sm text-emerald-200 leading-relaxed"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{feedbackMessage}</span>
                  </div>
                )}
              </div>

              <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <MagneticButton
                  type="submit"
                  variant="primary"
                  disabled={isSubmitting}
                  reducedMotion={reducedMotion}
                  className="px-6 py-3.5 text-sm font-semibold min-h-[48px] w-full sm:w-auto"
                  wrapperClassName="w-full sm:w-auto"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Sending Message...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Send Message</span>
                    </>
                  )}
                </MagneticButton>

                <p className="text-xs text-slate-400 leading-relaxed">
                  Protected against spam · Replies sent to your email address
                </p>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
