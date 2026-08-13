"use client";

import { Download, Smartphone, ShieldCheck, Store } from "lucide-react";

export default function DownloadPage() {
  return (
    <main className="min-h-screen bg-dark-950 text-white flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <div className="glass-card rounded-3xl p-6 sm:p-8 text-center">
          <div className="mx-auto mb-6 w-24 h-24 rounded-2xl overflow-hidden shadow-2xl">
            <img
              src="/icon.png"
              alt="God's Empire POS"
              className="w-full h-full object-cover"
            />
          </div>

          <h1 className="text-3xl font-bold text-white">
            God's Empire POS
          </h1>

          <p className="mt-2 text-dark-400">
            Professional point-of-sale management for your business.
          </p>

          <div className="mt-6 grid grid-cols-3 gap-2">
            <div className="rounded-xl bg-dark-900/70 p-3">
              <Store className="w-5 h-5 mx-auto text-gold-400" />
              <p className="mt-2 text-xs text-dark-300">POS</p>
            </div>

            <div className="rounded-xl bg-dark-900/70 p-3">
              <Smartphone className="w-5 h-5 mx-auto text-gold-400" />
              <p className="mt-2 text-xs text-dark-300">Android</p>
            </div>

            <div className="rounded-xl bg-dark-900/70 p-3">
              <ShieldCheck className="w-5 h-5 mx-auto text-gold-400" />
              <p className="mt-2 text-xs text-dark-300">Secure</p>
            </div>
          </div>

          <a
            href="/download/GodsEmpirePOS.apk"
            download
            className="mt-8 w-full py-4 rounded-xl gold-gradient text-dark-950 font-bold flex items-center justify-center gap-2 hover:opacity-90 active:scale-[0.98] transition-all"
          >
            <Download className="w-5 h-5" />
            Download for Android
          </a>

          <p className="mt-4 text-xs text-dark-500">
            APK • Android application
          </p>

          <div className="mt-8 pt-6 border-t border-dark-800 text-left">
            <h2 className="text-sm font-semibold text-white mb-3">
              Installation
            </h2>

            <ol className="space-y-2 text-sm text-dark-400">
              <li>1. Download the APK.</li>
              <li>2. Open the downloaded file.</li>
              <li>3. Allow installation if Android asks.</li>
              <li>4. Install God's Empire POS.</li>
            </ol>
          </div>
        </div>

        <p className="text-center text-xs text-dark-600 mt-6">
          © {new Date().getFullYear()} God's Empire POS
        </p>
      </div>
    </main>
  );
}
