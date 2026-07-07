import { Upload, BrainCircuit, Link2, Coins } from 'lucide-react';

const steps = [
  {
    step: '01',
    icon: Upload,
    title: 'Tokenize Your Health Profile',
    desc: 'Upload an anonymized hash of your health profile. A HealthDataNFT is minted on Stellar — you keep full ownership and consent control.',
    color: 'bg-brand-600',
  },
  {
    step: '02',
    icon: BrainCircuit,
    title: 'AI Trains Locally',
    desc: 'A medical AI model is sent to your hospital or device. It learns from your data locally. Only encrypted weight updates leave your system.',
    color: 'bg-blue-600',
  },
  {
    step: '03',
    icon: Link2,
    title: 'Weights Anchored On-Chain',
    desc: 'The federated coordinator aggregates all weight updates and records the model fingerprint immutably on Stellar via the ModelRegistry contract.',
    color: 'bg-indigo-600',
  },
  {
    step: '04',
    icon: Coins,
    title: 'Automatic Royalty Payout',
    desc: 'When a pharma company licenses the model, smart contracts automatically split the royalty payment to every contributing patient wallet.',
    color: 'bg-purple-600',
  },
];

export function HowItWorks() {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
      <div className="text-center mb-12">
        <h2 className="text-3xl font-bold text-white mb-3">How It Works</h2>
        <p className="text-slate-400 max-w-xl mx-auto">
          Four steps from data contribution to royalty payout — all secured by
          Stellar smart contracts.
        </p>
      </div>

      <div className="relative">
        {/* Connector line (desktop) */}
        <div className="hidden lg:block absolute top-12 left-[12.5%] right-[12.5%] h-0.5 bg-gradient-to-r from-brand-800 via-indigo-800 to-purple-800" />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map(({ step, icon: Icon, title, desc, color }) => (
            <div key={step} className="card relative text-center">
              <div
                className={`w-12 h-12 rounded-xl ${color} flex items-center justify-center mx-auto mb-4`}
              >
                <Icon className="w-6 h-6 text-white" />
              </div>
              <span className="text-xs font-mono text-slate-500 uppercase tracking-widest">
                Step {step}
              </span>
              <h3 className="text-white font-semibold mt-1 mb-2">{title}</h3>
              <p className="text-slate-400 text-sm leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
