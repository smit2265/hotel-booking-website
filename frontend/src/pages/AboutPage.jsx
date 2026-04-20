import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { FiHome, FiHeart, FiUsers, FiAward, FiMapPin, FiStar, FiMail, FiPhone, FiClock, FiLinkedin, FiTwitter, FiFacebook, FiInstagram, FiShield, FiTrendingUp, FiCheckCircle } from 'react-icons/fi/index.js';
import { MdHotel } from 'react-icons/md/index.js';
import defaultAdminDetails from '../data/adminDetails';
import { Link } from 'react-router-dom';

const AboutPage = () => {
  const d = defaultAdminDetails;

  const stats = [
    { icon: FiHome,        value: d.metrics.hotels,           label: 'Hotels Listed',    color: 'bg-blue-50 text-blue-600' },
    { icon: FiUsers,       value: d.metrics.customers,        label: 'Happy Guests',     color: 'bg-emerald-50 text-emerald-600' },
    { icon: FiMapPin,      value: d.metrics.cities,           label: 'Cities Covered',   color: 'bg-violet-50 text-violet-600' },
    { icon: FiStar,        value: d.metrics.rating,           label: 'Average Rating',   color: 'bg-amber-50 text-amber-600' },
  ];

  const values = [
    { icon: FiAward,       title: 'Best Price Guarantee',  desc: 'We ensure you always get the most competitive prices on hotels across India — no hidden fees, no surprises.' },
    { icon: FiShield,      title: 'Verified Properties',   desc: 'Every hotel on our platform is manually reviewed and approved before listing to ensure quality standards.' },
    { icon: FiUsers,       title: 'Dedicated Support',     desc: `Our support team is available ${d.supportHours.weekdays} to help with any booking queries or issues.` },
    { icon: FiTrendingUp,  title: 'Partner Growth',        desc: 'We empower hotel partners with real-time dashboards, booking analytics, and transparent 85% revenue sharing.' },
    { icon: FiHeart,       title: 'Guest First',           desc: 'From easy cancellations to instant confirmations, every feature is built around making your stay seamless.' },
    { icon: FiCheckCircle, title: 'Transparent Pricing',   desc: 'What you see is what you pay. Discounts, taxes, and final amounts are always shown clearly before booking.' },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      {/* Hero */}
      <div className="py-20 px-4 text-center text-white relative overflow-hidden bg-gradient-to-r from-primary-700 to-primary-600">
        <div className="absolute inset-0 opacity-10"
          style={{ backgroundImage: 'radial-gradient(circle at 20% 50%, white 1px, transparent 1px), radial-gradient(circle at 80% 20%, white 1px, transparent 1px)', backgroundSize: '60px 60px' }} />
        <div className="relative max-w-3xl mx-auto">
          <div className="flex items-center justify-center gap-3 mb-6">
            <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center">
              <MdHotel size={28} className="text-white" />
            </div>
            <h1 className="text-4xl md:text-5xl font-black text-white">{d.company.name}</h1>
          </div>
          <p className="text-primary-200 text-lg max-w-xl mx-auto leading-relaxed">{d.company.tagline}</p>
          <div className="flex items-center justify-center gap-2 mt-4 text-primary-200 text-sm">
            <FiMapPin size={14} /> {d.company.headquarters} &nbsp;·&nbsp; Est. {d.company.established}
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 -mt-8 mb-16 relative z-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {stats.map((s, i) => {
            const Icon = s.icon;
            return (
              <div key={i} className="card p-5 text-center hover:-translate-y-1 transition-all duration-300">
                <div className={`w-11 h-11 ${s.color} rounded-xl flex items-center justify-center mx-auto mb-3`}>
                  <Icon size={20} />
                </div>
                <p className="text-2xl font-black text-slate-800">{s.value}</p>
                <p className="text-xs text-slate-500 mt-1 font-medium">{s.label}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Story */}
      <div className="py-14 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid md:grid-cols-2 gap-14 items-center">
            <div>
              <p className="text-primary-600 font-semibold text-xs mb-2 uppercase tracking-widest">Our Story</p>
              <h2 className="text-3xl font-black text-slate-800 mb-6">Built for Indian Travelers</h2>
              <div className="space-y-4 text-slate-600 leading-relaxed text-sm">
                <p>
                  Founded in <strong className="text-slate-800">{d.company.established}</strong> and headquartered in <strong className="text-slate-800">{d.company.headquarters}</strong>, {d.company.name} was built with one goal — making hotel booking in India simple, transparent, and trustworthy.
                </p>
                <p>
                  We connect travelers with <strong className="text-slate-800">{d.metrics.hotels} verified hotels</strong> across <strong className="text-slate-800">{d.metrics.cities} cities</strong>, from budget stays to luxury resorts. Every property is reviewed before listing so you always know what you're booking.
                </p>
                <p>
                  With over <strong className="text-slate-800">{d.metrics.customers} guests</strong> served and a <strong className="text-slate-800">{d.metrics.rating}★ average rating</strong>, we're proud to be a platform travelers and hotel partners trust equally.
                </p>
              </div>
            </div>
            <div className="rounded-2xl overflow-hidden shadow-xl">
              <img
                src="https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800"
                alt="Hotel lobby"
                className="w-full h-72 object-cover"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Values */}
      <div className="py-14 bg-slate-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <p className="text-primary-600 font-semibold text-xs mb-2 uppercase tracking-widest">What We Stand For</p>
            <h2 className="text-3xl font-black text-slate-800">Our Core Values</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-5">
            {values.map((v, i) => {
              const Icon = v.icon;
              return (
                <div key={i} className="card p-6 hover:-translate-y-1 transition-all duration-300">
                  <div className="w-11 h-11 bg-primary-50 text-primary-600 rounded-xl flex items-center justify-center mb-4">
                    <Icon size={20} />
                  </div>
                  <h3 className="font-bold text-slate-800 mb-2">{v.title}</h3>
                  <p className="text-slate-500 text-sm leading-relaxed">{v.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Mission */}
      <div className="py-14 bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
          <p className="text-primary-600 font-semibold text-xs mb-2 uppercase tracking-widest">Our Mission</p>
          <h2 className="text-3xl font-black text-slate-800 mb-8">What Drives Us</h2>
          <div className="rounded-2xl p-8 text-white relative overflow-hidden"
            style={{ background: 'linear-gradient(135deg, #1d4ed8, #2563eb, #7c3aed)' }}>
            <div className="absolute top-0 right-0 w-32 h-32 rounded-full opacity-10"
              style={{ background: 'radial-gradient(circle, white, transparent)', transform: 'translate(30%, -30%)' }} />
            <p className="text-lg leading-relaxed relative z-10 italic font-medium">
              "To make travel accessible, seamless, and memorable for every Indian traveler — while empowering hotel partners with fair technology, transparent earnings, and real growth."
            </p>
            <p className="text-blue-200 text-sm mt-4 relative z-10 font-semibold">— {d.team.founder.name}, {d.team.founder.position}</p>
          </div>
        </div>
      </div>

      {/* Founder */}
      <div className="py-14 bg-slate-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-10">
            <p className="text-primary-600 font-semibold text-xs mb-2 uppercase tracking-widest">Leadership</p>
            <h2 className="text-3xl font-black text-slate-800">Meet the Founder</h2>
          </div>
          <div className="card p-8 flex flex-col sm:flex-row items-center gap-8">
            <div className="w-24 h-24 rounded-2xl flex-shrink-0 flex items-center justify-center text-white text-3xl font-black shadow-lg"
              style={{ background: 'linear-gradient(135deg, #2563eb, #7c3aed)' }}>
              {d.team.founder.name.charAt(0)}
            </div>
            <div className="flex-1 text-center sm:text-left">
              <h3 className="text-xl font-black text-slate-800">{d.team.founder.name}</h3>
              <p className="text-primary-600 font-semibold text-sm mb-3">{d.team.founder.position}</p>
              <p className="text-slate-500 text-sm leading-relaxed mb-4">{d.team.founder.bio}</p>
              <a href={`mailto:${d.contact.email}`}
                className="inline-flex items-center gap-2 text-sm text-primary-600 hover:text-primary-700 font-medium hover:underline">
                <FiMail size={14} /> {d.contact.email}
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Contact & Info */}
      <div className="py-14 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-10">
            <p className="text-primary-600 font-semibold text-xs mb-2 uppercase tracking-widest">Get in Touch</p>
            <h2 className="text-3xl font-black text-slate-800">Contact & Company Info</h2>
          </div>

          <div className="grid md:grid-cols-3 gap-5 mb-6">
            <div className="card p-6">
              <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center mb-4">
                <FiMail size={18} />
              </div>
              <p className="text-xs text-slate-400 font-medium mb-1 uppercase tracking-wide">Email</p>
              <a href={`mailto:${d.contact.email}`} className="text-slate-800 font-semibold text-sm hover:text-primary-600 transition-colors break-all">
                {d.contact.email}
              </a>
              <p className="text-xs text-slate-400 mt-1">Direct founder contact</p>
            </div>

            <div className="card p-6">
              <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center mb-4">
                <FiPhone size={18} />
              </div>
              <p className="text-xs text-slate-400 font-medium mb-1 uppercase tracking-wide">Phone</p>
              <a href={`tel:${d.contact.phone}`} className="text-slate-800 font-semibold text-sm hover:text-primary-600 transition-colors">
                {d.contact.phone}
              </a>
              <p className="text-xs text-slate-400 mt-1">Customer support line</p>
            </div>

            <div className="card p-6">
              <div className="w-10 h-10 bg-violet-50 text-violet-600 rounded-xl flex items-center justify-center mb-4">
                <FiClock size={18} />
              </div>
              <p className="text-xs text-slate-400 font-medium mb-1 uppercase tracking-wide">Support Hours</p>
              <p className="text-slate-800 font-semibold text-sm">{d.supportHours.weekdays}</p>
              <p className="text-xs text-slate-400 mt-1">Weekends: {d.supportHours.weekend}</p>
            </div>
          </div>

          <div className="card p-6">
            <div className="grid sm:grid-cols-2 gap-6">
              <div>
                <p className="text-xs text-slate-400 font-medium mb-3 uppercase tracking-wide">Registered Office</p>
                <div className="space-y-1 text-sm text-slate-600">
                  <p className="font-bold text-slate-800">HotelHub Pvt Ltd</p>
                  <p className="flex items-center gap-2"><FiMapPin size={13} className="text-slate-400" />{d.contact.address.city}, {d.contact.address.state} — {d.contact.address.pincode}</p>
                  <p className="text-slate-400">{d.contact.address.country}</p>
                </div>
              </div>
              <div>
                <p className="text-xs text-slate-400 font-medium mb-3 uppercase tracking-wide">Follow Us</p>
                <div className="flex gap-3">
                  {[
                    { icon: FiFacebook,  url: d.social.facebook,  label: 'Facebook' },
                    { icon: FiTwitter,   url: d.social.twitter,   label: 'Twitter' },
                    { icon: FiInstagram, url: d.social.instagram, label: 'Instagram' },
                    { icon: FiLinkedin,  url: d.social.linkedin,  label: 'LinkedIn' },
                  ].map((s, i) => {
                    const Icon = s.icon;
                    return (
                      <a key={i} href={s.url} target="_blank" rel="noopener noreferrer" title={s.label}
                        className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-primary-50 hover:text-primary-600 flex items-center justify-center text-slate-500 transition-colors">
                        <Icon size={17} />
                      </a>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Legal Links */}
      <div className="py-10 bg-slate-50 border-t border-slate-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <p className="text-xs text-slate-400 font-semibold uppercase tracking-widest text-center mb-6">Legal & Policies</p>
          <div className="grid sm:grid-cols-3 gap-4">
            <Link to="/privacy-policy"
              className="card p-5 hover:-translate-y-0.5 transition-all duration-200 hover:shadow-card-hover group">
              <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center mb-3">
                <FiShield size={18} />
              </div>
              <h3 className="font-bold text-slate-800 text-sm mb-1 group-hover:text-primary-600 transition-colors">Privacy Shield</h3>
              <p className="text-xs text-slate-500 leading-relaxed">How we collect, use, and protect your personal data on our platform.</p>
              <span className="text-xs text-primary-600 font-semibold mt-3 inline-block">Read Policy →</span>
            </Link>
            <Link to="/terms"
              className="card p-5 hover:-translate-y-0.5 transition-all duration-200 hover:shadow-card-hover group">
              <div className="w-10 h-10 bg-slate-100 text-slate-600 rounded-xl flex items-center justify-center mb-3">
                <FiCheckCircle size={18} />
              </div>
              <h3 className="font-bold text-slate-800 text-sm mb-1 group-hover:text-primary-600 transition-colors">Terms of Use</h3>
              <p className="text-xs text-slate-500 leading-relaxed">Rules and guidelines governing your use of the HotelHub platform.</p>
              <span className="text-xs text-primary-600 font-semibold mt-3 inline-block">Read Terms →</span>
            </Link>
            <Link to="/cancellation-policy"
              className="card p-5 hover:-translate-y-0.5 transition-all duration-200 hover:shadow-card-hover group">
              <div className="w-10 h-10 bg-red-50 text-red-500 rounded-xl flex items-center justify-center mb-3">
                <FiHeart size={18} />
              </div>
              <h3 className="font-bold text-slate-800 text-sm mb-1 group-hover:text-primary-600 transition-colors">Cancellations</h3>
              <p className="text-xs text-slate-500 leading-relaxed">Refund windows, how to cancel, and what to expect after cancellation.</p>
              <span className="text-xs text-primary-600 font-semibold mt-3 inline-block">Read Policy →</span>
            </Link>
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className="py-16 text-white text-center relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #0f172a, #1e293b)' }}>
        <div className="max-w-2xl mx-auto px-4 relative z-10">
          <h2 className="text-3xl font-black mb-3">Ready to Book Your Stay?</h2>
          <p className="text-slate-400 mb-8">Join {d.metrics.customers} guests who trust {d.company.name} for their travels across India.</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/hotels" className="btn btn-primary btn-lg">Explore Hotels</Link>
            <Link to="/contact" className="btn btn-lg border border-slate-600 text-slate-300 hover:bg-slate-700">Contact Us</Link>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default AboutPage;
