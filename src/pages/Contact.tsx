import React, { useState } from 'react';
import { Phone, Mail, CheckCircle2, Send } from 'lucide-react';
import { Breadcrumb } from '../components/Breadcrumb';

export const Contact: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !phone.trim() || !message.trim()) return;
    setSubmitted(true);
    setName('');
    setEmail('');
    setPhone('');
    setMessage('');
  };

  return (
    <div className="min-h-screen bg-[#F5F9F6] py-10 pb-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <Breadcrumb items={[{ label: 'Contact Us' }]} />

        <div className="bg-white rounded-2xl border border-[#E5EBE6] p-6 sm:p-10 shadow-xs mt-4">
          <div className="text-center max-w-xl mx-auto mb-8">
            <h1 className="text-3xl font-black text-[#202B24] tracking-tight">
              Contact B Reality
            </h1>
            <p className="text-sm text-[#748078] mt-2">
              Have a question about listing a property, scheduling a site visit, or verifying a project? Reach out to our team anytime.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
            <a
              href="tel:9199999999"
              className="flex items-center gap-3.5 p-4 rounded-xl bg-[#F5F9F6] border border-[#E5EBE6] hover:border-[#16864A] transition-colors"
            >
              <div className="w-10 h-10 rounded-lg bg-[#16864A] text-white flex items-center justify-center shrink-0">
                <Phone className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs text-[#748078]">24x7 Support Helpline</div>
                <div className="text-sm font-bold text-[#202B24]">9199999999</div>
              </div>
            </a>

            <a
              href="mailto:mail@yourdomain.com"
              className="flex items-center gap-3.5 p-4 rounded-xl bg-[#F5F9F6] border border-[#E5EBE6] hover:border-[#16864A] transition-colors"
            >
              <div className="w-10 h-10 rounded-lg bg-[#16864A] text-white flex items-center justify-center shrink-0">
                <Mail className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs text-[#748078]">Email Support</div>
                <div className="text-sm font-bold text-[#202B24]">mail@yourdomain.com</div>
              </div>
            </a>
          </div>

          {submitted && (
            <div className="mb-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center gap-2.5 text-sm text-[#0B6638] font-medium">
              <CheckCircle2 className="w-5 h-5 text-[#16864A] shrink-0" />
              <span>Thank you for contacting B Reality. Our team will respond shortly.</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#202B24] mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full px-4 py-2.5 text-sm rounded-xl border border-[#E5EBE6] bg-[#F5F9F6] focus:bg-white focus:border-[#16864A] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#202B24] mb-1.5">
                  Mobile Number
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98480 00000"
                  className="w-full px-4 py-2.5 text-sm rounded-xl border border-[#E5EBE6] bg-[#F5F9F6] focus:bg-white focus:border-[#16864A] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#202B24] mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-4 py-2.5 text-sm rounded-xl border border-[#E5EBE6] bg-[#F5F9F6] focus:bg-white focus:border-[#16864A] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#202B24] mb-1.5">
                Message
              </label>
              <textarea
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us how we can help..."
                className="w-full px-4 py-2.5 text-sm rounded-xl border border-[#E5EBE6] bg-[#F5F9F6] focus:bg-white focus:border-[#16864A] focus:outline-none resize-none"
              />
            </div>

            <button
              type="submit"
              className="w-full sm:w-auto px-8 py-3 rounded-xl bg-[#16864A] hover:bg-[#0B6638] text-white font-bold text-sm shadow-md shadow-[#16864A]/20 transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>Send Message</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
