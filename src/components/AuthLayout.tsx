import React, { useState, useEffect } from "react";
import { Eye, EyeOff, ShieldCheck, Mail, Lock, User, Key, ArrowLeft, Github } from "lucide-react";

interface AuthLayoutProps {
  onLoginSuccess: (email: string, displayName?: string) => void;
  onShowGoogleConsent: (email: string) => void;
}

type AuthMode = "LOGIN" | "SIGNUP" | "FORGOT" | "OTP_REGISTER" | "OTP_RESET";

export default function AuthLayout({ onLoginSuccess, onShowGoogleConsent }: AuthLayoutProps) {
  const [mode, setMode] = useState<AuthMode>("LOGIN");
  const [displayName, setDisplayName] = useState<string>("Pasupuleti Lakshminarayana");
  const [email, setEmail] = useState<string>("reelmatch@gmail.com");
  const [password, setPassword] = useState<string>("password123");
  const [confirmPassword, setConfirmPassword] = useState<string>("password123");
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [rememberMe, setRememberMe] = useState<boolean>(true);
  
  // OTP States
  const [otpCode, setOtpCode] = useState<string>("");
  const [newPassword, setNewPassword] = useState<string>("");

  const [errorMsg, setErrorMsg] = useState<string>("");
  const [successMsg, setSuccessMsg] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Auto-login check on mount if remember-me was previous
  useEffect(() => {
    const remember = localStorage.getItem("reelmatch_remember") === "true";
    const savedEmail = localStorage.getItem("reelmatch_email");
    const savedName = localStorage.getItem("reelmatch_name");
    if (remember && savedEmail) {
      setIsLoading(true);
      // Auto login
      setTimeout(() => {
        onLoginSuccess(savedEmail, savedName || undefined);
        setIsLoading(false);
      }, 600);
    }
  }, []);

  const handleModeChange = (newMode: AuthMode) => {
    setMode(newMode);
    setErrorMsg("");
    setSuccessMsg("");
    setOtpCode("");
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (!email) {
      setErrorMsg("Email is required");
      return;
    }

    setIsLoading(true);

    try {
      if (mode === "LOGIN") {
        const res = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Login failed");

        if (rememberMe) {
          localStorage.setItem("reelmatch_remember", "true");
        } else {
          localStorage.removeItem("reelmatch_remember");
        }

        onLoginSuccess(data.user.email, data.user.displayName);
      } 
      
      else if (mode === "SIGNUP") {
        if (password !== confirmPassword) {
          throw new Error("Passwords do not match");
        }
        
        // Before registering, send OTP to verify email!
        const res = await fetch("/api/auth/otp/send", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to initiate OTP");

        setSuccessMsg("Verification code dispatched! Please check your system logs or email.");
        setMode("OTP_REGISTER");
      }
    } catch (err: any) {
      setErrorMsg(err.message || "An error occurred during authentication.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyRegisterOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    if (!otpCode) {
      setErrorMsg("OTP code is required");
      return;
    }

    setIsLoading(true);
    try {
      const resVerify = await fetch("/api/auth/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp: otpCode })
      });
      const verifyData = await resVerify.json();
      if (!resVerify.ok) throw new Error(verifyData.error || "OTP verification failed");

      // Verify success -> now finalize register
      const resReg = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ displayName, email, password })
      });
      const regData = await resReg.json();
      if (!resReg.ok) throw new Error(regData.error || "Registration finalize failed");

      if (rememberMe) {
        localStorage.setItem("reelmatch_remember", "true");
      }

      setSuccessMsg("Account verified successfully! Logging you in...");
      setTimeout(() => {
        onLoginSuccess(regData.user.email, regData.user.displayName);
      }, 1000);
    } catch (err: any) {
      setErrorMsg(err.message || "OTP verification failed");
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    if (!email) {
      setErrorMsg("Please enter your email");
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Forgot password failed");

      setSuccessMsg("Reset code dispatched! Check the system logs at the top or your inbox.");
      setMode("OTP_RESET");
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to trigger password reset");
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    if (!otpCode || !newPassword) {
      setErrorMsg("All fields are required");
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp: otpCode, newPassword })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Password reset failed");

      setSuccessMsg("Password reset completed successfully! Redirecting to login...");
      setTimeout(() => {
        handleModeChange("LOGIN");
      }, 1500);
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to reset password");
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleOAuth = () => {
    if (!email) {
      setErrorMsg("Please type an email to use for simulated Google Login.");
      return;
    }
    onShowGoogleConsent(email);
  };

  const handleGitHubOAuth = () => {
    if (!email) {
      setErrorMsg("Please enter an email to simulate GitHub authentication.");
      return;
    }
    setIsLoading(true);
    setTimeout(() => {
      onLoginSuccess(email, email.split("@")[0] + "_git");
      setIsLoading(false);
    }, 800);
  };

  return (
    <div className="min-h-screen bg-[#07080a] flex flex-col justify-center items-center p-4 font-sans text-gray-200 relative overflow-hidden">
      
      {/* Decorative Blur Backdrops */}
      <div className="absolute top-[-10%] left-[-10%] w-[45%] h-[45%] rounded-full bg-blue-900/10 blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[45%] h-[45%] rounded-full bg-indigo-900/10 blur-[120px] pointer-events-none"></div>

      {/* Main card box */}
      <div className="w-full max-w-md bg-[#0d0e15] rounded-3xl border border-gray-800/80 shadow-2xl p-8 relative overflow-hidden animate-fade-in backdrop-blur-md">
        
        {/* Head branding header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center font-bold text-white shadow-md shadow-blue-500/20">
              R
            </div>
            <div>
              <span className="text-base font-black tracking-wider text-white">
                REELMATCH
              </span>
              <p className="text-[9px] uppercase tracking-widest font-bold text-blue-500 mt-0.5">
                OTT Recommendation Hub
              </p>
            </div>
          </div>
          {mode !== "LOGIN" && (
            <button 
              type="button" 
              onClick={() => handleModeChange("LOGIN")}
              className="p-1.5 rounded-lg hover:bg-[#181922] text-gray-400 hover:text-white transition flex items-center gap-1 text-[11px] font-bold"
            >
              <ArrowLeft size={12} />
              Back
            </button>
          )}
        </div>

        {/* Alerts messages */}
        {errorMsg && (
          <div className="mb-5 p-3.5 bg-red-950/40 border border-red-900/50 rounded-2xl text-red-300 text-xs text-center font-semibold animate-shake">
            {errorMsg}
          </div>
        )}

        {successMsg && (
          <div className="mb-5 p-3.5 bg-emerald-950/40 border border-emerald-900/50 rounded-2xl text-emerald-400 text-xs text-center font-semibold">
            {successMsg}
          </div>
        )}

        {/* 1. LOGIN MODE */}
        {mode === "LOGIN" && (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-black text-white tracking-tight">Welcome back</h1>
              <p className="text-xs text-gray-400 mt-1">Sign in to your account to unlock curated hybrid feeds.</p>
            </div>

            <form onSubmit={handleAuthSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest block">
                  Email Address
                </label>
                <div className="relative">
                  <Mail size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
                  <input
                    id="login-email-input"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="reelmatch@gmail.com"
                    className="w-full bg-[#12131a] border border-gray-800 rounded-xl pl-10 pr-4 py-3 text-xs md:text-sm text-white placeholder-gray-600 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 transition"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => handleModeChange("FORGOT")}
                    className="text-[10px] font-bold text-blue-500 hover:underline hover:text-blue-400"
                  >
                    Forgot Password?
                  </button>
                </div>
                <div className="relative">
                  <Lock size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
                  <input
                    id="login-password-input"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-[#12131a] border border-gray-800 rounded-xl pl-10 pr-12 py-3 text-xs md:text-sm text-white placeholder-gray-600 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 transition"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition"
                  >
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2 py-1 select-none">
                <input
                  type="checkbox"
                  id="cb-remember-me"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-gray-800 bg-[#12131a] text-blue-600 focus:ring-blue-500/20"
                />
                <label htmlFor="cb-remember-me" className="text-xs text-gray-400 font-medium cursor-pointer">
                  Remember me next time
                </label>
              </div>

              <button
                type="submit"
                id="login-submit-btn"
                disabled={isLoading}
                className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-extrabold text-xs rounded-xl shadow-lg shadow-blue-500/10 active:scale-[0.98] transition cursor-pointer disabled:opacity-50"
              >
                {isLoading ? "Signing in..." : "SIGN IN"}
              </button>
            </form>
          </div>
        )}

        {/* 2. SIGNUP MODE */}
        {mode === "SIGNUP" && (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-black text-white tracking-tight">Join ReelMatch</h1>
              <p className="text-xs text-gray-400 mt-1">Create an account to access custom ratings, comments, and recommendations.</p>
            </div>

            <form onSubmit={handleAuthSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest block">
                  Full Display Name
                </label>
                <div className="relative">
                  <User size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
                  <input
                    id="signup-name-input"
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Pasupuleti Lakshminarayana"
                    className="w-full bg-[#12131a] border border-gray-800 rounded-xl pl-10 pr-4 py-3 text-xs md:text-sm text-white placeholder-gray-600 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 transition"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest block">
                  Email Address
                </label>
                <div className="relative">
                  <Mail size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
                  <input
                    id="signup-email-input"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="username@gmail.com"
                    className="w-full bg-[#12131a] border border-gray-800 rounded-xl pl-10 pr-4 py-3 text-xs md:text-sm text-white placeholder-gray-600 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 transition"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest block">
                  Password
                </label>
                <div className="relative">
                  <Lock size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
                  <input
                    id="signup-password-input"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-[#12131a] border border-gray-800 rounded-xl pl-10 pr-12 py-3 text-xs md:text-sm text-white placeholder-gray-600 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 transition"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition"
                  >
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest block">
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
                  <input
                    id="signup-confirm-input"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-[#12131a] border border-gray-800 rounded-xl pl-10 pr-4 py-3 text-xs md:text-sm text-white placeholder-gray-600 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 transition"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                id="signup-submit-btn"
                disabled={isLoading}
                className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-extrabold text-xs rounded-xl shadow-lg shadow-blue-500/10 active:scale-[0.98] transition cursor-pointer disabled:opacity-50 mt-2"
              >
                {isLoading ? "Sending Verification OTP..." : "GET VERIFICATION OTP"}
              </button>
            </form>
          </div>
        )}

        {/* 3. FORGOT PASSWORD MODE */}
        {mode === "FORGOT" && (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-black text-white tracking-tight">Reset Password</h1>
              <p className="text-xs text-gray-400 mt-1">Enter your registered email. We will generate a verification code to calibrate your new password.</p>
            </div>

            <form onSubmit={handleForgotPasswordSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest block">
                  Your Account Email
                </label>
                <div className="relative">
                  <Mail size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
                  <input
                    id="forgot-email-input"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="reelmatch@gmail.com"
                    className="w-full bg-[#12131a] border border-gray-800 rounded-xl pl-10 pr-4 py-3 text-xs md:text-sm text-white placeholder-gray-600 focus:outline-none focus:border-blue-500 transition"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                id="forgot-submit-btn"
                disabled={isLoading}
                className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-extrabold text-xs rounded-xl shadow-lg shadow-blue-500/10 active:scale-[0.98] transition cursor-pointer disabled:opacity-50"
              >
                {isLoading ? "Generating Reset OTP..." : "SEND RESET CODE"}
              </button>
            </form>
          </div>
        )}

        {/* 4. OTP REGISTER VERIFICATION */}
        {mode === "OTP_REGISTER" && (
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <div className="w-12 h-12 rounded-full bg-blue-600/10 border border-blue-500/30 flex items-center justify-center mx-auto">
                <Key size={18} className="text-blue-400 animate-pulse" />
              </div>
              <h1 className="text-xl font-extrabold text-white tracking-tight">Verify Email OTP</h1>
              <p className="text-xs text-gray-400 max-w-xs mx-auto">
                A verification OTP code was dispatched to <span className="text-blue-400 font-bold">{email}</span>. Find the simulated 6-digit code inside the system logs on the admin tab.
              </p>
            </div>

            <form onSubmit={handleVerifyRegisterOTP} className="space-y-5">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest block text-center">
                  Verification Code (OTP)
                </label>
                <input
                  id="otp-register-input"
                  type="text"
                  maxLength={6}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  placeholder="••••••"
                  className="w-full bg-[#12131a] border border-gray-800 rounded-xl py-3.5 text-center text-lg tracking-[8px] font-black text-blue-400 focus:outline-none focus:border-blue-500 transition"
                  required
                />
              </div>

              <button
                type="submit"
                id="otp-register-submit"
                disabled={isLoading}
                className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-extrabold text-xs rounded-xl transition cursor-pointer disabled:opacity-50 shadow-md hover:from-blue-500 hover:to-indigo-500"
              >
                {isLoading ? "Validating OTP..." : "VERIFY & CREATE ACCOUNT"}
              </button>
            </form>
          </div>
        )}

        {/* 5. OTP RESET VERIFICATION */}
        {mode === "OTP_RESET" && (
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <div className="w-12 h-12 rounded-full bg-blue-600/10 border border-blue-500/30 flex items-center justify-center mx-auto">
                <ShieldCheck size={18} className="text-blue-400" />
              </div>
              <h1 className="text-xl font-extrabold text-white tracking-tight">Reset Password</h1>
              <p className="text-xs text-gray-400">
                Please provide the OTP code sent to <span className="text-blue-400 font-bold">{email}</span> and configure your new secure password.
              </p>
            </div>

            <form onSubmit={handleResetPasswordSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest block text-center">
                  OTP Reset Code
                </label>
                <input
                  id="otp-reset-input"
                  type="text"
                  maxLength={6}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  placeholder="••••••"
                  className="w-full bg-[#12131a] border border-gray-800 rounded-xl py-2.5 text-center text-base tracking-[4px] font-bold text-blue-400 focus:outline-none focus:border-blue-500 transition"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest block">
                  New Password
                </label>
                <input
                  id="otp-reset-password"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="New Password (min 6 characters)"
                  className="w-full bg-[#12131a] border border-gray-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-blue-500 transition"
                  required
                />
              </div>

              <button
                type="submit"
                id="otp-reset-submit"
                disabled={isLoading}
                className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-extrabold text-xs rounded-xl transition cursor-pointer disabled:opacity-50"
              >
                {isLoading ? "Updating Password..." : "CALIBRATE NEW PASSWORD"}
              </button>
            </form>
          </div>
        )}

        {/* Social Authentication Split Separator */}
        {(mode === "LOGIN" || mode === "SIGNUP") && (
          <div className="space-y-5 mt-6">
            <div className="flex items-center gap-4">
              <div className="h-[1px] bg-gray-800/80 flex-1"></div>
              <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">or continue with</span>
              <div className="h-[1px] bg-gray-800/80 flex-1"></div>
            </div>

            <div className="grid grid-cols-2 gap-3.5">
              {/* Google OAuth Simulation Button */}
              <button
                type="button"
                id="btn-google-social"
                onClick={handleGoogleOAuth}
                className="py-3 px-4 bg-[#111218] hover:bg-[#161720] border border-gray-800/60 rounded-xl flex items-center justify-center gap-2.5 text-xs font-bold text-gray-300 hover:text-white transition cursor-pointer active:scale-95"
              >
                <svg className="w-4.5 h-4.5 shrink-0" viewBox="0 0 24 24">
                  <path
                    fill="#EA4335"
                    d="M12.24 10.285V14.4h6.887c-.275 1.564-1.88 4.593-6.887 4.593-4.33 0-7.859-3.514-7.859-7.85s3.529-7.85 7.859-7.85c2.463 0 4.114 1.028 5.056 1.914l3.197-3.124C18.23 2.1 15.54 1 12.24 1 6.01 1 12.24 6.01 1 12.24s5.01 11.24 11.24 11.24c6.51 0 10.844-4.504 10.844-10.844 0-.738-.08-1.3-.178-1.85h-10.666z"
                  />
                </svg>
                Google
              </button>

              {/* GitHub OAuth Simulation Button */}
              <button
                type="button"
                id="btn-github-social"
                onClick={handleGitHubOAuth}
                className="py-3 px-4 bg-[#111218] hover:bg-[#161720] border border-gray-800/60 rounded-xl flex items-center justify-center gap-2.5 text-xs font-bold text-gray-300 hover:text-white transition cursor-pointer active:scale-95"
              >
                <Github size={16} className="text-gray-400 shrink-0" />
                GitHub
              </button>
            </div>
          </div>
        )}

        {/* Footer Toggle mode link */}
        <div className="mt-8 pt-4 border-t border-gray-800/50 text-center text-xs text-gray-400">
          {mode === "LOGIN" ? (
            <p>
              New to ReelMatch?{" "}
              <button
                type="button"
                id="btn-switch-signup"
                onClick={() => handleModeChange("SIGNUP")}
                className="text-blue-500 font-bold hover:underline"
              >
                Create an account
              </button>
            </p>
          ) : mode === "SIGNUP" ? (
            <p>
              Already registered?{" "}
              <button
                type="button"
                id="btn-switch-login"
                onClick={() => handleModeChange("LOGIN")}
                className="text-blue-500 font-bold hover:underline"
              >
                Sign in instead
              </button>
            </p>
          ) : (
            <p>
              Remembered your password?{" "}
              <button
                type="button"
                id="btn-switch-back-login"
                onClick={() => handleModeChange("LOGIN")}
                className="text-blue-500 font-bold hover:underline"
              >
                Sign in now
              </button>
            </p>
          )}
        </div>

      </div>
    </div>
  );
}
