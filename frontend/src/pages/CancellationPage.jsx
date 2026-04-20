import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { FiXCircle, FiMail, FiPhone, FiClock, FiAlertCircle } from 'react-icons/fi/index.js';
import defaultAdminDetails from '../data/adminDetails';

const CancellationPage = () => {
  const d = defaultAdminDetails;

  const tiers = [
    {
      label: 'Free Cancellation',
      timing: 'More than 48 hours before check-in',
      refund: '100% refund',
      color: 'bg-emerald-50 border-emerald-200 text-emerald-700',
      badge: 'bg-emerald-100 text-emerald-700',
    },
    {
      label: 'Partial Refund',
      timing: '24–48 hours before check-in',
      refund: '50% refund',
      color: 'bg-amber-50 border-amber-200 text-amber-700',
      badge: 'bg-amber-100 text-amber-700',
    },
    {
      label: 'No Refund',
      timing: 'Less than 24 hours before check-in',
      refund: '0% refund',
      color: 'bg-red-50 border-red-200 text-red-700',
      badge: 'bg-red-100 text-red-700',
    },
  ];

  const sections = [
    {
      title: 'How to Cancel a Booking',
      content: [
        'Log in to your account and go to My Bookings.',
        'Find the booking you wish to cancel and click "Cancel Booking".',
        'Confirm the cancellation — you will receive an email confirmation immediately.',
        'Refunds are processed within 5–7 business days to your original payment method.',
      ],
    },
    {
      title: 'Refund Processing',
      content: [
        'Refunds are credited to the original payment method used at the time of booking.',
        'Credit/Debit card refunds: 5–7 business days.',
        'UPI refunds: 2–3 business days.',
        'Net banking refunds: 5–7 business days.',
        'We will send a refund confirmation email once the refund is initiated.',
      ],
    },
    {
      title: 'Non-Refundable Bookings',
      content: [
        'Some hotels offer discounted non-refundable rates — these are clearly marked before booking.',
        'Non-refundable bookings cannot be cancelled for a refund under any circumstances.',
        'We recommend purchasing travel insurance for non-refundable bookings.',
      ],
    },
    {
      title: 'Hotel-Initiated Cancellations',
      content: [
        'In the rare event a hotel cancels your booking, you will receive a 100% refund.',
        'We will also assist you in finding an alternative hotel at a comparable price.',
        'You will be notified immediately via email and phone if this occurs.',
      ],
    },
    {
      title: 'Modifications',
      content: [
        'Date changes are subject to availability and may result in a price difference.',
        'Modifications must be made at least 24 hours before check-in.',
        'Contact our support team to request a modification.',
      ],
    },
    {
      title: 'Special Circumstances',
      content: [
        'In case of medical emergencies or natural disasters, we review cancellations on a case-by-case basis.',
        'Supporting documentation may be required for special circumstance refunds.',
        `Contact us at ${d.contact.email} or ${d.contact.phone} for assistance.`,
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      {/* Hero */}
      <div className="py-16 px-4 text-center text-white relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #dc2626 0%, #ef4444 60%, #f87171 100%)' }}>
        <div className="relative max-w-2xl mx-auto">
          <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-5">
            <FiXCircle size={26} className="text-white" />
          </div>
          <h1 className="text-4xl font-black text-white mb-3">Cancellation Policy</h1>
          <p className="text-red-100 text-sm">Last updated: January 2025 &nbsp;·&nbsp; {d.company.name}</p>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14">

        {/* Refund tiers */}
        <div className="mb-8">
          <p className="text-xs text-slate-400 font-semibold uppercase tracking-widest mb-4">Refund Summary</p>
          <div className="grid sm:grid-cols-3 gap-4">
            {tiers.map((t, i) => (
              <div key={i} className={`rounded-2xl border p-5 ${t.color}`}>
                <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${t.badge} mb-3 inline-block`}>{t.refund}</span>
                <p className="font-bold text-sm mb-1">{t.label}</p>
                <p className="text-xs opacity-80">{t.timing}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Alert */}
        <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-8">
          <FiAlertCircle size={18} className="text-amber-600 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-amber-800">
            Cancellation windows are calculated from your <strong>check-in date</strong>, not the booking date. Always check the specific hotel's cancellation terms on the booking page — some properties may have stricter policies.
          </p>
        </div>

        {/* Sections */}
        <div className="space-y-6">
          {sections.map((s, i) => (
            <div key={i} className="card p-6">
              <h2 className="text-base font-bold text-slate-800 mb-4">{s.title}</h2>
              <ul className="space-y-2">
                {s.content.map((line, j) => (
                  <li key={j} className="flex items-start gap-2.5 text-sm text-slate-600">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-400 flex-shrink-0 mt-1.5" />
                    {line}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Contact */}
        <div className="card p-6 mt-6">
          <h2 className="text-base font-bold text-slate-800 mb-4">Need Help with a Cancellation?</h2>
          <p className="text-sm text-slate-500 mb-4">Our support team is here to help you.</p>
          <div className="space-y-3">
            <a href={`mailto:${d.contact.email}`}
              className="flex items-center gap-3 text-sm text-slate-700 hover:text-primary-600 transition-colors">
              <div className="w-9 h-9 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center flex-shrink-0">
                <FiMail size={15} />
              </div>
              <div>
                <p className="font-semibold">{d.contact.email}</p>
                <p className="text-xs text-slate-400">Email support</p>
              </div>
            </a>
            <a href={`tel:${d.contact.phone}`}
              className="flex items-center gap-3 text-sm text-slate-700 hover:text-primary-600 transition-colors">
              <div className="w-9 h-9 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center flex-shrink-0">
                <FiPhone size={15} />
              </div>
              <div>
                <p className="font-semibold">{d.contact.phone}</p>
                <p className="text-xs text-slate-400">Phone support</p>
              </div>
            </a>
            <div className="flex items-center gap-3 text-sm text-slate-700">
              <div className="w-9 h-9 bg-violet-50 text-violet-600 rounded-xl flex items-center justify-center flex-shrink-0">
                <FiClock size={15} />
              </div>
              <div>
                <p className="font-semibold">{d.supportHours.weekdays}</p>
                <p className="text-xs text-slate-400">Weekends: {d.supportHours.weekend}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default CancellationPage;
