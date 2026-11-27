/**
 * The Lifecycle conveyor (CLAUDE.md §7.3). The ONLY scroll-pinned section on home.
 *
 * Desktop + motion: pin the stage area, scroll the four stages horizontally, move the mauve
 * investor dot along the rail, light each stage mark as it is reached, slide each stage's
 * paper artifacts in, and scrub the ₹ ledger from 100 to 500 with progress.
 * Smaller screens + motion: vertical list; artifacts fade up as they enter. No pin.
 * Reduced motion: vertical list, no movement; the ledger simply shows the end value.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { setLedger } from './ledger';
import lc from '../../content/data/lifecycle.json';

gsap.registerPlugin(ScrollTrigger);

const { ledger } = lc;
const ledgerText = (p: number) =>
  `${ledger.prefix}${Math.round(ledger.from + (ledger.to - ledger.from) * p)}${ledger.suffix}`;

export function initLifecycle() {
  const section = document.querySelector<HTMLElement>('[data-lifecycle]');
  if (!section) return;
  const pin = section.querySelector<HTMLElement>('[data-lc-pin]')!;
  const rail = section.querySelector<HTMLElement>('[data-lc-rail]')!;
  const track = section.querySelector<HTMLElement>('[data-lc-track]')!;
  const stages = [...section.querySelectorAll<HTMLElement>('[data-lc-stage]')];
  const marks = [...section.querySelectorAll<HTMLElement>('[data-lc-mark]')];

  const mm = gsap.matchMedia();

  mm.add(
    {
      pinned: '(min-width: 1024px) and (prefers-reduced-motion: no-preference)',
      calm: '(max-width: 1023px) and (prefers-reduced-motion: no-preference)',
      reduced: '(prefers-reduced-motion: reduce)',
    },
    (ctx) => {
      const { pinned, calm } = ctx.conditions as Record<string, boolean>;

      if (pinned) {
        section.classList.add('is-pinned');

        const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);
        let stops: number[] = [];

        const placeMarks = () => {
          const d = distance() || 1;
          const first = stages[0].offsetLeft;
          stops = stages.map((s) => Math.min((s.offsetLeft - first) / d, 1));
          marks.forEach((m, i) => m.style.setProperty('--at', String(stops[i])));
        };

        const update = (p: number) => {
          rail.style.setProperty('--p', p.toFixed(4));
          const active = stops.reduce((acc, at, i) => (p >= at - 0.02 ? i : acc), 0);
          marks.forEach((m, i) => {
            m.classList.toggle('is-active', i === active);
            m.classList.toggle('is-passed', i < active);
          });
          setLedger(ledgerText(p), { instant: true });
        };

        const conveyor = gsap.to(track, {
          x: () => -distance(),
          ease: 'none',
          scrollTrigger: {
            trigger: pin,
            start: 'top top',
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 0.6,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onRefresh: (self) => { placeMarks(); update(self.progress); },
            onUpdate: (self) => update(self.progress),
          },
        });

        // Paper artifacts slide onto the table as their stage arrives.
        stages.forEach((stage, i) => {
          const cards = stage.querySelectorAll<HTMLElement>('[data-card]');
          const text = stage.querySelectorAll<HTMLElement>('.lc-stage__text > *');
          const anim = gsap.timeline({ paused: true, defaults: { ease: 'expo.out' } })
            .from(text, { y: 30, opacity: 0, duration: 0.9, stagger: 0.06 }, 0)
            .from(cards, { y: 90, rotation: '+=8', opacity: 0, duration: 1.1, stagger: 0.12 }, 0.1);

          ScrollTrigger.create(
            i === 0
              ? { trigger: pin, start: 'top 70%', onEnter: () => anim.play(), onLeaveBack: () => anim.reverse() }
              : {
                  trigger: stage,
                  containerAnimation: conveyor,
                  start: 'left 80%',
                  onEnter: () => anim.play(),
                  onLeaveBack: () => anim.reverse(),
                },
          );
        });

        return () => section.classList.remove('is-pinned');
      }

      if (calm) {
        stages.forEach((stage) => {
          gsap.from(stage.querySelectorAll('[data-card], .lc-stage__text > *'), {
            y: 32,
            opacity: 0,
            duration: 0.9,
            ease: 'expo.out',
            stagger: 0.06,
            scrollTrigger: { trigger: stage, start: 'top 85%', once: true },
          });
        });
      }

      // Reduced motion (and the calm layout): the ledger shows the journey's end value here.
      ScrollTrigger.create({
        trigger: section,
        start: 'top 50%',
        end: 'bottom 50%',
        onToggle: (self) => self.isActive && setLedger(ledgerText(1)),
      });
    },
  );

  // Pin distances depend on final font metrics.
  document.fonts.ready.then(() => ScrollTrigger.refresh());
}
