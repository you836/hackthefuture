import { AlertTriangle, ArrowRight, CheckCircle2, HelpCircle } from 'lucide-react';
import EchoText from './EchoText';
import GlassIcons from './GlassIcons';
import RippleDistortion from './RippleDistortion';

interface StartScreenProps {
  onGetStarted: () => void;
}

export function StartScreen({ onGetStarted }: StartScreenProps) {
  const featureIcons = [
    {
      id: 'confirmed',
      icon: <CheckCircle2 className="h-6 w-6" />,
      label: 'Confirmed',
      color: 'green',
      onClick: onGetStarted,
    },
    {
      id: 'unclear',
      icon: <AlertTriangle className="h-6 w-6" />,
      label: 'Unclear',
      color: 'orange',
      onClick: onGetStarted,
    },
    {
      id: 'missing',
      icon: <HelpCircle className="h-6 w-6" />,
      label: 'Missing',
      color: 'red',
      onClick: onGetStarted,
    },
  ];

  return (
    <div className="relative flex min-h-dvh w-full flex-col items-center justify-center overflow-hidden bg-slate-950 px-6 py-12 text-white">
      {/* Interactive WebGL Ripple Distortion Background */}
      <div className="absolute inset-0 z-0">
        <RippleDistortion
          brushSize={150}
          strength={0.2}
          swirl={1}
          rings={4}
          spread={5}
          fade={3}
          spacing={15}
          tint="#a855f7"
          tintAmount={0.18}
          grayscale={true}
          trigger="both"
          quality="medium"
        />
      </div>

      {/* Subtle dark readability scrim */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] bg-slate-950/55"
      />

      {/* Foreground Hero Content */}
      <div className="relative z-10 flex max-w-3xl flex-col items-center text-center">
        <EchoText
          text="BriefReady"
          echoes={12}
          lag={0.22}
          offset={34}
          direction="right"
          fade={0.72}
          blur={3}
          tint="#7dd3fc"
          mode="both"
          trail="auto"
          clickBurst={true}
          fontSize="clamp(3rem, 10vw, 6.75rem)"
          fontWeight={800}
          color="#ffffff"
        />

        <p className="mt-6 max-w-lg text-sm leading-relaxed text-slate-200 sm:text-base">
          Turn vague client messages into clear, verified project briefs — separating
          confirmed facts, unclear wording, and missing decisions.
        </p>

        {/* GlassIcons Feature Pillars */}
        <div className="mt-9">
          <GlassIcons
            items={featureIcons}
            size={64}
            gap={44}
            columns={3}
            theme="dark"
            labels="always"
            plate="tilt"
            hover="lift"
          />
        </div>

        <button
          type="button"
          onClick={onGetStarted}
          className="mt-12 inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-semibold text-slate-950 shadow-lg shadow-black/30 transition hover:scale-[1.02] hover:bg-sky-50 active:scale-[0.99] cursor-pointer"
        >
          Get Started
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
