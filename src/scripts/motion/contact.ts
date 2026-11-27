/**
 * Contact: copy-to-clipboard for the email, and the sleeping dog (CLAUDE.md §7.8).
 * Dog: walks in from the right edge, turns around once, lies down on "Say hello",
 * z's drift up. Hover/focus on the button wakes it. Reduced motion: asleep from the start.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { prefersReducedMotion } from './reduced-motion';

gsap.registerPlugin(ScrollTrigger);

function initCopy(root: HTMLElement) {
  const btn = root.querySelector<HTMLButtonElement>('[data-copy]');
  const status = root.querySelector<HTMLElement>('[data-copy-status]');
  if (!btn) return;
  btn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(btn.dataset.copy!);
      btn.textContent = btn.dataset.done!;
      btn.classList.add('is-done');
      if (status) status.textContent = `${btn.dataset.copy} ${btn.dataset.done}`;
      setTimeout(() => { btn.textContent = btn.dataset.label!; btn.classList.remove('is-done'); }, 2000);
    } catch {
      window.location.href = `mailto:${btn.dataset.copy}`;
    }
  });
}

function initDog(root: HTMLElement) {
  const dog = root.querySelector<HTMLElement>('[data-dog]');
  const hello = root.querySelector<HTMLElement>('[data-hello]');
  if (!dog || !hello) return;
  const walk = dog.querySelector<SVGGElement>('[data-dog-walk]')!;
  const sleep = dog.querySelector<SVGGElement>('[data-dog-sleep]')!;
  const bob = dog.querySelector<SVGGElement>('[data-dog-bob]')!;
  const legsA = dog.querySelectorAll('.dog__leg--a');
  const legsB = dog.querySelectorAll('.dog__leg--b');
  const zs = dog.querySelectorAll<SVGTextElement>('[data-z]');
  let asleep = false;

  const wake = (on: boolean) => { if (asleep) dog.classList.toggle('is-awake', on); };
  hello.addEventListener('pointerenter', () => wake(true));
  hello.addEventListener('pointerleave', () => wake(false));
  hello.addEventListener('focus', () => wake(true));
  hello.addEventListener('blur', () => wake(false));

  const snooze = () => {
    asleep = true;
    if (prefersReducedMotion()) return;
    gsap.fromTo(zs, { y: 6, opacity: 0 }, { y: -10, opacity: 1, duration: 1.6, ease: 'sine.out', stagger: 0.5, repeat: -1, repeatDelay: 0.4, yoyo: false });
  };

  if (prefersReducedMotion()) { snooze(); return; }

  // Hidden until it walks in
  gsap.set(sleep, { opacity: 0 });
  gsap.set(walk, { opacity: 1 });
  gsap.set(zs, { opacity: 0 });
  const startX = () => window.innerWidth - dog.getBoundingClientRect().left + 40;
  gsap.set(dog, { x: startX() });

  const stride = gsap.timeline({ paused: true, repeat: -1, yoyo: true, defaults: { duration: 0.22, ease: 'sine.inOut' } })
    .fromTo(legsA, { rotation: 18 }, { rotation: -18 }, 0)
    .fromTo(legsB, { rotation: -18 }, { rotation: 18 }, 0)
    .fromTo(bob, { y: 0 }, { y: -1.5 }, 0);

  const tl = gsap.timeline({ paused: true, onComplete: snooze });
  tl.add(() => { stride.play(); }, 0)
    .to(dog, { x: 0, duration: 2.6, ease: 'power1.out' }, 0)
    // turn around once, like settling in
    .to(dog, { keyframes: [
      { x: 16, y: -4, scaleX: -1, duration: 0.45, ease: 'sine.inOut' },
      { x: 0, y: 0, scaleX: -1, duration: 0.35, ease: 'sine.inOut' },
      { x: -10, y: -3, scaleX: 1, duration: 0.4, ease: 'sine.inOut' },
      { x: 0, y: 0, duration: 0.3, ease: 'sine.inOut' },
    ] }, 2.6)
    .add(() => { stride.pause(); gsap.set([...legsA, ...legsB, bob], { rotation: 0, y: 0 }); })
    // lie down
    .to(walk, { opacity: 0, duration: 0.35 }, '+=0.05')
    .fromTo(sleep, { opacity: 0, scaleY: 1.12, transformOrigin: '50% 100%' }, { opacity: 1, scaleY: 1, duration: 0.6, ease: 'expo.out' }, '<');

  ScrollTrigger.create({ trigger: hello, start: 'top 80%', once: true, onEnter: () => tl.play() });
}

export function initContact() {
  const root = document.querySelector<HTMLElement>('[data-contact]');
  if (!root) return;
  initCopy(root);
  initDog(root);
}
