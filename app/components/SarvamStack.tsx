import { Activity, Footprints, Timer } from 'lucide-react';

export function SarvamStack() {
  return (
    <section id="sarvam-stack" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
      <div className="grid gap-6 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6">
          <Activity className="h-6 w-6 text-orange-400" />
          <h3 className="mt-3 text-base font-bold text-white">Sarvam 105B Reasoning</h3>
          <p className="mt-1.5 text-sm text-slate-400">
            Balances weekly volume, recovery spacing, and surface load across 1600m to 42.2K
            training blocks.
          </p>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6">
          <Timer className="h-6 w-6 text-amber-400" />
          <h3 className="mt-3 text-base font-bold text-white">Sarvam Dictate Tweaks</h3>
          <p className="mt-1.5 text-sm text-slate-400">
            Speak post-run feedback in Hindi, Hinglish, or English to reschedule intervals or
            adjust mileage on the fly.
          </p>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6">
          <Footprints className="h-6 w-6 text-emerald-400" />
          <h3 className="mt-3 text-base font-bold text-white">Bulbul Pre-Run Audio</h3>
          <p className="mt-1.5 text-sm text-slate-400">
            Get a crisp 20-second spoken briefing of your warm-up, target splits, and cooldown
            before lacing up.
          </p>
        </div>
      </div>
    </section>
  );
}
