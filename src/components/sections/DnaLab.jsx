import SplitReveal from '@/components/motion/SplitReveal';
import Reveal from '@/components/motion/Reveal';
import DnaParticles from '@/components/canvas/DnaParticles';

const SERVICES = [
  { n: '01', title: 'Strategy', desc: 'Narrative architecture and motion direction for brands that refuse to be ignored.' },
  { n: '02', title: 'Design', desc: 'Interface systems with weight — type physics, depth, and atmosphere engineered as one.' },
  { n: '03', title: 'Engineering', desc: 'WebGL, shaders, and performance systems. Sixty frames per second, always.' },
];

/**
 * DNA Lab — the process. A split layout: sticky typography on the left,
 * a reactive 3D particle cloud on the right that morphs as you scroll.
 * The cloud represents the living process behind the craft.
 */
export default function DnaLab() {
  return (
    <section id="process" className="relative bg-deepshadow py-32 md:py-0 md:h-[200vh]">
      <div className="md:sticky md:top-0 md:flex md:h-screen md:items-center">
        <div className="grid w-full grid-cols-1 gap-12 px-6 md:grid-cols-2 md:gap-8 md:px-16">
          {/* left — sticky text */}
          <div className="flex flex-col justify-center">
            <Reveal as="span" className="font-mono text-xs uppercase tracking-wide-mono text-primary" start="top 80%">
              — The Process
            </Reveal>
            <SplitReveal
              as="h2"
              text="Engineered Atmosphere"
              className="mt-6 font-display text-5xl tracking-ultra text-foreground md:text-7xl"
              start="top 75%"
            />
            <Reveal as="p" className="mt-8 max-w-md text-balance text-muted-foreground" start="top 70%">
              We treat the viewport as a camera lens. Every layer is choreographed —
              inertia, momentum, anticipation, and follow-through — so the interface
              breathes before it functions.
            </Reveal>

            <div className="mt-14 flex flex-col divide-y divide-border">
              {SERVICES.map((s) => (
                <Reveal
                  key={s.n}
                  as="div"
                  className="group flex items-baseline gap-6 py-5 transition-colors duration-300 hover:text-primary"
                  start="top 85%"
                >
                  <span className="font-mono text-xs text-muted-foreground">{s.n}</span>
                  <div>
                    <h3 className="font-display text-2xl tracking-ultra text-foreground transition-transform duration-500 group-hover:translate-x-2">{s.title}</h3>
                    <p className="mt-2 max-w-sm text-sm text-muted-foreground">{s.desc}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>

          {/* right — reactive particle cloud */}
          <div className="relative h-[60vh] md:h-[80vh]">
            <div className="absolute inset-0">
              <DnaParticles />
            </div>
            <div className="pointer-events-none absolute inset-0 vignette" />
            <Reveal as="span" className="absolute bottom-0 left-0 font-mono text-[10px] uppercase tracking-wide-mono text-muted-foreground" start="top 90%">
              Living system — morphs with scroll
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}