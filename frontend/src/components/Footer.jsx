import { FiMail, FiPhone, FiMapPin, FiFacebook, FiTwitter, FiInstagram, FiLinkedin } from 'react-icons/fi/index.js';
import { MdHotel } from 'react-icons/md/index.js';
import defaultAdminDetails from '../data/adminDetails';
import { useAdmin } from '../context/AdminContext';

const Footer = () => {
  const adminDetails = defaultAdminDetails;
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-white border-t border-surface-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 lg:gap-8">

          {/* Brand Info */}
          <div className="lg:col-span-4">
            <div className="flex items-center gap-3 mb-6 group">
              <div className="w-10 h-10 bg-primary-600 text-white rounded-xl flex items-center justify-center shadow-soft transition-transform group-hover:scale-105">
                <MdHotel size={22} />
              </div>
              <h3 className="text-2xl font-bold tracking-tight text-surface-900">
                HotelHub
              </h3>
            </div>
            <p className="text-surface-500 text-sm leading-relaxed mb-6 max-w-sm">
              Your definitive partner for premium hotel experiences. Book the finest stays across India with unparalleled ease and assurance.
            </p>
            <div className="flex items-center gap-2 text-xs font-mono tracking-wider font-semibold text-surface-400 bg-surface-100 px-3 py-1.5 rounded-lg inline-flex">
              GST: {adminDetails.legal.gst}
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2 lg:col-start-6">
            <h4 className="text-surface-900 font-bold mb-6 uppercase tracking-wider text-xs">Explore</h4>
            <ul className="space-y-4">
              <li>
                <a href="/hotels" className="text-surface-500 hover:text-primary-600 font-medium text-sm transition-colors">Find a Stay</a>
              </li>
              <li>
                <a href="/deals" className="text-surface-500 hover:text-primary-600 font-medium text-sm transition-colors">Exclusive Offers</a>
              </li>
              <li>
                <a href="/about" className="text-surface-500 hover:text-primary-600 font-medium text-sm transition-colors">Our Standard</a>
              </li>
              <li>
                <a href="/signup?role=partner" className="text-surface-500 hover:text-primary-600 font-medium text-sm transition-colors">Partner With Us</a>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div className="lg:col-span-3">
            <h4 className="text-surface-900 font-bold mb-6 uppercase tracking-wider text-xs">Support</h4>
            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <div className="bg-surface-100 p-2 rounded-lg text-surface-400">
                  <FiMail size={16} />
                </div>
                <a href={`mailto:${adminDetails.contact.email}`} className="text-surface-500 text-sm font-medium hover:text-primary-600 pt-1 transition-colors">
                  {adminDetails.contact.email}
                </a>
              </li>
              <li className="flex items-start gap-3">
                <div className="bg-surface-100 p-2 rounded-lg text-surface-400">
                  <FiPhone size={16} />
                </div>
                <a href={`tel:${adminDetails.contact.phone}`} className="text-surface-500 text-sm font-medium hover:text-primary-600 pt-1 transition-colors">
                  {adminDetails.contact.phone}
                </a>
              </li>
              <li className="flex items-start gap-3">
                <div className="bg-surface-100 p-2 rounded-lg text-surface-400">
                  <FiMapPin size={16} />
                </div>
                <span className="text-surface-500 text-sm font-medium pt-1 leading-snug max-w-[200px]">
                  {adminDetails.contact.address.city}, {adminDetails.contact.address.state}
                </span>
              </li>
            </ul>
          </div>

          {/* Social Media */}
          <div className="lg:col-span-3">
            <h4 className="text-surface-900 font-bold mb-6 uppercase tracking-wider text-xs">Follow Us</h4>
            <div className="flex gap-3">
              {[
                { icon: FiFacebook, url: adminDetails.social.facebook },
                { icon: FiTwitter, url: adminDetails.social.twitter },
                { icon: FiInstagram, url: adminDetails.social.instagram },
                { icon: FiLinkedin, url: adminDetails.social.linkedin }
              ].map((social, idx) => (
                <a
                  key={idx}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-xl bg-surface-100 text-surface-400 hover:bg-primary-50 hover:text-primary-600 
                  shadow-soft hover:shadow-soft-md flex items-center justify-center transition-all duration-300"
                >
                  <social.icon size={18} />
                </a>
              ))}
            </div>

            {/* Newsletter Minimal */}
            <div className="mt-8">
              <h5 className="text-surface-900 font-bold mb-3 uppercase tracking-wider text-[10px]">Stay Updated</h5>
              <div className="flex">
                <input type="email" placeholder="Enter your email" className="w-full bg-surface-100 border border-surface-200 rounded-l-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 focus:bg-white transition-colors" />
                <button className="bg-primary-600 text-white px-4 rounded-r-xl font-semibold text-sm hover:bg-primary-700 transition-colors">
                  Join
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-surface-200 mt-16 pt-8 flex flex-col md:flex-row justify-between items-center gap-6">
          <p className="text-surface-500 text-sm font-medium">
            © {currentYear} {adminDetails.company.name}. All rights reserved.
          </p>
          <div className="flex flex-wrap justify-center gap-8">
            <a href={adminDetails.legal.privacyPolicy} className="text-surface-500 text-sm font-medium hover:text-surface-900 transition-colors">
              Privacy Shield
            </a>
            <a href={adminDetails.legal.termsAndConditions} className="text-surface-500 text-sm font-medium hover:text-surface-900 transition-colors">
              Terms of Use
            </a>
            <a href={adminDetails.legal.cancellationPolicy} className="text-surface-500 text-sm font-medium hover:text-surface-900 transition-colors">
              Cancellations
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
