import {
  ArrowRight,
  BookOpen,
  Bug,
  CheckCircle2,
  FlaskConical,
  Leaf,
  ShieldAlert,
  ShieldCheck,
  Sprout,
  Users,
} from 'lucide-react';
import { SafeImage } from './SafeImage.tsx';
import type { AppView, DemoAccountSeed } from '../types.ts';
import { DEMO_ACCOUNTS } from '../data/seedData.ts';

interface LandingViewProps {
  onOpenAuth: () => void;
  onSelectDemo: (account: DemoAccountSeed) => void;
  onNavigate: (view: AppView) => void;
}

export function LandingView({ onOpenAuth, onSelectDemo, onNavigate }: LandingViewProps) {
  return (
    <div className="space-y-20 pb-12">
      {/* Hero Section */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 pt-10 lg:pt-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#A7D7A8]/30 border border-[#2F7D50]/20 text-[#174B38] text-xs font-semibold">
              <Sprout className="w-3.5 h-3.5 text-[#2F7D50]" />
              <span>Grow smarter. Protect better.</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-[3.5rem] font-bold tracking-tight text-[#174B38] leading-[1.08]">
              Make every growing decision a smarter one.
            </h1>

            <p className="text-base sm:text-lg text-[#66756B] leading-relaxed max-w-xl">
              Practical pest and crop advisories, label-first pesticide safety guidance, and organic soil-health education designed for everyday field decisions.
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <button
                type="button"
                onClick={onOpenAuth}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#174B38] hover:bg-[#2F7D50] text-white text-sm font-semibold shadow-lg shadow-[#174B38]/20 transition cursor-pointer"
              >
                <span>Get started</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('organic')}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white hover:bg-[#A7D7A8]/20 text-[#174B38] border border-[#E4EAE4] text-sm font-semibold transition cursor-pointer"
              >
                <Leaf className="w-4 h-4 text-[#2F7D50]" />
                <span>Explore organic practices</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs font-medium text-[#66756B]">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#2F7D50]" />
                Label-first safety reminders
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#2F7D50]" />
                Organic IPM practices first
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#2F7D50]" />
                3 ready-to-explore demo accounts
              </span>
            </div>
          </div>

          <div className="lg:col-span-6 relative">
            <div className="relative rounded-3xl overflow-hidden border border-[#E4EAE4] shadow-2xl shadow-[#174B38]/15 bg-white card-3d">
              <SafeImage
                src="https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&q=80&w=1200"
                alt="Fresh green organic crops growing in rich farm soil"
                className="w-full h-[320px] sm:h-[420px] object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#174B38]/75 via-[#174B38]/10 to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 grid grid-cols-3 gap-3">
                <div className="rounded-2xl bg-white/95 backdrop-blur-md p-3 border border-white/60 shadow-lg">
                  <p className="text-[11px] font-medium text-[#66756B]">Safety Records</p>
                  <p className="text-lg font-bold text-[#174B38] tabular-nums">6 Verified</p>
                </div>
                <div className="rounded-2xl bg-white/95 backdrop-blur-md p-3 border border-white/60 shadow-lg">
                  <p className="text-[11px] font-medium text-[#66756B]">Organic Guides</p>
                  <p className="text-lg font-bold text-[#174B38] tabular-nums">6 Playbooks</p>
                </div>
                <div className="rounded-2xl bg-white/95 backdrop-blur-md p-3 border border-white/60 shadow-lg">
                  <p className="text-[11px] font-medium text-[#66756B]">Demo Profiles</p>
                  <p className="text-lg font-bold text-[#174B38] tabular-nums">3 Seeded</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Three Benefit Cards */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 space-y-8">
        <div className="max-w-2xl space-y-2">
          <h2 className="text-2xl sm:text-3xl font-bold text-[#174B38]">
            Built around responsible crop protection
          </h2>
          <p className="text-sm sm:text-base text-[#66756B]">
            Every screen combines plain-language agronomy with clear safety context so you can weigh options confidently.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              icon: Bug,
              title: 'Crop guidance',
              desc: 'Log crop, stage, and observed symptoms to receive structured next steps prioritizing non-chemical field controls first.',
              action: 'Open Advisory Flow',
              view: 'advisory-new' as AppView,
            },
            {
              icon: FlaskConical,
              title: 'Safer pesticide decisions',
              desc: 'Review active ingredients, PPE checklists, Pre-Harvest Intervals (PHI), Re-Entry Intervals (REI), and official label links.',
              action: 'Browse Pesticide Guide',
              view: 'pesticide-guide' as AppView,
            },
            {
              icon: BookOpen,
              title: 'Organic knowledge',
              desc: 'Explore composting, 4-year crop rotation, biological pest control, and cover cropping guides with progress tracking.',
              action: 'Explore Organic Hub',
              view: 'organic' as AppView,
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.title}
                className="bg-white rounded-3xl border border-[#E4EAE4] p-7 flex flex-col justify-between gap-5 shadow-sm card-3d"
              >
                <div className="space-y-4">
                  <div className="w-12 h-12 rounded-2xl bg-[#2F7D50]/12 text-[#2F7D50] flex items-center justify-center">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-semibold text-[#174B38]">{card.title}</h3>
                  <p className="text-sm text-[#66756B] leading-relaxed">{card.desc}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate(card.view)}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2F7D50] hover:text-[#174B38] transition cursor-pointer w-fit"
                >
                  <span>{card.action}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Try Seeded Demo Accounts */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div className="space-y-1.5">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#174B38] flex items-center gap-2.5">
              <Users className="w-7 h-7 text-[#2F7D50]" />
              <span>Explore instantly with seeded demo accounts</span>
            </h2>
            <p className="text-sm text-[#66756B]">
              Launch any persona in one click to inspect pre-loaded farms, crops, advisories, saved guides, and learning progress.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenAuth}
            className="text-sm font-semibold text-[#2F7D50] hover:text-[#174B38] transition cursor-pointer w-fit"
          >
            Or sign in with Google &rarr;
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {DEMO_ACCOUNTS.map((acct) => (
            <button
              key={acct.id}
              type="button"
              onClick={() => onSelectDemo(acct)}
              className="group text-left bg-white rounded-3xl border border-[#E4EAE4] hover:border-[#2F7D50] p-6 shadow-sm card-3d cursor-pointer space-y-4"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="w-12 h-12 rounded-2xl bg-[#174B38] text-[#D7E8A2] font-bold flex items-center justify-center">
                  {acct.avatarInitials}
                </div>
                <span className="text-xs font-semibold px-3 py-1 rounded-full bg-[#A7D7A8]/30 text-[#174B38]">
                  {acct.roleLabel}
                </span>
              </div>
              <div>
                <h3 className="text-lg font-bold text-[#1D2B24]">{acct.displayName}</h3>
                <p className="text-xs text-[#66756B] mt-0.5">{acct.farm.name}</p>
                <p className="text-xs text-[#66756B] mt-2 leading-relaxed">{acct.tagline}</p>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-[#E4EAE4] text-xs font-semibold text-[#2F7D50]">
                <span>
                  {acct.advisories.length} advisories · {acct.farm.crops.length} crops
                </span>
                <span className="inline-flex items-center gap-1 group-hover:translate-x-1 transition">
                  Open <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6">
        <div className="rounded-3xl bg-[#174B38] text-white p-8 sm:p-12 space-y-8 shadow-xl">
          <div className="max-w-xl space-y-2">
            <h2 className="text-2xl sm:text-3xl font-bold">How AgriSage works</h2>
            <p className="text-sm text-[#A7D7A8]">
              Three practical steps from field observation to safe, informed action.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                step: '01',
                title: 'Describe your field observation',
                text: 'Choose your crop, growth stage, region, and visible symptoms in plain language.',
              },
              {
                step: '02',
                title: 'Review organic-first guidance',
                text: 'Inspect likely causes and non-chemical cultural steps before considering any pesticide input.',
              },
              {
                step: '03',
                title: 'Verify labels & track history',
                text: 'Check PPE, PHI, and REI guidance, save references, and track your farm advisory log over time.',
              },
            ].map((item) => (
              <div
                key={item.step}
                className="rounded-2xl bg-white/10 border border-white/15 p-6 space-y-3"
              >
                <span className="text-xs font-bold text-[#D7E8A2] tracking-wider">
                  STEP {item.step}
                </span>
                <h3 className="text-lg font-semibold">{item.title}</h3>
                <p className="text-sm text-white/80 leading-relaxed">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trust & Safety Note */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6">
        <div className="rounded-3xl bg-[#B7791F]/10 border border-[#B7791F]/25 p-6 sm:p-8 flex flex-col sm:flex-row items-start gap-4">
          <div className="w-11 h-11 rounded-2xl bg-[#B7791F]/15 text-[#B7791F] flex items-center justify-center shrink-0">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div className="space-y-1.5">
            <h3 className="text-base font-bold text-[#1D2B24]">
              Safety before convenience
            </h3>
            <p className="text-sm text-[#66756B] leading-relaxed">
              AgriSage supports crop-protection awareness and organic learning. It does not replace official printed product labels, regional pesticide registrations, or qualified local agricultural extension officers.
            </p>
          </div>
          <div className="sm:ml-auto shrink-0 flex items-center gap-1.5 text-xs font-semibold text-[#174B38] bg-white px-3.5 py-2 rounded-xl border border-[#E4EAE4]">
            <ShieldCheck className="w-4 h-4 text-[#2F7D50]" />
            <span>Label-First Standard</span>
          </div>
        </div>
      </section>
    </div>
  );
}
