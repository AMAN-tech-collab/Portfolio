import { motion, useMotionValue, useSpring } from 'motion/react';
import { useRef, useState } from 'react';

interface BaseProps {
  children: React.ReactNode;
  className?: string;
  wrapperClassName?: string;
  magneticStrength?: number;
  reducedMotion?: boolean;
  variant?: 'primary' | 'secondary';
  ariaLabel?: string;
}

interface ButtonModeProps extends BaseProps {
  as?: 'button';
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
}

interface AnchorModeProps extends BaseProps {
  as: 'a';
  href: string;
  target?: string;
  rel?: string;
  onClick?: (e: React.MouseEvent<HTMLAnchorElement>) => void;
}

type MagneticButtonProps = ButtonModeProps | AnchorModeProps;

export default function MagneticButton(props: MagneticButtonProps) {
  const {
    children,
    className = '',
    wrapperClassName = '',
    magneticStrength = 0.24,
    reducedMotion = false,
    variant = 'primary',
    ariaLabel,
  } = props;

  const isDisabled = props.as !== 'a' && Boolean(props.disabled);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [spot, setSpot] = useState({ x: 50, y: 50, active: false });

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const springX = useSpring(rawX, { stiffness: 260, damping: 18, mass: 0.45 });
  const springY = useSpring(rawY, { stiffness: 260, damping: 18, mass: 0.45 });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || isDisabled || e.pointerType !== 'mouse' || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const relX = e.clientX - rect.left;
    const relY = e.clientY - rect.top;

    const offsetX = (relX - rect.width / 2) * magneticStrength;
    const offsetY = (relY - rect.height / 2) * magneticStrength;
    rawX.set(offsetX);
    rawY.set(offsetY);

    setSpot({
      x: (relX / rect.width) * 100,
      y: (relY / rect.height) * 100,
      active: true,
    });
  };

  const handlePointerLeave = () => {
    rawX.set(0);
    rawY.set(0);
    setSpot((prev) => ({ ...prev, active: false }));
  };

  const baseVariantClasses =
    variant === 'primary'
      ? 'text-white bg-[#2563EB] hover:bg-[#3B82F6] border border-[#60A5FA]/40 shadow-[0_8px_28px_-8px_rgba(37,99,235,0.65)]'
      : 'text-slate-100 bg-[#0D111C]/90 hover:bg-[#141B2D] border border-white/15 hover:border-[#60A5FA]/50';

  const sheenStyle = {
    background: `radial-gradient(120px circle at ${spot.x}% ${spot.y}%, rgba(255,255,255,${
      variant === 'primary' ? '0.28' : '0.16'
    }), transparent 65%)`,
    opacity: spot.active && !isDisabled ? 1 : 0,
  };

  const innerContent = (
    <>
      <span
        aria-hidden="true"
        style={sheenStyle}
        className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-200"
      />
      <span className="relative z-10 inline-flex items-center justify-center gap-2">
        {children}
      </span>
    </>
  );

  const sharedInteractiveClasses = `relative overflow-hidden inline-flex items-center justify-center font-medium rounded-xl transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer select-none disabled:opacity-65 disabled:cursor-not-allowed ${baseVariantClasses} ${className}`;

  return (
    <motion.div
      ref={containerRef}
      style={reducedMotion || isDisabled ? undefined : { x: springX, y: springY }}
      whileTap={reducedMotion || isDisabled ? undefined : { scale: 0.97 }}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`inline-block ${wrapperClassName}`}
    >
      {props.as === 'a' ? (
        <a
          href={props.href}
          target={props.target}
          rel={props.rel}
          onClick={props.onClick}
          aria-label={ariaLabel}
          data-cursor="interactive"
          className={sharedInteractiveClasses}
        >
          {innerContent}
        </a>
      ) : (
        <button
          type={props.type ?? 'button'}
          disabled={isDisabled}
          onClick={props.onClick}
          aria-label={ariaLabel}
          data-cursor="interactive"
          className={sharedInteractiveClasses}
        >
          {innerContent}
        </button>
      )}
    </motion.div>
  );
}
