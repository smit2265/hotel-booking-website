import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';
import { FiUser, FiLock, FiCheck, FiEye, FiEyeOff } from 'react-icons/fi/index.js';
import PasswordRules, { validatePassword } from '../../components/PasswordRules';

const UserProfile = () => {
  const { user, updateUser } = useAuth();
  const [formData, setFormData] = useState({ name: user?.name || '', email: user?.email || '', phone: (user?.phone || '').replace(/^\+91/, '') });
  const [passwordData, setPasswordData] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [msg, setMsg] = useState({ text: '', ok: true });
  const [showPass, setShowPass] = useState({ current: false, new: false, confirm: false });

  const showMsg = (text, ok = true) => { setMsg({ text, ok }); setTimeout(() => setMsg({ text: '', ok: true }), 4000); };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    try { if (!formData.phone || formData.phone.length !== 10) { showMsg('Mobile number must be exactly 10 digits', false); return; }
    const r = await axios.put('/api/auth/profile', { name: formData.name.trim(), phone: '+91' + formData.phone }); updateUser(r.data.user); showMsg('Profile updated successfully!'); }
    catch (err) { showMsg(err.response?.data?.message || 'Failed', false); }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) { showMsg('Passwords do not match', false); return; }
    if (!validatePassword(passwordData.newPassword)) { showMsg('Password does not meet all requirements', false); return; }
    try { await axios.put('/api/auth/password', { currentPassword: passwordData.currentPassword, newPassword: passwordData.newPassword }); showMsg('Password changed successfully!'); setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' }); }
    catch (err) { showMsg(err.response?.data?.message || 'Failed', false); }
  };

  return (
    <div className="space-y-5 animate-fade-in w-full">
      <div><h2 className="page-title">My Profile</h2><p className="page-subtitle">Manage your account information</p></div>

      {msg.text && (
        <div className={`p-4 rounded-xl text-sm flex items-center gap-2 ${msg.ok ? 'bg-emerald-50 border border-emerald-200 text-emerald-700' : 'bg-red-50 border border-red-200 text-red-700'}`}>
          {msg.ok && <FiCheck size={15} />} {msg.text}
        </div>
      )}

      <div className="card p-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 bg-primary-50 text-primary-600 rounded-xl flex items-center justify-center"><FiUser size={18} /></div>
          <h3 className="font-semibold text-slate-800">Profile Information</h3>
        </div>
        <form onSubmit={handleProfileUpdate} className="space-y-4">
          <div><label className="label">Full Name</label><input className="input" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} required /></div>
          <div><label className="label">Email (cannot be changed)</label><input className="input bg-slate-50" value={formData.email} disabled /></div>
          <div><label className="label">Phone Number</label>
            <div className="flex">
              <span className="inline-flex items-center px-3 bg-slate-100 border border-r-0 border-slate-200 rounded-l-xl text-slate-600 text-sm font-medium">+91</span>
              <input className="input rounded-l-none flex-1" placeholder="10-digit mobile number" value={formData.phone} maxLength={10} required onChange={e => setFormData({ ...formData, phone: e.target.value.replace(/\D/g, '').slice(0, 10) })} />
            </div>
          </div>
          <div><label className="label">Account Type</label><input className="input bg-slate-50 capitalize" value={user?.role || ''} disabled /></div>
          <button type="submit" className="btn btn-primary">Save Changes</button>
        </form>
      </div>

      <div className="card p-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center"><FiLock size={18} /></div>
          <h3 className="font-semibold text-slate-800">Change Password</h3>
        </div>
        <form onSubmit={handlePasswordChange} className="space-y-4">
          <div><label className="label">Current Password</label><div className="relative"><input type={showPass.current ? 'text' : 'password'} className="input pr-11" value={passwordData.currentPassword} onChange={e => setPasswordData({ ...passwordData, currentPassword: e.target.value })} required /><button type="button" onClick={() => setShowPass(s => ({ ...s, current: !s.current }))} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">{showPass.current ? <FiEyeOff size={16} /> : <FiEye size={16} />}</button></div></div>
          <div><label className="label">New Password</label><div className="relative"><input type={showPass.new ? 'text' : 'password'} className="input pr-11" autoComplete="new-password" value={passwordData.newPassword} onChange={e => setPasswordData({ ...passwordData, newPassword: e.target.value })} required /><button type="button" onClick={() => setShowPass(s => ({ ...s, new: !s.new }))} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">{showPass.new ? <FiEyeOff size={16} /> : <FiEye size={16} />}</button></div><PasswordRules password={passwordData.newPassword} /></div>
          <div><label className="label">Confirm Password</label><div className="relative"><input type={showPass.confirm ? 'text' : 'password'} className="input pr-11" autoComplete="new-password" value={passwordData.confirmPassword} onChange={e => setPasswordData({ ...passwordData, confirmPassword: e.target.value })} required /><button type="button" onClick={() => setShowPass(s => ({ ...s, confirm: !s.confirm }))} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">{showPass.confirm ? <FiEyeOff size={16} /> : <FiEye size={16} />}</button></div></div>
          <button type="submit" className="btn btn-primary">Change Password</button>
        </form>
      </div>
    </div>
  );
};
export default UserProfile;
