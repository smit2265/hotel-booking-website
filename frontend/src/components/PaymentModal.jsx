import { useState, useEffect } from 'react';
import { paymentService } from '../services/paymentService';
import { bookingService } from '../services/bookingService';

const STEPS = ['Creating Order', 'Processing Payment', 'Confirming Booking'];

const BANKS = [
  'State Bank of India (SBI)',
  'HDFC Bank',
  'ICICI Bank',
  'Axis Bank',
  'Punjab National Bank (PNB)',
  'Kotak Mahindra Bank',
  'Yes Bank',
  'IndusInd Bank',
  'Bank of Baroda',
  'Canara Bank',
  'Union Bank of India',
  'Bank of India',
  'IDFC First Bank',
  'Federal Bank',
  'South Indian Bank',
];

const formatCard = v => v.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim();
const formatExpiry = v => {
  const d = v.replace(/\D/g, '').slice(0, 4);
  return d.length > 2 ? d.slice(0, 2) + '/' + d.slice(2) : d;
};
const getCardType = n => {
  const num = n.replace(/\s/g, '');
  if (/^4/.test(num)) return { name: 'VISA', color: 'from-blue-700 to-blue-900' };
  if (/^5[1-5]/.test(num)) return { name: 'MASTERCARD', color: 'from-red-600 to-orange-500' };
  if (/^3[47]/.test(num)) return { name: 'AMEX', color: 'from-green-600 to-teal-700' };
  if (/^6/.test(num)) return { name: 'RUPAY', color: 'from-orange-600 to-red-700' };
  return { name: 'CARD', color: 'from-indigo-600 to-purple-700' };
};

