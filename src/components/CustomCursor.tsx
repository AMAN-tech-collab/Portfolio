import { useEffect, useRef, useState } from 'react';

interface CustomCursorProps {
  reducedMotion: boolean;
}

type CursorVariant = 'default' | 'interactive' | 'project' | 'portrait';

export default function CustomCursor({ reducedMotion }: CustomCursorProps) {
  const dotRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const auraRef = useRef<HTMLDivElement | null>(null);
  const labelRef = useRef<HTMLSpanElement | null>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined') {
      setEnabled(false);
      return;
    }

    const isFinePointer = window.matchMedia('(pointer: fine)').matches;
    const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;
    if (!isFinePointer || isCoarsePointer) {
      setEnabled(false);
      return;
    }

    setEnabled(true);

    let mouseX = -200;
    let mouseY = -200;
    let ringX = -200;
    let ringY = -200;
    let auraX = -200;
    let auraY = -200;
    let isVisible = false;
    let isPressed = false;
    let variant: CursorVariant = 'default';
    let rafId = 0;

    const resolveVariant = (target: EventTarget | null): CursorVariant => {
      const el = target as HTMLElement | null;
      if (!el) return 'default';
      if (el.closest('[data-cursor="project"]')) return 'project';
      if (el.closest('[data-cursor="portrait"]')) return 'portrait';
      if (el.closest('a, button, input, textarea, [data-cursor="interactive"], [role="button"]')) {
        return 'interactive';
      }
      return 'default';
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      mouseX = e.clientX;
      mouseY = e.clientY;
      isVisible = true;
      variant = resolveVariant(e.target);
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      isPressed = true;
    };

    const onPointerUp = () => {
      isPressed = false;
    };

    const onPointerLeave = () => {
      isVisible = false;
    };

    const animate = () => {
      ringX += (mouseX - ringX) * 0.14;
      ringY += (mouseY - ringY) * 0.14;

      auraX += (mouseX - auraX) * 0.08;
      auraY += (mouseY - auraY) * 0.08;

      if (dotRef.current) {
        const dotScale = isPressed ? 0.72 : variant === 'interactive' ? 0.65 : variant === 'project' ? 0 : 1;
        dotRef.current.style.opacity = isVisible ? '1' : '0';
        dotRef.current.style.transform = `translate3d(${mouseX - 4}px, ${mouseY - 4}px, 0) scale(${dotScale})`;
      }

      if (ringRef.current) {
        let ringScale = 1;
        let borderColor = 'rgba(147, 197, 253, 0.52)';
        let bgColor = 'transparent';
        let shadow = '0 0 18px rgba(59, 130, 246, 0.22)';

        if (variant === 'interactive') {
          ringScale = 1.6;
          borderColor = 'rgba(96, 165, 250, 0.92)';
          bgColor = 'rgba(59, 130, 246, 0.12)';
          shadow = '0 0 28px rgba(59, 130, 246, 0.45)';
        } else if (variant === 'project') {
          ringScale = 2.05;
          borderColor = 'rgba(129, 140, 248, 0.95)';
          bgColor = 'rgba(15, 23, 42, 0.72)';
          shadow = '0 0 32px rgba(99, 102, 241, 0.42)';
        } else if (variant === 'portrait') {
          ringScale = 1.85;
          borderColor = 'rgba(167, 139, 250, 0.85)';
          bgColor = 'rgba(124, 58, 237, 0.08)';
          shadow = '0 0 30px rgba(124, 58, 237, 0.35)';
        }

        if (isPressed) {
          ringScale *= 0.84;
        }

        ringRef.current.style.opacity = isVisible ? '1' : '0';
        ringRef.current.style.transform = `translate3d(${ringX - 18}px, ${ringY - 18}px, 0) scale(${ringScale})`;
        ringRef.current.style.borderColor = borderColor;
        ringRef.current.style.backgroundColor = bgColor;
        ringRef.current.style.boxShadow = shadow;
      }

      if (labelRef.current) {
        labelRef.current.style.opacity = variant === 'project' && isVisible ? '1' : '0';
      }

      if (auraRef.current) {
        auraRef.current.style.opacity = isVisible ? '1' : '0';
        auraRef.current.style.transform = `translate3d(${auraX - 190}px, ${auraY - 190}px, 0)`;
      }

      rafId = requestAnimationFrame(animate);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave, { passive: true });
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      document.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [reducedMotion]);

  if (!enabled) return null;

  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[1] hidden lg:block overflow-hidden"
      >
        <div
          ref={auraRef}
          className="fixed top-0 left-0 w-[380px] h-[380px] rounded-full opacity-0 will-change-transform transition-opacity duration-300"
          style={{
            background:
              'radial-gradient(circle, rgba(59,130,246,0.14) 0%, rgba(124,58,237,0.07) 42%, transparent 70%)',
          }}
        />
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[95] hidden lg:block"
      >
        <div
          ref={ringRef}
          className="fixed top-0 left-0 w-9 h-9 rounded-full border border-blue-300/50 opacity-0 flex items-center justify-center transition-[border-color,background-color,box-shadow] duration-150 will-change-transform"
        >
          <span
            ref={labelRef}
            className="text-[7px] font-mono uppercase tracking-wider text-white opacity-0 transition-opacity duration-150 select-none"
          >
            View
          </span>
        </div>
        <div
          ref={dotRef}
          className="fixed top-0 left-0 w-2 h-2 rounded-full bg-[#38BDF8] opacity-0 will-change-transform"
          style={{ boxShadow: '0 0 12px rgba(56, 189, 248, 0.9)' }}
        />
      </div>
    </>
  );
}
