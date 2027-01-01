import { useState } from 'react';
import { login } from '../supabase';
import { Mail, Lock, Eye, EyeOff, ArrowRight, X } from 'lucide-react';
import { OrnateFrame } from '../components/CathedralDecor';

export default function Login({ onLogin, onBack }) {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState(() => localStorage.getItem('savedEmail') || '');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(() => Boolean(localStorage.getItem('savedEmail')));
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setIsLoading(true);
    try {
      const data = await login(email, password);
      if (data.status === 'success') {
        localStorage.removeItem('savedPassword');
        if (rememberMe) {
          localStorage.setItem('savedEmail', email);
        } else {
          localStorage.removeItem('savedEmail');
        }
        onLogin();
      } else {
        setErrorMsg(data.message || 'อีเมลหรือรหัสผ่านไม่ถูกต้อง');
      }
    } catch (error) {
      console.error(error);
      setErrorMsg('เกิดข้อผิดพลาดในการเชื่อมต่อระบบ');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#F7F4EC] dark:bg-[#131210] p-4 sm:p-8 relative overflow-hidden">
      {/* Atmospheric stained-glass backdrop */}
      <img
        src="/cathedral-chart.jpg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none select-none fixed inset-0 w-full h-full object-cover opacity-20 dark:opacity-38 brightness-[1.7] saturate-[0.6] dark:brightness-[0.85]"
      />
      <div className="w-full max-w-[960px] relative z-10 animate-fade-in-up">
        <OrnateFrame className="grid grid-cols-1 lg:grid-cols-2 rounded-3xl">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="btn-ghost absolute top-4 right-4 sm:top-5 sm:right-5 p-2 z-30"
              title="กลับไปหน้าหลัก"
              aria-label="กลับไปหน้าหลัก"
            >
              <X size={18} />
            </button>
          )}

          {/* Left: Stained-glass Crest Branding */}
          <div className="hidden lg:flex flex-col items-center justify-center p-12 relative border-r border-[#b68a38]/35 dark:border-[#d8b15e]/30 text-center overflow-hidden">
            <img
              src="/cathedral-hero.jpg"
              alt=""
              aria-hidden="true"
              className="absolute inset-0 w-full h-full object-cover opacity-22 dark:opacity-55"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#F7F4EC]/82 via-[#F7F4EC]/68 to-[#F7F4EC]/92 dark:from-[#1B1A16]/80 dark:via-[#1B1A16]/55 dark:to-[#131210]/92" />

            <div className="relative z-10 flex flex-col items-center">
              <div className="relative w-52 h-52 mb-6 rounded-full overflow-hidden border-2 border-[#e5c16c] shadow-[0_0_32px_rgba(216,177,94,0.48)] flex items-center justify-center shrink-0">
                <img
                  src="/logo.png?v=7"
                  alt="The House of Worship and Pray"
                  className="w-full h-full object-cover scale-[1.04]"
                />
              </div>

              <p className="eyebrow mb-2">Church Accounting</p>
              <h1 className="font-display text-2xl font-bold tracking-wider text-gold leading-snug uppercase">
                The House of Worship
                <span className="block text-xl mt-0.5">and Pray</span>
              </h1>
            </div>
          </div>

          {/* Right: Login Form */}
          <div className="p-7 sm:p-12 flex flex-col justify-center relative z-10">
            <div className="lg:hidden flex flex-col items-center text-center mb-7 pt-2">
              <div className="relative w-28 h-28 mb-4 rounded-full overflow-hidden border-2 border-[#e5c16c] shadow-[0_0_22px_rgba(216,177,94,0.4)] flex items-center justify-center shrink-0">
                <img src="/logo.png?v=7" alt="Logo" className="w-full h-full object-cover scale-[1.04]" />
              </div>
              <h1 className="font-display text-lg font-bold tracking-wide text-gold uppercase">
                The House of Worship and Pray
              </h1>
            </div>

            <div className="max-w-[360px] mx-auto w-full">
              <p className="eyebrow mb-1.5">Staff Portal</p>
              <h2 className="font-serif text-3xl font-bold tracking-tight text-gold mb-1.5">
                เข้าสู่ระบบ
              </h2>
              <p className="text-sm text-[#705e3f] dark:text-[#c7bd9f] mb-6">
                กรุณายืนยันตัวตนสำหรับเจ้าหน้าที่การเงิน
              </p>

              {errorMsg && (
                <div className="mb-5 px-4 py-3 rounded-xl text-xs font-medium bg-rose-500/10 border border-rose-400/35 text-rose-700 dark:text-rose-300">
                  {errorMsg}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[#5c4824] dark:text-[#e6d5a9] block">
                    อีเมลผู้ใช้งาน
                  </label>
                  <div className="relative">
                    <Mail
                      size={16}
                      strokeWidth={1.75}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#b08d47] pointer-events-none"
                    />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      required
                      autoComplete="email"
                      className="login-input field-input pl-10 pr-4 py-3 text-sm"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[#5c4824] dark:text-[#e6d5a9] block">
                    รหัสผ่าน
                  </label>
                  <div className="relative">
                    <Lock
                      size={16}
                      strokeWidth={1.75}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#b08d47] pointer-events-none"
                    />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      required
                      autoComplete="current-password"
                      className="login-input field-input pl-10 pr-11 py-3 text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#b08d47] hover:text-[#f2d68d] transition-colors cursor-pointer"
                      aria-label={showPassword ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'}
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1 pb-2">
                  <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="w-4 h-4 rounded accent-[#169168]"
                    />
                    <span className="text-xs text-[#705e3f] dark:text-[#c7bd9f]">
                      จดจำอีเมลผู้ใช้งาน
                    </span>
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="btn-primary w-full py-3 text-sm inline-flex items-center justify-center gap-2"
                >
                  {isLoading ? (
                    <>
                      <span className="w-4 h-4 border-2 border-current/25 border-t-current rounded-full animate-spin" />
                      <span>กำลังตรวจสอบ...</span>
                    </>
                  ) : (
                    <>
                      <span>เข้าสู่ระบบ</span>
                      <ArrowRight size={15} strokeWidth={2} />
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        </OrnateFrame>
      </div>
    </div>
  );
}
