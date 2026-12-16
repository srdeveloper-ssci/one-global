import Image from "next/image";

/**
 * Soft blue haze blob — Figma "e53131776efa…-Photoroom" (393 × 379, blur 6.75, 32% opacity),
 * scattered down the About page. Place it inside a `-z-20` layer (beneath the 3D canvas)
 * and position it with `className` (Figma x/y via --u on desktop).
 */
export default function HazeBlob({ className = "", size = 393 }: { className?: string; size?: number }) {
  return (
    <Image
      src="/images/about/haze-blob.png"
      alt=""
      width={327}
      height={315}
      style={{ "--s": size } as React.CSSProperties}
      className={`absolute w-[70vw] max-w-[393px] opacity-[0.32] blur-[7px] lg:h-[calc(var(--s)*379/393*var(--u))] lg:w-[calc(var(--s)*var(--u))] lg:max-w-none lg:blur-[calc(6.75*var(--u))] ${className}`}
    />
  );
}
