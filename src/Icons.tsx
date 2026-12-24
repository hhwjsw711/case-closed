import { useId } from "react";
/** One hand-inked set, drawn on a 24 grid with a single pen weight. */
const D: Record<string, string> = {
  board: "M3 5h18v13H3zM7 9h3v4H7zM14 8h3.5v3H14zM8.5 9l7-1",
  terminal: "M4 4h16v11H4zM8 19h8M12 15v4M7.5 8l2 2-2 2M12 12h3.5",
  phone: "M4 9c0-3 3.5-5 8-5s8 2 8 5v1.5h-4V8.6C15 8 13.6 7.8 12 7.800S9 8 8 8.600v1.900H4zM8 12.500 5.500 20h13L16 12.500M12 14a2.300 2.300 0 1 0 .01 0",
  recorder: "M3 6h18v12H3zM8.200 9.800a2.200 2.200 0 1 0 .01 0M15.800 9.800a2.200 2.200 0 1 0 .01 0M8.200 14.200h7.600",
  notebook: "M6 3.500h12v17H6zM6 7H4M6 12H4M6 17H4M9.500 8.500h5.500M9.500 12h5.500M9.500 15.500h3",
  file: "M3 7h7l1.500 2H21v11H3zM3 7V5h6l1.500 2M8 14.500l2.500 2.500 5-5",
  manual: "M12 6c-2-1.600-5-2-8.500-1.500v14c3.500-.5 6.500 0 8.500 1.500 2-1.500 5-2 8.500-1.500v-14C17 4 14 4.400 12 6zM12 6v14",
  sound: "M4 9.500h3.500L12 5.500v13l-4.500-4H4zM15 9c1.500 1.700 1.500 4.300 0 6M17.500 6.500c3 3 3 8 0 11",
  mute: "M4 9.500h3.500L12 5.500v13l-4.500-4H4zM15.500 9.500l5 5M20.500 9.500l-5 5",
  leave: "M13 4H5v16h8M10 12h10M16.500 8l4 4-4 4",
  play: "M8 5.500v13l10.500-6.500z", pause: "M8 5.500v13M16 5.500v13", full: "M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5", close: "M5 5l14 14M19 5 5 19",
  screens: "M3 5h11v8H3zM6 16h5M10 10.500h11v8H10zM13 21.500h5", glass: "M6 3h12M6 21h12M7 3c0 5 3.500 6 5 9 1.500-3 5-4 5-9M7 21c0-5 3.500-6 5-9 1.500 3 5 4 5 9",
};
export function Icon({ n }: { n: string }) { return <svg className="ico" viewBox="0 0 24 24" aria-hidden><path d={D[n]} /></svg>; }
/** The rubber stamp brand mark, localized in Chinese. */
export function Mark({ className = "" }: { className?: string }) {
  const id = useId();
  return <svg className={`mark ${className}`} viewBox="0 0 300 104" role="img" aria-label="结案">
    <defs><filter id={id}><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="7" result="n" /><feDisplacementMap in="SourceGraphic" in2="n" scale="1.6" xChannelSelector="R" yChannelSelector="G" /></filter></defs>
    <g filter={`url(#${id})`} fill="none" stroke="currentColor">
      <rect x="6" y="6" width="288" height="92" rx="2" strokeWidth="6" />
      <rect x="15" y="15" width="270" height="74" rx="1" strokeWidth="2.2" />
      <text x="104" y="73" textAnchor="middle" fill="currentColor" stroke="none" fontFamily="var(--news)" fontWeight="700" fontSize="60">结</text>
      <text x="196" y="73" textAnchor="middle" fill="currentColor" stroke="none" fontFamily="var(--news)" fontWeight="700" fontSize="60">案</text>
    </g>
  </svg>;
}
