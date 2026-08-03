import React from "react";

interface GoogleAllowAccessProps {
  onAllow: () => void;
  onDeny: () => void;
  email: string;
}

export default function GoogleAllowAccess({ onAllow, onDeny, email }: GoogleAllowAccessProps) {
  const initial = email ? email.substring(0, 1).toUpperCase() : "P";

  return (
    <div className="min-h-screen bg-[#0d0e12] flex items-center justify-center p-4 font-sans text-gray-200">
      <div className="w-full max-w-md bg-[#13141b] rounded-2xl border border-gray-800 shadow-2xl p-6 relative overflow-hidden animate-fade-in">
        {/* Large Centered Logo Indicator */}
        <div className="flex justify-center mb-6">
          <div className="w-12 h-12 rounded-xl bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-900/30 font-bold text-xl text-white">
            R
          </div>
        </div>

        <h2 className="text-xl font-bold text-center text-white leading-tight mb-2">
          Grant permission to ReelMatch: Your Next Favorite Watch
        </h2>
        
        <p className="text-sm text-gray-400 text-center mb-6">
          This will allow <span className="text-white font-medium">ReelMatch: Your Next Favorite Watch</span> to see:
        </p>

        {/* Permission List Items */}
        <div className="space-y-4 mb-8 bg-[#181a24] p-4 rounded-xl border border-gray-800/80">
          <div className="flex items-start gap-3">
            <span className="text-blue-500 font-bold mt-0.5" id="chk-email">✓</span>
            <div>
              <p className="text-sm font-medium text-white">Your email address</p>
              <p className="text-xs text-gray-500">Read your primary account email address</p>
            </div>
          </div>
          
          <div className="flex items-start gap-3">
            <span className="text-blue-500 font-bold mt-0.5" id="chk-profile">✓</span>
            <div>
              <p className="text-sm font-medium text-white">Your profile information</p>
              <p className="text-xs text-gray-500">Read display name, language preferences, and profile icon</p>
            </div>
          </div>
        </div>

        {/* Allow/Deny Actions */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <button
            id="btn-deny-permission"
            onClick={onDeny}
            className="py-3 px-4 rounded-xl border border-gray-700 font-medium text-sm text-gray-300 hover:bg-gray-800 transition active:scale-95 cursor-pointer"
          >
            Deny
          </button>
          <button
            id="btn-allow-permission"
            onClick={onAllow}
            className="py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 font-semibold text-sm text-white shadow-lg shadow-blue-500/20 transition active:scale-95 cursor-pointer"
          >
            Allow
          </button>
        </div>

        <p className="text-xs text-gray-500 text-center mb-6">
          Make sure you trust <span className="text-gray-400 font-medium">ReelMatch: Your Next Favorite Watch</span> before deciding to share your information.
        </p>

        {/* Logged in as Footer segment */}
        <div className="border-t border-gray-800/80 pt-4 mt-2">
          <div className="bg-[#181a24] p-3 rounded-xl flex items-center gap-3 border border-gray-800/60">
            <div className="w-8 h-8 rounded-full bg-emerald-600 flex items-center justify-center font-bold text-sm text-white">
              {initial}
            </div>
            <div className="overflow-hidden">
              <p className="text-[10px] text-gray-500 uppercase tracking-widest leading-none">Logged in as</p>
              <p className="text-xs font-semibold text-gray-300 truncate mt-1">{email}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
