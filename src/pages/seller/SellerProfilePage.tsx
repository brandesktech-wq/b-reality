import React, { useEffect, useState } from 'react';
import { AlertCircle, Camera, CheckCircle2 } from 'lucide-react';
import { SellerSidebar } from '../../components/SellerSidebar';
import { SellerAccessGuard } from '../../components/seller/SellerAccessGuard';
import { useAuth } from '../../context/AuthContext';
import { ALL_FILTER_CITIES } from '../../data/cities';
import { compressImageFileToDataUrl } from '../../utils/propertyHelpers';

export const SellerProfilePage: React.FC = () => {
  return (
    <SellerAccessGuard>
      <SellerProfileWorkspace />
    </SellerAccessGuard>
  );
};

const SellerProfileWorkspace: React.FC = () => {
  const { sellerSession, updateSellerProfile } = useAuth();

  const [fullName, setFullName] = useState(sellerSession?.fullName || '');
  const [companyName, setCompanyName] = useState(sellerSession?.companyName || '');
  const [email, setEmail] = useState(sellerSession?.email || '');
  const [phone, setPhone] = useState(sellerSession?.phone || '');
  const [city, setCity] = useState(sellerSession?.city || 'Visakhapatnam');
  const [avatar, setAvatar] = useState(sellerSession?.avatar || '');
  const [savedMsg, setSavedMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (sellerSession) {
      setFullName(sellerSession.fullName);
      setCompanyName(sellerSession.companyName || '');
      setEmail(sellerSession.email);
      setPhone(sellerSession.phone);
      if (sellerSession.city) setCity(sellerSession.city);
      if (sellerSession.avatar) setAvatar(sellerSession.avatar);
    }
  }, [sellerSession]);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setErrorMsg('');
    try {
      const dataUrl = await compressImageFileToDataUrl(file, 400, 0.82);
      setAvatar(dataUrl);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Invalid profile image file.');
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSavedMsg('');

    if (fullName.trim().length < 2) {
      setErrorMsg('Please enter your full name.');
      return;
    }

    updateSellerProfile({
      fullName,
      companyName,
      email,
      phone,
      city,
      avatar
    });
    setSavedMsg('Your Seller profile has been saved successfully!');
    window.setTimeout(() => setSavedMsg(''), 3500);
  };

  return (
    <div className="min-h-screen bg-[#F5F9F6] py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          <SellerSidebar activeKey="profile" />

          <main className="flex-1 w-full min-w-0">
            <div className="bg-white rounded-2xl border border-[#E5EBE6] p-6 sm:p-8 shadow-xs max-w-2xl">
              <div className="flex items-center justify-between pb-4 border-b border-[#E5EBE6] mb-6">
                <div>
                  <h1 className="text-xl font-bold text-[#202B24]">Seller Profile</h1>
                  <p className="text-xs text-[#748078] mt-1">
                    Update your seller contact information, agency name, and profile photo
                  </p>
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#0B6638]/10 text-[#0B6638] border border-[#0B6638]/20">
                  Seller Partner
                </span>
              </div>

              {errorMsg && (
                <div className="mb-5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {savedMsg && (
                <div className="mb-5 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-[#0B6638] font-bold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#16864A] shrink-0" />
                  <span>{savedMsg}</span>
                </div>
              )}

              <form onSubmit={handleSave} className="space-y-4">
                {/* Profile Photo Upload */}
                <div className="flex items-center gap-4 pb-2">
                  <img
                    src={
                      avatar ||
                      'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=200&q=80'
                    }
                    alt={fullName}
                    className="w-16 h-16 rounded-full object-cover border-2 border-[#0B6638]/40 shrink-0"
                  />
                  <div className="space-y-1.5">
                    <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#0B6638] text-[#0B6638] hover:bg-emerald-50 text-xs font-bold cursor-pointer transition-colors">
                      <Camera className="w-3.5 h-3.5" />
                      <span>Change Profile Photo</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handlePhotoUpload}
                        className="sr-only"
                      />
                    </label>
                    <p className="text-[11px] text-[#748078]">JPG, PNG or WebP (max 5 MB)</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#748078] mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E5EBE6] bg-[#F5F9F6] focus:bg-white focus:border-[#16864A] focus:outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#748078] mb-1">
                      Business / Agency Name
                    </label>
                    <input
                      type="text"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="Optional agency or builder name"
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E5EBE6] bg-[#F5F9F6] focus:bg-white focus:border-[#16864A] focus:outline-hidden"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#748078] mb-1">
                      Email
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E5EBE6] bg-[#F5F9F6] focus:bg-white focus:border-[#16864A] focus:outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#748078] mb-1">
                      Mobile Number
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E5EBE6] bg-[#F5F9F6] focus:bg-white focus:border-[#16864A] focus:outline-hidden"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#748078] mb-1">
                    Operating City
                  </label>
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[#E5EBE6] bg-[#F5F9F6] focus:bg-white focus:border-[#16864A] focus:outline-hidden"
                  >
                    {ALL_FILTER_CITIES.map((cityName) => (
                      <option key={cityName} value={cityName}>
                        {cityName}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="pt-4 border-t border-[#E5EBE6]">
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-xl bg-[#0B6638] hover:bg-[#16864A] text-white font-bold text-xs shadow-md shadow-[#0B6638]/20 transition-all cursor-pointer"
                  >
                    Save Profile Changes
                  </button>
                </div>
              </form>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};
