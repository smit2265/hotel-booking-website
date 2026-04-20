import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { FiFileText, FiMail } from 'react-icons/fi/index.js';
import defaultAdminDetails from '../data/adminDetails';

const TermsPage = () => {
  const d = defaultAdminDetails;

  const sections = [
    {
      title: '1. Acceptance of Terms',
      content: [
        `By accessing or using ${d.company.name}, you agree to be bound by these Terms of Use.`,
        'If you do not agree with any part of these terms, you must not use our platform.',
        'These terms apply to all users — guests, hotel partners, and administrators.',
      ],
    },
    {
      title: '2. User Accounts',
      content: [
        'You must provide accurate and complete information when creating an account.',
        'You are responsible for maintaining the confidentiality of your login credentials.',
        'You must notify us immediately if you suspect unauthorised access to your account.',
        'We reserve the right to suspend or terminate accounts that violate these terms.',
      ],
    },
    {
      title: '3. Booking & Payments',
      content: [
        'All bookings are subject to availability and hotel partner confirmation.',
        'Prices displayed are inclusive of applicable taxes unless stated otherwise.',
        'Payment must be completed at the time of booking to confirm your reservation.',
        'We act as an intermediary between guests and hotel partners — the contract for stay is between you and the hotel.',
      ],
    },
    {
      title: '4. Prohibited Conduct',
      content: [
        'You may not use the platform for any unlawful purpose.',
        'You may not submit false, misleading, or fraudulent bookings or reviews.',
        'You may not attempt to reverse-engineer, scrape, or disrupt the platform.',
        'Abusive behaviour towards hotel partners, staff, or support agents is strictly prohibited.',
      ],
    },
    {
      title: '5. Reviews & Content',
      content: [
        'Reviews must be honest, based on your actual experience, and free from offensive language.',
        'We reserve the right to remove reviews that violate our content guidelines.',
        'By submitting content, you grant us a non-exclusive licence to display it on the platform.',
      ],
    },
    {
      title: '6. Partner Obligations',
      content: [
        'Hotel partners must ensure all listed information (amenities, pricing, images) is accurate.',
        'Partners must honour confirmed bookings and maintain the quality standards agreed upon listing.',
        'Partners receive 85% of the booking amount after platform fees are deducted.',
        'Fraudulent listings or misrepresentation will result in immediate account termination.',
      ],
    },
    {
      title: '7. Limitation of Liability',
      content: [
        `${d.company.name} is not liable for the quality of stay, disputes between guests and hotels, or force majeure events.`,
        'Our liability is limited to the booking amount paid through our platform.',
        'We are not responsible for third-party services linked from our platform.',
      ],
    },
    {
      title: '8. Intellectual Property',
      content: [
        `All content, logos, and design on ${d.company.name} are the intellectual property of HotelHub Pvt Ltd.`,
        'You may not reproduce, distribute, or create derivative works without written permission.',
      ],
    },
    {
      title: '9. Governing Law',
      content: [
        'These terms are governed by the laws of India.',
        `Any disputes shall be subject to the exclusive jurisdiction of courts in ${d.contact.address.city}, ${d.contact.address.state}.`,
      ],
    },
    {
      title: '10. Changes to Terms',
      content: [
        'We may update these terms at any time. Continued use of the platform constitutes acceptance.',
        'Material changes will be communicated via email or a platform notice.',
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      {/* Hero */}
      <div className="py-16 px-4 text-center text-white relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 60%, #1e3a8a 100%)' }}>
        <div className="relative max-w-2xl mx-auto">
          <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-5">
            <FiFileText size={26} className="text-white" />
          </div>
          <h1 className="text-4xl font-black text-white mb-3">Terms of Use</h1>
          <p className="text-slate-400 text-sm">Last updated: January 2025 &nbsp;·&nbsp; {d.company.name}</p>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14">
        <div className="card p-8 mb-6">
          <p className="text-slate-600 text-sm leading-relaxed">
            These Terms of Use govern your access to and use of <strong className="text-slate-800">{d.company.name}</strong>, operated by <strong className="text-slate-800">HotelHub Pvt Ltd</strong>, established in <strong className="text-slate-800">{d.company.established}</strong> and headquartered in <strong className="text-slate-800">{d.company.headquarters}</strong>. Please read these terms carefully before using our platform.
          </p>
        </div>

        <div className="space-y-6">
          {sections.map((s, i) => (
            <div key={i} className="card p-6">
              <h2 className="text-base font-bold text-slate-800 mb-4">{s.title}</h2>
              <ul className="space-y-2">
                {s.content.map((line, j) => (
                  <li key={j} className="flex items-start gap-2.5 text-sm text-slate-600">
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-400 flex-shrink-0 mt-1.5" />
                    {line}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Contact */}
        <div className="card p-6 mt-6">
          <h2 className="text-base font-bold text-slate-800 mb-3">Questions?</h2>
          <p className="text-sm text-slate-600 mb-2">For any questions about these terms, contact us at:</p>
          <a href={`mailto:${d.contact.email}`} className="inline-flex items-center gap-2 text-sm text-primary-600 hover:underline font-medium">
            <FiMail size={14} /> {d.contact.email}
          </a>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default TermsPage;
