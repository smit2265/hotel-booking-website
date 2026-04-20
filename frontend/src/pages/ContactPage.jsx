import { useState } from 'react';
import Navbar from '../components/Navbar';
import { FiMail, FiPhone, FiMapPin, FiMessageSquare, FiSend, FiCheckCircle, FiAlertCircle } from 'react-icons/fi/index.js';
import { feedbackService } from '../services/feedbackService';
import defaultAdminDetails from '../data/adminDetails';

const ContactPage = () => {
  const adminDetails = defaultAdminDetails;
  const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault(); setLoading(true); setError(''); setSuccess('');
    try {
      await feedbackService.createFeedback(formData);
      setSuccess('Thank you! Your message has been sent successfully.');
      setFormData({ name: '', email: '', subject: '', message: '' });
      setTimeout(() => setSuccess(''), 5000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send message. Please try again.');
      setTimeout(() => setError(''), 5000);
    } finally { setLoading(false); }
  };

  const contactInfo = [
    { icon: FiMail,   title: 'Email Support',    value: adminDetails.contact.email,  desc: 'Official admin email' },
    { icon: FiPhone,  title: 'Customer Support', value: adminDetails.contact.phone,  desc: `Mon-Fri: ${adminDetails.supportHours.weekdays}` },
    { icon: FiMapPin, title: 'Head Office',       value: `${adminDetails.contact.address.city}, ${adminDetails.contact.address.state}`, desc: 'Corporate Headquarters' },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      {/* Hero */}
      <div className="bg-gradient-to-r from-primary-700 to-primary-600 py-14">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <p className="text-primary-200 font-semibold text-sm mb-2 uppercase tracking-wide">Contact Us</p>
          <h1 className="text-4xl font-bold text-white mb-3">Get in Touch</h1>
          <p className="text-primary-200 text-lg">We're here to help you with any questions or concerns</p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        {/* Contact Info Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-10">
          {contactInfo.map((info, i) => {
            const Icon = info.icon;
            return (
              <div key={i} className="card p-6 text-center hover:shadow-card-hover transition-all duration-300 hover:-translate-y-0.5">
                <div className="w-12 h-12 bg-primary-50 text-primary-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Icon size={22} />
                </div>
                <h3 className="font-semibold text-slate-800 mb-1">{info.title}</h3>
                <p className="text-primary-600 font-medium text-sm mb-1">{info.value}</p>
                <p className="text-xs text-slate-400">{info.desc}</p>
              </div>
            );
          })}
        </div>

        {/* Form + FAQ */}
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Form */}
          <div className="card p-8">
            <h2 className="text-xl font-bold text-slate-800 mb-6">Send us a Message</h2>

            {success && (
              <div className="mb-5 p-4 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl text-sm flex items-center gap-2">
                <FiCheckCircle size={16} /> {success}
              </div>
            )}
            {error && (
              <div className="mb-5 p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm flex items-center gap-2">
                <FiAlertCircle size={16} /> {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="label">Name</label>
                <input type="text" name="name" value={formData.name} onChange={handleChange} className="input" placeholder="Your name" required />
              </div>
              <div>
                <label className="label">Email</label>
                <input type="email" name="email" value={formData.email} onChange={handleChange} className="input" placeholder="your@email.com" required />
              </div>
              <div>
                <label className="label">Subject</label>
                <input type="text" name="subject" value={formData.subject} onChange={handleChange} className="input" placeholder="How can we help?" required />
              </div>
              <div>
                <label className="label">Message</label>
                <textarea name="message" value={formData.message} onChange={handleChange} rows="5"
                  className="input resize-none" placeholder="Tell us more about your inquiry..." required />
              </div>
              <button type="submit" disabled={loading} className="btn btn-primary w-full py-3">
                {loading ? 'Sending...' : <span className="flex items-center gap-2"><FiSend size={16} /> Send Message</span>}
              </button>
            </form>
          </div>

          {/* FAQ */}
          <div className="card p-8">
            <h2 className="text-xl font-bold text-slate-800 mb-6">Frequently Asked Questions</h2>
            <div className="space-y-5">
              {[
                { q: 'How do I book a hotel?',          a: 'Search for your destination, select dates, and choose from our list of hotels.' },
                { q: 'Can I cancel my booking?',        a: 'Yes! Each hotel has its own cancellation policy. Check the details before booking.' },
                { q: 'Are there any hidden charges?',   a: 'No! The price you see is what you pay. We believe in complete transparency.' },
                { q: 'How do I contact customer support?', a: 'You can reach us via email, phone, or this contact form. We respond within 24 hours.' },
              ].map((faq, i) => (
                <div key={i} className="border-l-4 border-primary-400 pl-4 py-1">
                  <h3 className="font-semibold text-slate-700 mb-1 text-sm">{faq.q}</h3>
                  <p className="text-slate-500 text-sm leading-relaxed">{faq.a}</p>
                </div>
              ))}
            </div>

            <div className="mt-8 p-5 bg-primary-50 rounded-xl border border-primary-100">
              <div className="flex items-center gap-2 mb-3">
                <FiMessageSquare size={16} className="text-primary-600" />
                <p className="font-semibold text-slate-700 text-sm">Still need help?</p>
              </div>
              <p className="text-slate-500 text-sm mb-3">Our support team is available during business hours.</p>
              <div className="space-y-1.5 text-sm">
                <a href={`mailto:${adminDetails.contact.email}`} className="flex items-center gap-2 text-primary-600 hover:underline">
                  <FiMail size={13} /> {adminDetails.contact.email}
                </a>
                <a href={`tel:${adminDetails.contact.phone}`} className="flex items-center gap-2 text-primary-600 hover:underline">
                  <FiPhone size={13} /> {adminDetails.contact.phone}
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactPage;
