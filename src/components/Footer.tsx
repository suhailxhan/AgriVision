import { Sprout } from 'lucide-react';
import type { AppView } from '../types.ts';

interface FooterProps {
  onNavigate: (view: AppView) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="mt-16 border-t border-[#E4EAE4] bg-white/90 backdrop-blur-sm">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-lg bg-[#174B38] text-[#D7E8A2] flex items-center justify-center">
                <Sprout className="w-4 h-4" />
              </span>
              <span className="font-bold text-lg text-[#174B38]">AgriSage</span>
            </div>
            <p className="text-sm text-[#66756B] leading-relaxed">
              Grow smarter. Protect better. Practical crop-protection guidance and organic farming awareness.
            </p>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-sm font-semibold text-[#174B38]">Platform</h3>
            <ul className="space-y-2 text-sm text-[#66756B]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('advisory-new')}
                  className="hover:text-[#2F7D50] transition cursor-pointer"
                >
                  Pest &amp; Crop Advisory
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('pesticide-guide')}
                  className="hover:text-[#2F7D50] transition cursor-pointer"
                >
                  Pesticide Safety Guide
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('organic')}
                  className="hover:text-[#2F7D50] transition cursor-pointer"
                >
                  Organic Farming Hub
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('knowledge')}
                  className="hover:text-[#2F7D50] transition cursor-pointer"
                >
                  Knowledge Hub
                </button>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-sm font-semibold text-[#174B38]">Company &amp; Legal</h3>
            <ul className="space-y-2 text-sm text-[#66756B]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="hover:text-[#2F7D50] transition cursor-pointer"
                >
                  About AgriSage
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('privacy')}
                  className="hover:text-[#2F7D50] transition cursor-pointer"
                >
                  Privacy Policy
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('terms')}
                  className="hover:text-[#2F7D50] transition cursor-pointer"
                >
                  Terms of Service
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="hover:text-[#2F7D50] transition cursor-pointer"
                >
                  Contact &amp; Support
                </button>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-sm font-semibold text-[#174B38]">Safety Reminder</h3>
            <p className="text-xs text-[#66756B] leading-relaxed">
              AgriSage provides educational decision support only. Always read printed product labels, verify local registration, and consult qualified extension officers before applying any crop input.
            </p>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-[#E4EAE4] flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#66756B]">
          <span>&copy; {new Date().getFullYear()} AgriSage. All rights reserved.</span>
          <span>Responsible crop care &amp; organic awareness platform.</span>
        </div>
      </div>
    </footer>
  );
}
