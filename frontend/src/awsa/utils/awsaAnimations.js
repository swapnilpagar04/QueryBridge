import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import SplitType from 'split-type';

let registered = false;

function ensureRegistered() {
  if (registered) return;
  gsap.registerPlugin(ScrollTrigger);
  registered = true;
}

function getFirstTruthyAttribute(el, keys) {
  for (const k of keys) {
    if (el.getAttribute(k) === 'true') return k;
  }
  return null;
}

export function initAwsaAnimations(root = document) {
  if (typeof window === 'undefined') return () => {};
  ensureRegistered();

  const splitInstances = [];
  const triggers = [];

  // Number counters
  root.querySelectorAll('.numberanimation').forEach((el) => {
    const to = Number(el.getAttribute('data-to') ?? el.textContent ?? 0);
    const prefix = el.getAttribute('data-prefix') ?? '';
    const suffix = el.getAttribute('data-suffix') ?? '';

    const state = { value: 0 };
    const tween = gsap.to(state, {
      value: Number.isFinite(to) ? to : 0,
      duration: 1.25,
      ease: 'power2.out',
      paused: true,
      onUpdate: () => {
        const v = Math.round(state.value);
        el.textContent = `${prefix}${v}${suffix}`;
      },
      onStart: () => {
        el.textContent = `${prefix}0${suffix}`;
      },
    });

    const st = ScrollTrigger.create({
      trigger: el,
      start: 'top 85%',
      once: true,
      onEnter: () => tween.play(0),
    });

    triggers.push(st);
  });

  // Text split animations
  root.querySelectorAll('[text-split="true"]').forEach((el) => {
    const animKey = getFirstTruthyAttribute(el, [
      'words-slide-up',
      'words-rotate-in',
      'words-slide-from-right',
      'scrub-each-word',
      'words-fade-in',
      'letters-slide-up',
      'letters-slide-down',
      'letters-fade-in',
      'letters-fade-in-random',
    ]);

    if (!animKey) return;

    const splitMode = animKey.startsWith('letters-') ? 'chars' : 'words';
    const split = new SplitType(el, { types: splitMode });
    splitInstances.push(split);

    const targets =
      splitMode === 'chars'
        ? split.chars
        : split.words;

    if (!targets || targets.length === 0) return;

    gsap.set(targets, { willChange: 'transform,opacity' });

    const common = {
      trigger: el,
      start: 'top 90%',
      end: 'bottom 30%',
    };

    if (animKey === 'scrub-each-word') {
      const tween = gsap.fromTo(
        targets,
        { opacity: 0.1 },
        { opacity: 1, ease: 'none', stagger: 0.06 }
      );
      const st = ScrollTrigger.create({ ...common, scrub: true, animation: tween });
      triggers.push(st);
      return;
    }

    let fromVars = { opacity: 0, yPercent: 30 };
    let toVars = { opacity: 1, yPercent: 0, duration: 0.8, ease: 'power3.out' };
    let stagger = 0.04;

    switch (animKey) {
      case 'words-fade-in':
      case 'letters-fade-in':
        fromVars = { opacity: 0 };
        toVars = { opacity: 1, duration: 0.7, ease: 'power2.out' };
        stagger = 0.03;
        break;
      case 'letters-fade-in-random':
        fromVars = { opacity: 0 };
        toVars = { opacity: 1, duration: 0.7, ease: 'power2.out' };
        stagger = { each: 0.02, from: 'random' };
        break;
      case 'words-rotate-in':
        fromVars = { opacity: 0, rotateX: 90, yPercent: 30, transformOrigin: '50% 100%' };
        toVars = { opacity: 1, rotateX: 0, yPercent: 0, duration: 0.9, ease: 'power3.out' };
        stagger = 0.05;
        break;
      case 'words-slide-from-right':
        fromVars = { opacity: 0, xPercent: 35 };
        toVars = { opacity: 1, xPercent: 0, duration: 0.85, ease: 'power3.out' };
        stagger = 0.05;
        break;
      case 'letters-slide-down':
        fromVars = { opacity: 0, yPercent: -35 };
        toVars = { opacity: 1, yPercent: 0, duration: 0.75, ease: 'power3.out' };
        stagger = 0.02;
        break;
      case 'letters-slide-up':
      case 'words-slide-up':
      default:
        break;
    }

    const tween = gsap.fromTo(targets, fromVars, { ...toVars, stagger });
    const st = ScrollTrigger.create({
      ...common,
      once: true,
      animation: tween,
    });
    triggers.push(st);
  });

  return () => {
    triggers.forEach((t) => t.kill());
    splitInstances.forEach((s) => s.revert());
  };
}

