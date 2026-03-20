import { useState } from 'react';
import { signInWithPopup, GoogleAuthProvider, RecaptchaVerifier, signInWithPhoneNumber } from 'firebase/auth';
import { auth } from '../firebase';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';

const Login = () => {
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [showOtp, setShowOtp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const setupRecaptcha = () => {
    if (!(window as any).recaptchaVerifier) {
      (window as any).recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
        size: 'invisible',
      });
    }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError('');
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      navigate('/');
    } catch (err: any) {
      setError('গুগল লগইন ব্যর্থ হয়েছে। আবার চেষ্টা করুন।');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = async () => {
    if (!phone) return;
    setLoading(true);
    setError('');
    try {
      setupRecaptcha();
      const appVerifier = (window as any).recaptchaVerifier;
      const phoneNumber = `+880${phone}`;
      const confirmationResult = await signInWithPhoneNumber(auth, phoneNumber, appVerifier);
      (window as any).confirmationResult = confirmationResult;
      setShowOtp(true);
    } catch (err: any) {
      setError('OTP পাঠাতে সমস্যা হয়েছে। নম্বরটি সঠিক কিনা যাচাই করুন।');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!otp) return;
    setLoading(true);
    setError('');
    try {
      const confirmationResult = (window as any).confirmationResult;
      await confirmationResult.confirm(otp);
      navigate('/');
    } catch (err: any) {
      setError('ভুল OTP। আবার চেষ্টা করুন।');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-app-bg flex flex-col items-center justify-center px-6 relative overflow-hidden">
      {/* Background Silhouette */}
      <div className="absolute inset-0 opacity-10 pointer-events-none">
        <img 
          src="https://picsum.photos/seed/school/1920/1080?blur=10" 
          alt="Background" 
          className="w-full h-full object-cover"
          referrerPolicy="no-referrer"
        />
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md z-10 text-center"
      >
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-brand mb-2">Laboratorians</h1>
          <p className="text-lg text-brand-accent font-medium">বন্ধুরা আবার একসাথে</p>
          <p className="text-sm text-app-text/60 mt-2">SSC-2000 ব্যাচের নিজেদের ঘর</p>
          <p className="text-xs text-app-text/40">গভর্নমেন্ট ল্যাবরেটরি হাই স্কুল, ঢাকা</p>
        </div>

        <div className="bg-app-surface p-8 rounded-2xl shadow-2xl border border-app-text/5">
          {error && (
            <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 text-red-500 text-sm rounded-lg">
              {error}
            </div>
          )}

          {!showOtp ? (
            <div className="space-y-4">
              <div className="flex items-center bg-app-bg rounded-xl border border-app-text/10 px-4 py-3">
                <span className="text-app-text/60 mr-2">+880</span>
                <input
                  type="tel"
                  placeholder="ফোন নম্বর"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="bg-transparent outline-none w-full text-app-text"
                />
              </div>
              <button
                onClick={handleSendOtp}
                disabled={loading || !phone}
                className="w-full bg-brand hover:bg-brand-accent text-app-surface font-bold py-3 rounded-xl transition-all disabled:opacity-50"
              >
                {loading ? 'অপেক্ষা করুন...' : 'OTP পাঠাও'}
              </button>

              <div className="flex items-center gap-4 my-6">
                <div className="flex-1 h-px bg-app-text/10"></div>
                <span className="text-app-text/40 text-xs">অথবা</span>
                <div className="flex-1 h-px bg-app-text/10"></div>
              </div>

              <button
                onClick={handleGoogleLogin}
                disabled={loading}
                className="w-full bg-white text-black font-bold py-3 rounded-xl transition-all flex items-center justify-center gap-2 hover:bg-gray-100"
              >
                <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" className="w-5 h-5" />
                Google দিয়ে লগইন করো
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-sm text-app-text/60 mb-4">আপনার ফোনে পাঠানো OTP কোডটি লিখুন</p>
              <input
                type="text"
                placeholder="OTP কোড"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                className="w-full bg-app-bg rounded-xl border border-app-text/10 px-4 py-3 outline-none text-app-text text-center tracking-widest text-xl"
              />
              <button
                onClick={handleVerifyOtp}
                disabled={loading || !otp}
                className="w-full bg-brand hover:bg-brand-accent text-app-surface font-bold py-3 rounded-xl transition-all disabled:opacity-50"
              >
                {loading ? 'ভেরিফাই হচ্ছে...' : 'ভেরিফাই করো'}
              </button>
              <button
                onClick={() => setShowOtp(false)}
                className="text-brand text-sm font-medium hover:underline"
              >
                নম্বর পরিবর্তন করুন
              </button>
            </div>
          )}
        </div>

        <p className="mt-8 text-app-text/40 text-xs">
          শুধুমাত্র SSC-2000 ব্যাচের বন্ধুদের জন্য
        </p>
      </motion.div>

      <div id="recaptcha-container"></div>
    </div>
  );
};

export default Login;
