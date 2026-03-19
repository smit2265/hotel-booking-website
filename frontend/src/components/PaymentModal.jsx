import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { paymentService } from '../services/paymentService';

const DEMO_CARD = { number: '4111 1111 1111 1111', expiry: '12/26', cvv: '123', name: 'Demo User' };

const steps = ['Processing Payment', 'Verifying Transaction', 'Confirming Booking'];

const PaymentModal = ({ isOpen, onClose, booking, totalAmount, onPaymentSuccess, onPaymentError }) => {
  const [tab, setTab] = useState('card');
  const [card, setCard] = useState(DEMO_CARD);
  const [upi, setUpi] = useState('demo@upi');
  const [bank, setBank] = useState('SBI');
  const [wallet, setWallet] = useState('Paytm');
  const [stage, setStage] = useState('form'); // form | processing | success
  const [currentStep, setCurrentStep] = useState(0);

  const formatCardNumber = (val) =>
    val.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim();

  const formatExpiry = (val) => {
    const digits = val.replace(/\D/g, '').slice(0, 4);
    return digits.length > 2 ? digits.slice(0, 2) + '/' + digits.slice(2) : digits;
  };

  const handlePay = async () => {
    if (!booking?._id) return;
    setStage('processing');
    setCurrentStep(0);

    // Animate through steps
    for (let i = 0; i < steps.length; i++) {
      setCurrentStep(i);
      await new Promise(r => setTimeout(r, 1000));
    }

    try {
      // Call backend demo order + verify
      const orderData = await paymentService.createOrder(booking._id, totalAmount, tab);
      await paymentService.verifyPayment(
        orderData.orderId,
        orderData.paymentId,
        orderData.signature,
        booking._id
      );
      setStage('success');
      setTimeout(() => onPaymentSuccess({ paymentId: orderData.paymentId }), 1500);
    } catch (err) {
      onPaymentError(err.message || 'Payment failed');
      setStage('form');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="bg-indigo-600 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
              <span className="text-white text-sm font-bold">R</span>
            </div>
            <div>
              <p className="text-white font-semibold text-sm">Razorpay</p>
              <p className="text-indigo-200 text-xs">Secure Payment Gateway</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-indigo-200 text-xs">Amount</p>
            <p className="text-white font-bold text-lg">₹{totalAmount?.toLocaleString('en-IN')}</p>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {/* ── FORM STAGE ── */}
          {stage === 'form' && (
            <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              {/* Merchant info */}
              <div className="px-6 py-3 border-b bg-gray-50 flex items-center gap-3">
                <div className="w-9 h-9 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 font-bold text-sm">H</div>
                <div>
                  <p className="text-sm font-semibold text-gray-800">Hotel Booking Platform</p>
                  <p className="text-xs text-gray-500">{booking?.guestDetails?.email || 'guest@demo.com'}</p>
                </div>
                <span className="ml-auto text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium">Test Mode</span>
              </div>

              {/* Payment method tabs */}
              <div className="flex border-b">
                {[
                  { id: 'card', label: '💳 Card' },
                  { id: 'upi', label: '📱 UPI' },
                  { id: 'netbanking', label: '🏦 Net Banking' },
                  { id: 'wallet', label: '👛 Wallet' },
                ].map(t => (
                  <button
                    key={t.id}
                    onClick={() => setTab(t.id)}
                    className={`flex-1 py-2.5 text-xs font-medium transition-colors border-b-2 ${
                      tab === t.id ? 'border-indigo-600 text-indigo-600 bg-indigo-50' : 'border-transparent text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <div className="p-6 space-y-4">
                {/* CARD */}
                {tab === 'card' && (
                  <>
                    {/* Demo card visual */}
                    <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl p-4 text-white mb-4">
                      <div className="flex justify-between items-start mb-4">
                        <span className="text-xs opacity-75">DEMO CARD</span>
                        <span className="text-sm font-bold">VISA</span>
                      </div>
                      <p className="text-lg font-mono tracking-widest mb-3">{card.number || '•••• •••• •••• ••••'}</p>
                      <div className="flex justify-between text-xs">
                        <span>{card.name || 'CARD HOLDER'}</span>
                        <span>{card.expiry || 'MM/YY'}</span>
                      </div>
                    </div>

                    <div>
                      <label className="text-xs font-medium text-gray-600 mb-1 block">Card Number</label>
                      <input
                        className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm font-mono focus:ring-2 focus:ring-indigo-300 focus:border-indigo-400 outline-none"
                        value={card.number}
                        onChange={e => setCard({ ...card, number: formatCardNumber(e.target.value) })}
                        placeholder="4111 1111 1111 1111"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs font-medium text-gray-600 mb-1 block">Expiry</label>
                        <input
                          className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-indigo-300 outline-none"
                          value={card.expiry}
                          onChange={e => setCard({ ...card, expiry: formatExpiry(e.target.value) })}
                          placeholder="MM/YY"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-medium text-gray-600 mb-1 block">CVV</label>
                        <input
                          className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-indigo-300 outline-none"
                          value={card.cvv}
                          onChange={e => setCard({ ...card, cvv: e.target.value.replace(/\D/g, '').slice(0, 3) })}
                          placeholder="123"
                          type="password"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-xs font-medium text-gray-600 mb-1 block">Name on Card</label>
                      <input
                        className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-indigo-300 outline-none"
                        value={card.name}
                        onChange={e => setCard({ ...card, name: e.target.value })}
                        placeholder="Demo User"
                      />
                    </div>
                    <p className="text-xs text-indigo-600 bg-indigo-50 rounded-lg px-3 py-2">
                      💡 Demo card pre-filled. Just click Pay.
                    </p>
                  </>
                )}

                {/* UPI */}
                {tab === 'upi' && (
                  <>
                    <div>
                      <label className="text-xs font-medium text-gray-600 mb-1 block">UPI ID</label>
                      <input
                        className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-indigo-300 outline-none"
                        value={upi}
                        onChange={e => setUpi(e.target.value)}
                        placeholder="yourname@upi"
                      />
                    </div>
                    <div className="grid grid-cols-4 gap-2 mt-2">
                      {['GPay', 'PhonePe', 'Paytm', 'BHIM'].map(app => (
                        <button
                          key={app}
                          onClick={() => setUpi(`demo@${app.toLowerCase()}`)}
                          className="border border-gray-200 rounded-lg py-2 text-xs text-gray-600 hover:border-indigo-400 hover:text-indigo-600 transition-colors"
                        >
                          {app}
                        </button>
                      ))}
                    </div>
                    <p className="text-xs text-indigo-600 bg-indigo-50 rounded-lg px-3 py-2">
                      💡 Any UPI ID works in demo mode.
                    </p>
                  </>
                )}

                {/* NET BANKING */}
                {tab === 'netbanking' && (
                  <>
                    <div className="grid grid-cols-3 gap-2">
                      {['SBI', 'HDFC', 'ICICI', 'Axis', 'PNB', 'Kotak'].map(b => (
                        <button
                          key={b}
                          onClick={() => setBank(b)}
                          className={`border rounded-lg py-3 text-xs font-medium transition-colors ${
                            bank === b ? 'border-indigo-500 bg-indigo-50 text-indigo-700' : 'border-gray-200 text-gray-600 hover:border-gray-300'
                          }`}
                        >
                          {b}
                        </button>
                      ))}
                    </div>
                    <div>
                      <label className="text-xs font-medium text-gray-600 mb-1 block">Or select other bank</label>
                      <select
                        className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-indigo-300 outline-none"
                        value={bank}
                        onChange={e => setBank(e.target.value)}
                      >
                        {['SBI', 'HDFC', 'ICICI', 'Axis', 'PNB', 'Kotak', 'Yes Bank', 'IndusInd', 'Bank of Baroda'].map(b => (
                          <option key={b}>{b}</option>
                        ))}
                      </select>
                    </div>
                    <p className="text-xs text-indigo-600 bg-indigo-50 rounded-lg px-3 py-2">
                      💡 Demo mode — no real bank login required.
                    </p>
                  </>
                )}

                {/* WALLET */}
                {tab === 'wallet' && (
                  <>
                    <div className="grid grid-cols-2 gap-3">
                      {['Paytm', 'Amazon Pay', 'PhonePe', 'MobiKwik'].map(w => (
                        <button
                          key={w}
                          onClick={() => setWallet(w)}
                          className={`border rounded-xl py-4 text-sm font-medium transition-colors ${
                            wallet === w ? 'border-indigo-500 bg-indigo-50 text-indigo-700' : 'border-gray-200 text-gray-600 hover:border-gray-300'
                          }`}
                        >
                          {w}
                        </button>
                      ))}
                    </div>
                    <p className="text-xs text-indigo-600 bg-indigo-50 rounded-lg px-3 py-2">
                      💡 Demo mode — wallet balance not deducted.
                    </p>
                  </>
                )}

                <button
                  onClick={handlePay}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-xl font-semibold text-sm transition-colors flex items-center justify-center gap-2 mt-2"
                >
                  🔒 Pay ₹{totalAmount?.toLocaleString('en-IN')}
                </button>
                <button onClick={onClose} className="w-full text-gray-400 text-xs hover:text-gray-600 transition-colors">
                  Cancel Payment
                </button>
              </div>
            </motion.div>
          )}

          {/* ── PROCESSING STAGE ── */}
          {stage === 'processing' && (
            <motion.div key="processing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="px-6 py-12 flex flex-col items-center gap-6"
            >
              <div className="relative w-16 h-16">
                <div className="absolute inset-0 border-4 border-indigo-100 rounded-full" />
                <div className="absolute inset-0 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
              </div>
              <div className="text-center">
                <p className="font-semibold text-gray-800 text-lg">{steps[currentStep]}</p>
                <p className="text-gray-400 text-sm mt-1">Please do not close this window</p>
              </div>
              <div className="flex gap-2">
                {steps.map((_, i) => (
                  <div key={i} className={`h-1.5 rounded-full transition-all duration-500 ${i <= currentStep ? 'bg-indigo-600 w-8' : 'bg-gray-200 w-4'}`} />
                ))}
              </div>
              <div className="w-full bg-gray-50 rounded-xl p-4 space-y-2">
                {steps.map((s, i) => (
                  <div key={i} className={`flex items-center gap-3 text-sm transition-colors ${i < currentStep ? 'text-green-600' : i === currentStep ? 'text-indigo-600 font-medium' : 'text-gray-300'}`}>
                    <span className="w-5 h-5 rounded-full border-2 flex items-center justify-center text-xs flex-shrink-0
                      ${i < currentStep ? 'border-green-500 bg-green-50' : i === currentStep ? 'border-indigo-500' : 'border-gray-200'}">
                      {i < currentStep ? '✓' : i + 1}
                    </span>
                    {s}
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* ── SUCCESS STAGE ── */}
          {stage === 'success' && (
            <motion.div key="success" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
              className="px-6 py-12 flex flex-col items-center gap-4 text-center"
            >
              <motion.div
                initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 200, delay: 0.1 }}
                className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center"
              >
                <span className="text-4xl">✓</span>
              </motion.div>
              <div>
                <p className="text-xl font-bold text-gray-800">Payment Successful!</p>
                <p className="text-gray-500 text-sm mt-1">₹{totalAmount?.toLocaleString('en-IN')} paid successfully</p>
              </div>
              <div className="w-full bg-green-50 border border-green-100 rounded-xl p-4 text-left space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Status</span>
                  <span className="text-green-600 font-semibold">Paid</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Amount</span>
                  <span className="font-medium">₹{totalAmount?.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Payment ID</span>
                  <span className="font-mono text-xs text-gray-600">DEMO_{Date.now().toString().slice(-8)}</span>
                </div>
              </div>
              <p className="text-xs text-gray-400">Redirecting to your booking...</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Footer */}
        {stage === 'form' && (
          <div className="px-6 py-3 bg-gray-50 border-t flex items-center justify-center gap-2">
            <span className="text-xs text-gray-400">🔒 256-bit SSL Secured</span>
            <span className="text-gray-300">|</span>
            <span className="text-xs text-gray-400">Powered by Razorpay</span>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default PaymentModal;
