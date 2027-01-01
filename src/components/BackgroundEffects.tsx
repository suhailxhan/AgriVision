import { Leaf, Sprout } from 'lucide-react';

export function BackgroundEffects() {
  return (
    <div
      className="fixed inset-0 pointer-events-none overflow-hidden -z-10"
      aria-hidden="true"
    >
      {/* Floating 3D atmospheric gradient orbs */}
      <div className="absolute -top-32 -left-24 w-[28rem] h-[28rem] rounded-full bg-[#A7D7A8]/35 blur-3xl animate-float-1" />
      <div className="absolute top-1/3 -right-28 w-[32rem] h-[32rem] rounded-full bg-[#D7E8A2]/35 blur-3xl animate-float-2" />
      <div className="absolute -bottom-32 left-1/4 w-[26rem] h-[26rem] rounded-full bg-[#2F7D50]/12 blur-3xl animate-pulse-glow" />

      {/* Drifting leaf & sprout particles */}
      <div className="absolute top-0 left-[12%] animate-drift-1" style={{ animationDelay: '0s' }}>
        <Leaf className="w-5 h-5 text-[#2F7D50]/20" />
      </div>
      <div className="absolute top-0 left-[34%] animate-drift-2" style={{ animationDelay: '3s' }}>
        <Sprout className="w-6 h-6 text-[#174B38]/15" />
      </div>
      <div className="absolute top-0 left-[62%] animate-drift-1" style={{ animationDelay: '6s' }}>
        <Leaf className="w-4 h-4 text-[#2F7D50]/25" />
      </div>
      <div className="absolute top-0 left-[84%] animate-drift-2" style={{ animationDelay: '9s' }}>
        <Leaf className="w-5 h-5 text-[#174B38]/18" />
      </div>
      <div className="absolute top-0 left-[48%] animate-drift-1" style={{ animationDelay: '11s' }}>
        <Sprout className="w-5 h-5 text-[#2F7D50]/16" />
      </div>
    </div>
  );
}
