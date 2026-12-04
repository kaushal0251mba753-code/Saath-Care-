import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, CheckCircle2, PhoneCall, ShieldCheck, ArrowRight } from 'lucide-react';
import { PublicLayout } from '../components/PublicLayout';
import { ResilientImage } from '../components/ResilientImage';
import { submitConsultationLead } from '../services/firestoreService';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';

export default function LandingPage() {
  const { showToast } = useToast();
  const { user, profile } = useAuth();
  const [form, setForm] = useState({
    name: '',
    email: '',
    whatsapp: '',
    country: 'United States',
    parentCity: 'Bengaluru',
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!form.name.trim() || !form.email.includes('@') || form.whatsapp.trim().length < 6) {
      setErrorMsg('Please enter your name, a valid email address, and a WhatsApp number.');
      return;
    }

    setSubmitting(true);
    try {
      const leadId = await submitConsultationLead(form);
      setSubmittedId(leadId);
      showToast('Consultation booked', 'success', 'Our Bengaluru Care Coordinator will reach out within 12 hours.');
      setForm({
        name: '',
        email: '',
        whatsapp: '',
        country: 'United States',
        parentCity: 'Bengaluru',
        notes: '',
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to submit request. Please try again.';
      setErrorMsg(msg);
      showToast('Submission failed', 'error', 'Please check your details and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const dashboardPath =
    profile?.role === 'admin'
      ? '/admin'
      : profile?.role === 'partner'
        ? '/partner'
        : '/dashboard';

  return (
    <PublicLayout>
      {/* Hero Section */}
      <section className="max-w-6xl mx-auto px-6 pt-12 pb-16 lg:pt-16 lg:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-sm font-medium text-teal-800 dark:text-teal-400">
              Bengaluru Launch · Serving NRI Families in US, UK, Canada & UAE
            </p>
            <h1 className="mt-3 font-display text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 dark:text-slate-100 leading-[1.12] [text-wrap:balance]">
              You cannot be there. We can. Know your parents are cared for, with proof, every month.
            </h1>
            <p className="mt-5 text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
              SaathCare pairs your parents in Bengaluru with a dedicated, background-verified local Care Partner for monthly home check-ins, doctor appointment escorts, medicine refills, and photo-backed reports sent straight to your phone.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#consultation"
                className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-6 py-3 text-sm font-semibold text-white hover:bg-teal-800 transition-colors whitespace-nowrap"
              >
                Book Free 20-Minute Consultation
                <ArrowRight className="h-4 w-4" />
              </a>
              <Link
                to={user ? dashboardPath : '/register'}
                className="inline-flex items-center rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-5 py-3 text-sm font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
              >
                {user ? 'Go to Dashboard' : 'Create Family Account'}
              </Link>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-600 dark:text-slate-400">
              <span>Police-verified Care Partners</span>
              <span aria-hidden="true">·</span>
              <span>Photo & vitals proof every visit</span>
              <span aria-hidden="true">·</span>
              <span>24/7 Bengaluru hospital escalation</span>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full min-h-[320px] lg:min-h-[440px] rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900">
              <ResilientImage
                src="/src/assets/images/hero_bengaluru_home_1796360361812.jpg"
                alt="Elderly Indian couple smiling peacefully together on their sunlit Bengaluru veranda"
                className="w-full h-full object-cover"
                fallbackTitle="Dedicated Elder Support in Bengaluru"
              />
            </div>
          </div>
        </div>

        {/* Full-Width Quantitative Proof Strip */}
        <div className="mt-12 grid grid-cols-2 lg:grid-cols-4 gap-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <div>
            <p className="font-mono text-2xl font-semibold text-teal-800 dark:text-teal-300 tabular-nums">
              ₹3,499
            </p>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              Per parent / month (~$40 USD)
            </p>
          </div>
          <div>
            <p className="font-mono text-2xl font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
              100%
            </p>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              Photo & vitals checklist per home visit
            </p>
          </div>
          <div>
            <p className="font-mono text-2xl font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
              &lt; 30 min
            </p>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              Emergency coordination response in Bengaluru
            </p>
          </div>
          <div>
            <p className="font-mono text-2xl font-semibold text-amber-700 dark:text-amber-400 tabular-nums">
              5 Zones
            </p>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              Indiranagar, Koramangala, Jayanagar, Whitefield, Malleshwaram
            </p>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section
        id="how-it-works"
        className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 py-16 lg:py-20"
      >
        <div className="max-w-6xl mx-auto px-6">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 [text-wrap:balance]">
              Structured monthly care, not ad-hoc phone calls
            </h2>
            <p className="mt-3 text-base text-slate-600 dark:text-slate-400 leading-relaxed">
              Every family receives one primary local Care Partner who learns your parents’ routines, doctors, and neighborhood pharmacy.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-6 space-y-8">
              <div className="pb-6 border-b border-slate-200 dark:border-slate-800">
                <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                  01. Monthly Vetted Care Partner Home Visits
                </h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  Unrushed 60-minute in-person visit in Bengaluru covering blood pressure & sugar readings, mood check, fall-safety walkthrough, and unhurried conversation.
                </p>
              </div>
              <div className="pb-6 border-b border-slate-200 dark:border-slate-800">
                <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                  02. Doctor Appointment Escorts
                </h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  Door-to-door hospital accompaniment to Manipal, Apollo, Narayana Health, or Fortis—handling registration, lab queues, and sharing the doctor’s summary directly with you.
                </p>
              </div>
              <div className="pb-6 border-b border-slate-200 dark:border-slate-800">
                <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                  03. Medicine Refill & Essentials Delivery
                </h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  Monthly pillbox audit and verified prescription refill delivery before your parents ever run low on chronic medications.
                </p>
              </div>
              <div className="pb-6 border-b border-slate-200 dark:border-slate-800">
                <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                  04. Photo-Backed Visit Reports & Sibling Sharing
                </h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  Every visit publishes a timestamped report with photos, vitals, and Care Partner notes—shareable in one click with siblings across timezones.
                </p>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                  05. Emergency Coordination Line
                </h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  One-tap urgent escalation from your dashboard alerts our Bengaluru coordination desk and dispatches your Care Partner to your parents’ home or preferred hospital.
                </p>
              </div>
            </div>

            {/* Asymmetric Visual Evidence Grid */}
            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="sm:col-span-2 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                <div className="aspect-[4/3] overflow-hidden">
                  <ResilientImage
                    src="/src/assets/images/care_partner_visit_1796360361122.jpg"
                    alt="SaathCare Care Partner checking blood pressure and reviewing medicines with an elderly mother at home"
                    className="w-full h-full object-cover"
                    fallbackTitle="In-Home Vitals & Medication Check"
                  />
                </div>
                <div className="p-4">
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    In-Home Vitals & Pillbox Verification
                  </p>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                    Documented BP, blood glucose, and prescription stock photos uploaded after every check-in.
                  </p>
                </div>
              </div>

              <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                <div className="aspect-[4/3] overflow-hidden">
                  <ResilientImage
                    src="/src/assets/images/doctor_escort_care_1796360362827.jpg"
                    alt="Care coordinator accompanying an elderly father outside a Bengaluru clinic"
                    className="w-full h-full object-cover"
                    fallbackTitle="Hospital & Clinic Escorts"
                  />
                </div>
                <div className="p-4">
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Clinic Escort Support
                  </p>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                    Accompanied visits with full consultation notes.
                  </p>
                </div>
              </div>

              <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                <div className="aspect-[4/3] overflow-hidden">
                  <ResilientImage
                    src="/src/assets/images/family_video_call_1796360363025.jpg"
                    alt="Elderly parents smiling on a video call with their family abroad"
                    className="w-full h-full object-cover"
                    fallbackTitle="Shared Family Updates"
                  />
                </div>
                <div className="p-4">
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Zero Timezone Guesswork
                  </p>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                    Read-only report links for siblings anywhere.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-16 lg:py-20 max-w-6xl mx-auto px-6">
        <div className="max-w-2xl">
          <h2 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Transparent monthly care plans
          </h2>
          <p className="mt-3 text-base text-slate-600 dark:text-slate-400">
            Cancel or pause anytime. No hidden agency retainers or surprise hospital commissions.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          {/* Primary Plan */}
          <div className="lg:col-span-2 rounded-2xl border border-teal-700/40 dark:border-teal-600/50 bg-white dark:bg-slate-900 p-8 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-4">
                <div>
                  <p className="text-xs font-medium text-teal-800 dark:text-teal-400">
                    For single parent living independently in Bengaluru
                  </p>
                  <h3 className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-slate-100">
                    SaathCare Essential Plan
                  </h3>
                </div>
                <div className="text-right">
                  <p className="font-mono text-3xl font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                    ₹3,499
                    <span className="text-sm font-normal text-slate-500 dark:text-slate-400"> / mo</span>
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    Approx. $40 USD / £32 GBP / 150 AED
                  </p>
                </div>
              </div>

              <div className="mt-6 pt-6 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-slate-700 dark:text-slate-300">
                <div className="flex items-start gap-2.5">
                  <Check className="h-4 w-4 text-teal-700 dark:text-teal-400 shrink-0 mt-0.5" />
                  <span>1 scheduled 60-min vetted Care Partner home visit every month</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <Check className="h-4 w-4 text-teal-700 dark:text-teal-400 shrink-0 mt-0.5" />
                  <span>Full vitals check, mood & home safety checklist with photos</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <Check className="h-4 w-4 text-teal-700 dark:text-teal-400 shrink-0 mt-0.5" />
                  <span>1 monthly medicine refill check & local pharmacy delivery run</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <Check className="h-4 w-4 text-teal-700 dark:text-teal-400 shrink-0 mt-0.5" />
                  <span>24/7 Emergency coordination trigger & hospital intake guidance</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <Check className="h-4 w-4 text-teal-700 dark:text-teal-400 shrink-0 mt-0.5" />
                  <span>Unlimited read-only sibling report sharing</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <Check className="h-4 w-4 text-teal-700 dark:text-teal-400 shrink-0 mt-0.5" />
                  <span>Dedicated Care Coordinator in Indiranagar / Bengaluru hub</span>
                </div>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#consultation"
                className="rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 transition-colors whitespace-nowrap"
              >
                Start With Free Consultation
              </a>
              <Link
                to="/register"
                className="text-sm font-semibold text-teal-800 dark:text-teal-300 hover:underline underline-offset-4"
              >
                Sign up and configure parent profile →
              </Link>
            </div>
          </div>

          {/* Add-on & Couple Options */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-7 flex flex-col justify-between">
            <div>
              <p className="text-xs font-medium text-amber-700 dark:text-amber-400">
                For couples & extra medical support
              </p>
              <h3 className="mt-1 font-display text-xl font-bold text-slate-900 dark:text-slate-100">
                Flexible Add-Ons
              </h3>

              <div className="mt-6 space-y-4 text-sm">
                <div className="pb-4 border-b border-slate-200 dark:border-slate-800">
                  <div className="flex items-center justify-between font-semibold text-slate-900 dark:text-slate-100">
                    <span>Both Parents (Same Home)</span>
                    <span className="font-mono tabular-nums">₹5,499/mo</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                    Individual vitals & medication tracking for both parents in one household.
                  </p>
                </div>

                <div className="pb-4 border-b border-slate-200 dark:border-slate-800">
                  <div className="flex items-center justify-between font-semibold text-slate-900 dark:text-slate-100">
                    <span>Doctor Escort Visit</span>
                    <span className="font-mono tabular-nums">₹950/visit</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                    Up to 3 hours hospital accompaniment & doctor summary note.
                  </p>
                </div>

                <div>
                  <div className="flex items-center justify-between font-semibold text-slate-900 dark:text-slate-100">
                    <span>Hospital Stay Support</span>
                    <span className="font-mono tabular-nums">₹1,800/day</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                    On-site coordination for admissions, billing desk, and family updates.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <ShieldCheck className="h-4 w-4 text-teal-700 dark:text-teal-400 shrink-0" />
              <span>Billed in INR or USD equivalent with monthly digital receipts.</span>
            </div>
          </div>
        </div>
      </section>

      {/* Consultation Booking Lead Form */}
      <section
        id="consultation"
        className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 py-16 lg:py-20"
      >
        <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5">
            <h2 className="font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 [text-wrap:balance]">
              Book a free 20-minute care-plan consultation
            </h2>
            <p className="mt-3 text-base text-slate-600 dark:text-slate-400 leading-relaxed">
              Tell us where your parents live in Bengaluru and what matters most—whether routine medication monitoring, mobility support, or upcoming specialist visits.
            </p>

            <div className="mt-8 space-y-4 text-sm text-slate-700 dark:text-slate-300">
              <div className="flex items-start gap-3">
                <PhoneCall className="h-5 w-5 text-teal-700 dark:text-teal-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-slate-900 dark:text-slate-100">
                    Scheduled around your timezone
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                    Evening & morning video slots aligned to US EST/PST, UK GMT, Toronto, and Dubai.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <ShieldCheck className="h-5 w-5 text-teal-700 dark:text-teal-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-slate-900 dark:text-slate-100">
                    Care Partner match preview
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                    Meet the vetted Care Partner assigned to your parents’ neighborhood before you subscribe.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8">
              {submittedId ? (
                <div className="py-8 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400">
                    <CheckCircle2 className="h-6 w-6" />
                  </div>
                  <h3 className="mt-4 text-xl font-semibold text-slate-900 dark:text-slate-100">
                    Consultation request received
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
                    Reference <span className="font-mono">{submittedId}</span>. Our Bengaluru Care Desk will message you on WhatsApp and email within 12 hours to confirm your 20-minute slot.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmittedId(null)}
                    className="mt-6 rounded-lg border border-slate-300 dark:border-slate-700 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    Submit Another Request
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  {errorMsg && (
                    <div className="rounded-lg border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 px-4 py-3 text-sm text-rose-700 dark:text-rose-300">
                      {errorMsg}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                        Your Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={100}
                        value={form.name}
                        onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                        placeholder="Ananya Sharma"
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        required
                        maxLength={160}
                        value={form.email}
                        onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                        placeholder="ananya@example.com"
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                        WhatsApp Number *
                      </label>
                      <input
                        type="tel"
                        required
                        maxLength={40}
                        value={form.whatsapp}
                        onChange={(e) => setForm((f) => ({ ...f, whatsapp: e.target.value }))}
                        placeholder="+1 415 555 0194"
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                        Country You Live In *
                      </label>
                      <select
                        value={form.country}
                        onChange={(e) => setForm((f) => ({ ...f, country: e.target.value }))}
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600"
                      >
                        <option value="United States">United States</option>
                        <option value="United Kingdom">United Kingdom</option>
                        <option value="Canada">Canada</option>
                        <option value="United Arab Emirates">United Arab Emirates</option>
                        <option value="Singapore">Singapore</option>
                        <option value="Australia">Australia</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                      Parents’ Locality / City in India *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={80}
                      value={form.parentCity}
                      onChange={(e) => setForm((f) => ({ ...f, parentCity: e.target.value }))}
                      placeholder="Indiranagar, Bengaluru"
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                      Parents’ Care Needs (Optional)
                    </label>
                    <textarea
                      rows={3}
                      maxLength={1000}
                      value={form.notes}
                      onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                      placeholder="e.g., Father (74) needs monthly cardiology follow-ups and BP/sugar checks."
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full rounded-lg bg-teal-700 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-800 transition-colors disabled:opacity-60"
                  >
                    {submitting ? 'Booking Consultation...' : 'Book Free 20-Minute Consultation'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
