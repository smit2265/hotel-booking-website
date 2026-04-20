import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { FiShield, FiMail, FiMapPin } from 'react-icons/fi/index.js';
import defaultAdminDetails from '../data/adminDetails';

const PrivacyPage = () => {
  const d = defaultAdminDetails;

  const sections = [
    {
      title: '1. Information We Collect',
      content: [
        'Personal details you provide during registration: name, email address, phone number.',
        'Booking information: check-in/check-out dates, number of guests, room preferences, payment method type.',
        'Usage data: pages visited, search queries, device type, browser, and IP address.',
        'Reviews and feedback you submit on the platform.',
      ],
    },
    {
      title: '2. How We Use Your Information',
      content: [
        'To process and confirm your hotel bookings.',
        'To send booking confirmations, invoices, and support communications via email.',
        'To personalise your experience and show relevant hotel recommendations.',
        'To improve our platform, fix bugs, and analyse usage trends.',
        'To comply with legal obligations and prevent fraud.',
      ],
    },
    {
      title: '3. Data Sharing',
      content: [
        'We share your booking details with the hotel partner you book with — only what is necessary to fulfil your stay.',
        'We do not sell your personal data to third parties.',
        'We may share anonymised, aggregated data for analytics purposes.',
        'We may disclose data if required by law or a valid government request.',
      ],
    },
    {
      title: '4. Data Security',
      content: [
        'All data is transmitted over HTTPS with TLS encryption.',
        'Passwords are hashed and never stored in plain text.',
        'Payment details are not stored on our servers — transactions are processed securely.',
        'Access to user data is restricted to authorised personnel only.',
      ],
    },
    {
      title: '5. Cookies',
      content: [
        'We use cookies to keep you logged in and remember your preferences.',
        'Analytics cookies help us understand how visitors use the site.',
        'You can disable cookies in your browser settings, but some features may not work correctly.',
      ],
    },
    {
      title: '6. Your Rights',
      content: [
        'You can request a copy of the personal data we hold about you.',
        'You can ask us to correct inaccurate information.',
        'You can request deletion of your account and associated data.',
        'To exercise any of these rights, email us at ' + d.contact.email,
      ],
    },
    {
      title: '7. Data Retention',
      content: [
        'We retain your account data for as long as your account is active.',
        'Booking records are retained for 3 years for legal and accounting purposes.',
        'You may request earlier deletion subject to legal obligations.',
      ],
    },
    {
      title: '8. Changes to This Policy',
      content: [
        'We may update this Privacy Policy from time to time.',
        'Significant changes will be communicated via email or a notice on the platform.',
        'Continued use of the platform after changes constitutes acceptance of the updated policy.',
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      {/* Hero */}
      <div className="py-16 px-4 text-center text-white relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #1d4ed8 0%, #2563eb 60%, #3b82f6 100%)' }}>
        <div className="relative max-w-2xl mx-auto">
          <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-5">
            <FiShield size={26} className="text-white" />
          </div>
          <h1 className="text-4xl font-black text-white mb-3">Privacy Policy</h1>
          <p className="text-blue-100 text-sm">Last updated: January 2025 &nbsp;·&nbsp; {d.company.name}</p>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14">
        <div className="card p-8 mb-6">
          <p className="text-slate-600 text-sm leading-relaxed">
            At <strong className="text-slate-800">{d.company.name}</strong>, headquartered in <strong className="text-slate-800">{d.company.headquarters}</strong>, we are committed to protecting your privacy. This policy explains what data we collect, how we use it, and your rights as a user of our platform.
          </p>
        </div>

        <div className="space-y-6">
          {sections.map((s, i) => (
            <div key={i} className="card p-6">
              <h2 className="text-base font-bold text-slate-800 mb-4">{s.title}</h2>
              <ul className="space-y-2">
                {s.content.map((line, j) => (
                  <li key={j} className="flex items-start gap-2.5 text-sm text-slate-600">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary-400 flex-shrink-0 mt-1.5" />
                    {line}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Contact */}
        <div className="card p-6 mt-6">
          <h2 className="text-base font-bold text-slate-800 mb-4">Contact Us</h2>
          <p className="text-sm text-slate-600 mb-4">For any privacy-related queries or requests, reach out to us:</p>
          <div className="space-y-2 text-sm text-slate-600">
            <p className="flex items-center gap-2"><FiMail size={14} className="text-slate-400" />
              <a href={`mailto:${d.contact.email}`} className="text-primary-600 hover:underline">{d.contact.email}</a>
            </p>
            <p className="flex items-center gap-2"><FiMapPin size={14} className="text-slate-400" />
              {d.contact.address.city}, {d.contact.address.state} — {d.contact.address.pincode}, {d.contact.address.country}
            </p>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default PrivacyPage;
