import { Link } from 'react-router-dom';
import { PhoneCall, Mail, ShieldCheck, FileQuestion } from 'lucide-react';
import { PublicLayout } from '../components/PublicLayout';

export function HelpSupportPage() {
  return (
    <PublicLayout>
      <div className="max-w-4xl mx-auto px-6 py-14 space-y-10">
        <div>
          <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-slate-100">
            Help & Support
          </h1>
          <p className="mt-2 text-base text-slate-600 dark:text-slate-400">
            Direct Bengaluru coordination contacts and answers for NRI families.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
            <PhoneCall className="h-6 w-6 text-teal-700 dark:text-teal-400" />
            <h2 className="mt-3 text-lg font-semibold text-slate-900 dark:text-slate-100">
              24/7 Bengaluru Emergency Desk
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
              For urgent medical coordination or hospital admissions in Bengaluru.
            </p>
            <p className="mt-4 font-mono text-base font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
              +91 80 4123 9800
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
            <Mail className="h-6 w-6 text-teal-700 dark:text-teal-400" />
            <h2 className="mt-3 text-lg font-semibold text-slate-900 dark:text-slate-100">
              Family Care Coordination
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
              Billing, Care Partner scheduling, and sibling access inquiries.
            </p>
            <p className="mt-4 font-mono text-base font-semibold text-slate-900 dark:text-slate-100">
              care@saathcare.in
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-6">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
            Frequently Asked Questions
          </h2>
          <div className="space-y-5 text-sm">
            <div className="pb-4 border-b border-slate-200 dark:border-slate-800">
              <h3 className="font-semibold text-slate-900 dark:text-slate-100">
                How are SaathCare Care Partners vetted?
              </h3>
              <p className="mt-1.5 text-slate-600 dark:text-slate-400 leading-relaxed">
                Every Care Partner undergoes government ID verification, local police clearance, nursing or elder-care coordination training, and in-person reference checks in Bengaluru.
              </p>
            </div>
            <div className="pb-4 border-b border-slate-200 dark:border-slate-800">
              <h3 className="font-semibold text-slate-900 dark:text-slate-100">
                Can my siblings in another country also see the monthly reports?
              </h3>
              <p className="mt-1.5 text-slate-600 dark:text-slate-400 leading-relaxed">
                Yes. From your Parent Profiles page, generate a read-only Shared Family Link to send to siblings or relatives so they can review visit photos and summaries anytime.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-slate-900 dark:text-slate-100">
                Is SaathCare a medical clinic or ambulance service?
              </h3>
              <p className="mt-1.5 text-slate-600 dark:text-slate-400 leading-relaxed">
                SaathCare is a dedicated non-clinical elder-care coordination and companionship platform. During emergencies, our Care Partner coordinates ambulance dispatch, hospital intake at your preferred Bengaluru hospital, and real-time family updates.
              </p>
            </div>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}

export function PrivacyPolicyPage() {
  return (
    <PublicLayout>
      <div className="max-w-3xl mx-auto px-6 py-14 space-y-6">
        <div className="flex items-center gap-2 text-teal-700 dark:text-teal-400 text-sm font-medium">
          <ShieldCheck className="h-4 w-4" />
          <span>Data Protection & Family Privacy</span>
        </div>
        <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-slate-100">
          Privacy Policy
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Last updated: December 2026
        </p>

        <div className="space-y-6 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          <section>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-2">
              1. Information We Collect
            </h2>
            <p>
              We collect only the account details, parent residential addresses in India, preferred hospital contacts, medication schedules, and visit report photos required to deliver safe elder-care coordination.
            </p>
          </section>
          <section>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-2">
              2. Strict Role-Based Isolation
            </h2>
            <p>
              Your family and parent records are protected by strict access rules. Only you, your explicitly assigned Bengaluru Care Partner, and authorized platform administrators can view parent care records.
            </p>
          </section>
          <section>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-2">
              3. Account & Data Deletion
            </h2>
            <p>
              You may export, update, or permanently delete your SaathCare account and profile records anytime from Profile & Settings.
            </p>
          </section>
        </div>
      </div>
    </PublicLayout>
  );
}

export function TermsPage() {
  return (
    <PublicLayout>
      <div className="max-w-3xl mx-auto px-6 py-14 space-y-6">
        <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-slate-100">
          Terms & Conditions
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Effective: December 2026
        </p>

        <div className="space-y-6 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          <section>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-2">
              1. Service Scope
            </h2>
            <p>
              SaathCare provides non-medical elder support, home wellness check-ins, hospital escort coordination, and pharmacy delivery assistance in Bengaluru. Clinical diagnosis and medical treatment remain the responsibility of licensed physicians and hospitals.
            </p>
          </section>
          <section>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-2">
              2. Monthly Subscription & Billing
            </h2>
            <p>
              Standard plans start at ₹3,499 per parent per month. Add-on hospital escorts or extra visits are billed transparently upon request. Subscriptions may be paused or cancelled prior to the next billing cycle.
            </p>
          </section>
          <section>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-2">
              3. Emergency Coordination
            </h2>
            <p>
              In life-threatening emergencies, families and Care Partners coordinate immediately with local ambulance services and the designated preferred hospital.
            </p>
          </section>
        </div>
      </div>
    </PublicLayout>
  );
}

export function NotFoundPage() {
  return (
    <PublicLayout>
      <div className="max-w-lg mx-auto px-6 py-24 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
          <FileQuestion className="h-7 w-7" />
        </div>
        <h1 className="mt-5 font-display text-3xl font-bold text-slate-900 dark:text-slate-100">
          Page not found
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          The page you are looking for does not exist or has been moved.
        </p>
        <div className="mt-6 flex items-center justify-center gap-3">
          <Link
            to="/"
            className="rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800"
          >
            Back to Home
          </Link>
          <Link
            to="/help"
            className="rounded-lg border border-slate-300 dark:border-slate-700 px-5 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            Help & Support
          </Link>
        </div>
      </div>
    </PublicLayout>
  );
}