const PaymentModal = ({ isOpen, onClose, booking, totalAmount, onPaymentSuccess, onPaymentError }) => {
  const [tab, setTab] = useState('card');
  const [card, setCard] = useState({ number: '', expiry: '', cvv: '', name: '' });
  const [upi, setUpi] = useState('');
  const [bank, setBank] = useState('');
  const [netBankCreds, setNetBankCreds] = useState({ userId: '', password: '' });
  const [stage, setStage] = useState('form');
  const [currentStep, setCurrentStep] = useState(0);
  const [receipt, setReceipt] = useState(null);
  const [errors, setErrors] = useState({});

  // Close on Escape key
  useEffect(() => {
    const handler = () => { if (stage === 'form') onClose(); };
    document.addEventListener('kb:escape', handler);
    return () => document.removeEventListener('kb:escape', handler);
  }, [stage, onClose]);

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      setCard({ number: '', expiry: '', cvv: '', name: '' });
      setUpi('');
      setBank('');
      setNetBankCreds({ userId: '', password: '' });
      setStage('form');
      setErrors({});
      setTab('card');
    }
  }, [isOpen]);

  const cardType = getCardType(card.number);

  const validate = () => {
    const e = {};

    if (tab === 'card') {
      const raw = card.number.replace(/\s/g, '');
      if (raw.length !== 16) e.number = 'Card number must be exactly 16 digits';

      if (!card.expiry || card.expiry.length < 5) {
        e.expiry = 'Enter expiry in MM/YY format';
      } else {
        const [mm, yy] = card.expiry.split('/').map(Number);
        const now = new Date();
        const curMonth = now.getMonth() + 1;
        const curYear = now.getFullYear() % 100;
        if (mm < 1 || mm > 12) e.expiry = 'Month must be between 01 and 12';
        else if (yy < curYear || (yy === curYear && mm < curMonth)) e.expiry = 'Card has expired';
      }

      if (card.cvv.length < 3) e.cvv = 'CVV must be 3 or 4 digits';
      if (!card.name.trim()) e.name = 'Name on card is required';
      else if (card.name.trim().length < 3) e.name = 'Enter full name as on card';
    }

    if (tab === 'upi') {
      if (!upi.trim()) e.upi = 'UPI ID is required';
      else if (!/^[a-zA-Z0-9._\-]{3,}@[a-zA-Z]{3,}$/.test(upi.trim())) e.upi = 'Enter a valid UPI ID (e.g. name@okicici, 9876543210@paytm)';
    }

    if (tab === 'netbanking') {
      if (!bank) e.bank = 'Please select your bank';
      if (!netBankCreds.userId.trim()) e.userId = 'Net Banking User ID is required';
      if (!netBankCreds.password.trim()) e.password = 'Net Banking Password is required';
    }

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handlePay = async () => {
    if (!validate()) return;
    setStage('processing');
    setCurrentStep(0);
    try {
      const response = await bookingService.createBooking(booking);
      const bookingId = response.booking._id;
      await new Promise(r => setTimeout(r, 500));

      setCurrentStep(1);
      const orderData = await paymentService.createOrder(bookingId, totalAmount, tab);
      await new Promise(r => setTimeout(r, 300));

      setCurrentStep(2);
      await paymentService.verifyPayment(orderData.orderId, orderData.paymentId, orderData.signature, bookingId);

      setReceipt({
        paymentId: orderData.paymentId,
        orderId: orderData.orderId,
        method: tab,
        amount: totalAmount,
        time: new Date().toLocaleString('en-IN'),
      });
      setStage('success');
      setTimeout(() => onPaymentSuccess({ paymentId: orderData.paymentId }), 500);
    } catch (err) {
      onPaymentError(err.message || 'Payment failed');
      setStage('form');
    }
  };

  const inputCls = (field) =>
    `w-full border rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-indigo-300 focus:border-indigo-400 outline-none transition ${errors[field] ? 'border-red-400 bg-red-50' : 'border-gray-200 bg-white'}`;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden max-h-[95vh] flex flex-col"
        style={{ animation: 'scaleIn 0.25s ease-out' }}>

        {/* Header */}
        <div className="px-6 py-4 flex items-center justify-between flex-shrink-0"
          style={{ background: 'linear-gradient(135deg, #4338ca, #6366f1)' }}>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-white rounded-lg flex items-center justify-center shadow">
              <span className="text-indigo-600 font-black text-sm">R</span>
            </div>
            <div>
              <p className="text-white font-bold text-sm">Razorpay</p>
              <p className="text-indigo-200 text-xs">Secure Payment Gateway</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-indigo-200 text-xs">Total Amount</p>
            <p className="text-white font-black text-xl">₹{totalAmount?.toLocaleString('en-IN')}</p>
          </div>
        </div>

        <div className="overflow-y-auto flex-1">

          {/* ── FORM ── */}
          {stage === 'form' && (
            <div>
              {/* Merchant row */}
              <div className="px-6 py-3 border-b bg-gray-50 flex items-center gap-3">
                <div className="w-9 h-9 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-700 font-bold text-sm">H</div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-800 truncate">HotelHub Booking</p>
                  <p className="text-xs text-gray-500 truncate">{booking?.guestDetails?.email || 'guest@demo.com'}</p>
                </div>
              </div>

              {/* Tabs */}
              <div className="flex border-b">
                {[
                  { id: 'card', label: '💳 Card' },
                  { id: 'upi', label: '📱 UPI' },
                  { id: 'netbanking', label: '🏦 Net Banking' },
                ].map(t => (
                  <button key={t.id} onClick={() => { setTab(t.id); setErrors({}); }}
                    className={`flex-1 py-3 text-xs font-semibold transition-colors border-b-2 ${
                      tab === t.id ? 'border-indigo-600 text-indigo-600 bg-indigo-50' : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                    }`}>
                    {t.label}
                  </button>
                ))}
              </div>

              <div className="p-6 space-y-4">

                {/* ── CARD TAB ── */}
                {tab === 'card' && (
                  <>
                    {/* Card preview */}
                    <div className={`bg-gradient-to-br ${cardType.color} rounded-2xl p-5 text-white shadow-lg select-none`}>
                      <div className="flex justify-between items-start mb-5">
                        <div className="flex gap-1">
                          <div className="w-7 h-5 bg-yellow-400 rounded-sm opacity-90" />
                          <div className="w-7 h-5 bg-yellow-300 rounded-sm opacity-60 -ml-3" />
                        </div>
                        <span className="text-sm font-black tracking-wider opacity-90">{cardType.name}</span>
                      </div>
                      <p className="text-lg font-mono tracking-[0.2em] mb-4">
                        {card.number || '•••• •••• •••• ••••'}
                      </p>
                      <div className="flex justify-between text-xs opacity-80">
                        <div>
                          <p className="text-[10px] uppercase opacity-60 mb-0.5">Card Holder</p>
                          <p className="font-semibold uppercase">{card.name || 'YOUR NAME'}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-[10px] uppercase opacity-60 mb-0.5">Expires</p>
                          <p className="font-semibold">{card.expiry || 'MM/YY'}</p>
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-gray-600 mb-1 block">Card Number <span className="text-red-500">*</span></label>
                      <input className={inputCls('number')} value={card.number}
                        onChange={e => setCard({ ...card, number: formatCard(e.target.value) })}
                        placeholder="1234 5678 9012 3456" maxLength={19} />
                      {errors.number && <p className="text-red-500 text-xs mt-1">{errors.number}</p>}
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs font-semibold text-gray-600 mb-1 block">Expiry Date <span className="text-red-500">*</span></label>
                        <input className={inputCls('expiry')} value={card.expiry}
                          onChange={e => setCard({ ...card, expiry: formatExpiry(e.target.value) })}
                          placeholder="MM/YY" maxLength={5} />
                        {errors.expiry && <p className="text-red-500 text-xs mt-1">{errors.expiry}</p>}
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-gray-600 mb-1 block">CVV <span className="text-red-500">*</span></label>
                        <input className={inputCls('cvv')} value={card.cvv}
                          onChange={e => setCard({ ...card, cvv: e.target.value.replace(/\D/g, '').slice(0, 4) })}
                          placeholder="•••" type="password" maxLength={4} autoComplete="off" />
                        {errors.cvv && <p className="text-red-500 text-xs mt-1">{errors.cvv}</p>}
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-gray-600 mb-1 block">Name on Card <span className="text-red-500">*</span></label>
                      <input className={inputCls('name')} value={card.name}
                        onChange={e => setCard({ ...card, name: e.target.value })}
                        placeholder="Full name as printed on card" />
                      {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
                    </div>
                  </>
                )}

                {/* ── UPI TAB ── */}
                {tab === 'upi' && (
                  <>
                    <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-4 text-sm text-indigo-700">
                      <p className="font-semibold mb-1">Pay via UPI ID</p>
                      <p className="text-xs text-indigo-500">Enter your UPI ID linked to any bank account or UPI app (GPay, PhonePe, Paytm, BHIM, etc.)</p>
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-gray-600 mb-1 block">UPI ID <span className="text-red-500">*</span></label>
                      <input className={inputCls('upi')} value={upi}
                        onChange={e => { setUpi(e.target.value); setErrors({}); }}
                        placeholder="yourname@upi  /  9876543210@paytm" />
                      {errors.upi
                        ? <p className="text-red-500 text-xs mt-1">{errors.upi}</p>
                        : <p className="text-gray-400 text-xs mt-1">Format: username@bankname (e.g. john@okicici)</p>
                      }
                    </div>

                    <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-700">
                      ⚠️ A payment request will be sent to your UPI app. Approve it within 5 minutes.
                    </div>
                  </>
                )}

                {/* ── NET BANKING TAB ── */}
                {tab === 'netbanking' && (
                  <>
                    <div>
                      <label className="text-xs font-semibold text-gray-600 mb-1 block">Select Your Bank <span className="text-red-500">*</span></label>
                      <select className={inputCls('bank')} value={bank}
                        onChange={e => { setBank(e.target.value); setNetBankCreds({ userId: '', password: '' }); setErrors({}); }}>
                        <option value="">-- Select Bank --</option>
                        {BANKS.map(b => <option key={b} value={b}>{b}</option>)}
                      </select>
                      {errors.bank && <p className="text-red-500 text-xs mt-1">{errors.bank}</p>}
                    </div>

                    {bank && (
                      <>
                        <div className="bg-blue-50 border border-blue-100 rounded-xl p-3 text-xs text-blue-700">
                          🏦 You are logging into <strong>{bank}</strong> Net Banking portal
                        </div>

                        <div>
                          <label className="text-xs font-semibold text-gray-600 mb-1 block">Net Banking User ID <span className="text-red-500">*</span></label>
                          <input className={inputCls('userId')} value={netBankCreds.userId}
                            onChange={e => { setNetBankCreds({ ...netBankCreds, userId: e.target.value }); setErrors({}); }}
                            placeholder="Enter your Net Banking User ID" autoComplete="off" />
                          {errors.userId && <p className="text-red-500 text-xs mt-1">{errors.userId}</p>}
                        </div>

                        <div>
                          <label className="text-xs font-semibold text-gray-600 mb-1 block">Net Banking Password <span className="text-red-500">*</span></label>
                          <input className={inputCls('password')} value={netBankCreds.password}
                            onChange={e => { setNetBankCreds({ ...netBankCreds, password: e.target.value }); setErrors({}); }}
                            placeholder="Enter your Net Banking Password"
                            type="password" autoComplete="off" />
                          {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
                        </div>

                        <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-700">
                          ⚠️ Never share your Net Banking credentials with anyone. This is a demo — no real credentials are stored.
                        </div>
                      </>
                    )}
                  </>
                )}

                <button onClick={handlePay}
                  className="w-full text-white py-3.5 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 shadow-lg mt-2 active:scale-[0.98]"
                  style={{ background: 'linear-gradient(135deg, #4338ca, #6366f1)' }}>
                  🔒 Pay ₹{totalAmount?.toLocaleString('en-IN')}
                </button>
                <button onClick={onClose} className="w-full text-gray-400 text-xs hover:text-gray-600 transition-colors py-1">
                  Cancel Payment
                </button>
              </div>
            </div>
          )}

          {/* ── PROCESSING ── */}
          {stage === 'processing' && (
            <div className="px-6 py-14 flex flex-col items-center gap-6">
              <div className="relative w-20 h-20">
                <div className="absolute inset-0 border-4 border-indigo-100 rounded-full" />
                <div className="absolute inset-0 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
                <div className="absolute inset-3 bg-indigo-50 rounded-full flex items-center justify-center">
                  <span className="text-indigo-600 text-xl font-bold">₹</span>
                </div>
              </div>
              <div className="text-center">
                <p className="font-bold text-gray-800 text-lg">{STEPS[currentStep]}</p>
                <p className="text-gray-500 text-sm mt-1">Please do not close this window</p>
              </div>
              <div className="w-full bg-gray-50 rounded-2xl p-4 space-y-3">
                {STEPS.map((s, i) => (
                  <div key={i} className={`flex items-center gap-3 text-sm transition-all duration-500 ${
                    i < currentStep ? 'text-green-600' : i === currentStep ? 'text-indigo-600 font-semibold' : 'text-gray-400'
                  }`}>
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center text-xs flex-shrink-0 transition-all ${
                      i < currentStep ? 'border-green-500 bg-green-500 text-white' : i === currentStep ? 'border-indigo-500 bg-indigo-50' : 'border-gray-200'
                    }`}>
                      {i < currentStep ? '✓' : i + 1}
                    </div>
                    {s}
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                {STEPS.map((_, i) => (
                  <div key={i} className={`h-1.5 rounded-full transition-all duration-500 ${i <= currentStep ? 'bg-indigo-600 w-8' : 'bg-gray-200 w-4'}`} />
                ))}
              </div>
            </div>
          )}

          {/* ── SUCCESS ── */}
          {stage === 'success' && receipt && (
            <div className="px-6 py-10 flex flex-col items-center gap-5 text-center">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center"
                style={{ animation: 'scaleIn 0.3s ease-out' }}>
                <span className="text-green-500 text-4xl font-bold">✓</span>
              </div>
              <div>
                <p className="text-2xl font-black text-gray-800">Payment Successful!</p>
                <p className="text-gray-500 text-sm mt-1">Your booking is confirmed</p>
              </div>
              <div className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-left space-y-2.5">
                  {[
                    ['Status', <span className="text-green-600 font-bold">✓ Paid</span>],
                    ['Amount', <span className="font-bold text-gray-800">₹{receipt.amount?.toLocaleString('en-IN')}</span>],
                    ['Method', <span className="font-medium capitalize text-gray-700">{receipt.method === 'card' ? '💳 Card' : receipt.method === 'upi' ? '📱 UPI' : '🏦 Net Banking'}</span>],
                    ['Guests', booking?.numberOfGuests || booking?.guests || 1],
                  ].map(([label, val], i) => (
                    <div key={i} className="flex justify-between text-sm">
                      <span className="text-gray-500">{label}</span>{val}
                    </div>
                  ))}
                <div className="border-t border-gray-200 pt-2.5 space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-500">Payment ID</span>
                    <span className="font-mono text-gray-600">{receipt.paymentId?.slice(0, 20)}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-500">Order ID</span>
                    <span className="font-mono text-gray-600">{receipt.orderId?.slice(0, 20)}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-500">Date & Time</span>
                    <span className="text-gray-600">{receipt.time}</span>
                  </div>
                </div>
              </div>
              <p className="text-xs text-gray-400 animate-pulse">Redirecting to your booking...</p>
            </div>
          )}
        </div>

        {/* Footer */}
        {stage === 'form' && (
          <div className="px-6 py-3 bg-gray-50 border-t flex items-center justify-center gap-3 flex-shrink-0">
            <span className="text-xs text-gray-500">🔒 256-bit SSL</span>
            <span className="text-gray-300">|</span>
            <span className="text-xs text-gray-500">Powered by Razorpay</span>
            <span className="text-gray-300">|</span>
            <span className="text-xs text-gray-500">PCI DSS Compliant</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default PaymentModal;
