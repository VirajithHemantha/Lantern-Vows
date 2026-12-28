import type { ReactNode } from 'react';
import type { EventArt } from '../lib/wedding';

/** Six dimensional illustrations in midnight blue, ivory and antique gold. */
const art: Record<EventArt, ReactNode> = {
  // garden gate standing open
  arrival: (
    <>
      <path d="M52 170V84a48 48 0 0 1 96 0v86z" fill="url(#ea-glow)" />
      <path d="M70 170c4-34 14-52 30-62 16 10 26 28 30 62z" fill="url(#ea-ivory)" opacity=".5" />
      <path d="M36 170V80a64 64 0 0 1 128 0v90h-17V84a47 47 0 0 0-94 0v86z" fill="url(#ea-ivory)" />
      <path d="M36 170V80a64 64 0 0 1 64-64v21a47 47 0 0 0-47 47v86z" fill="#fff" opacity=".18" />
      <path d="M45 170V82a55 55 0 0 1 110 0v88" fill="none" stroke="url(#ea-gold)" strokeWidth="2.4" />
      <path d="M53 90 30 78v98l23-7zM147 90l23-12v98l-23-7z" fill="url(#ea-navy)" stroke="url(#ea-gold)" strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M36 92v74M42 95v70M48 98v69M164 92v74M158 95v70M152 98v69M30 122l23 3M170 122l-23 3" stroke="url(#ea-gold)" strokeWidth="1.8" />
      <circle cx="51" cy="130" r="2.6" fill="#FFDDA3" /><circle cx="149" cy="130" r="2.6" fill="#FFDDA3" />
      <path d="M28 170h28v10H28zM144 170h28v10h-28z" fill="url(#ea-ivory)" /><path d="M28 170h28v3H28zM144 170h28v3h-28z" fill="url(#ea-gold)" />
      <Rose x={100} y={20} s={1.15} /><Rose x={76} y={27} s={0.85} /><Rose x={124} y={27} s={0.85} /><Rose x={56} y={43} s={0.65} /><Rose x={144} y={43} s={0.65} />
    </>
  ),
  // domed ceremony pavilion
  ceremony: (
    <>
      <ellipse cx="100" cy="120" rx="52" ry="56" fill="url(#ea-glow)" />
      <path d="M98 14h4v14h-4z" fill="url(#ea-gold)" /><circle cx="100" cy="13" r="5" fill="url(#ea-gold)" />
      <path d="M44 76c2-32 26-50 56-50s54 18 56 50z" fill="url(#ea-navy)" />
      <path d="M44 76c2-32 26-50 56-50-14 10-24 28-25 50zM100 26c14 10 24 28 25 50h31c-2-32-26-50-56-50z" fill="#fff" opacity=".07" />
      <path d="M44 76c2-32 26-50 56-50s54 18 56 50M75 76c1-22 11-40 25-50 14 10 24 28 25 50M100 26v50" fill="none" stroke="url(#ea-gold)" strokeWidth="2.2" />
      <path d="M34 76h132v11H34z" fill="url(#ea-ivory)" /><path d="M34 76h132v3H34zM38 87h124v3H38z" fill="url(#ea-gold)" />
      {[42, 66, 124, 148].map((x) => <g key={x}><path d={`M${x} 92h10v72h-10z`} fill="url(#ea-pillar)" /><path d={`M${x - 2} 90h14v4h-14zM${x - 2} 162h14v5h-14z`} fill="url(#ea-gold)" /></g>)}
      <path d="M52 92c14 6 14 40 2 60M148 92c-14 6-14 40-2 60" fill="none" stroke="#F7EEDD" strokeWidth="5" opacity=".55" strokeLinecap="round" />
      <path d="M36 167h128v7H36z" fill="url(#ea-ivory)" /><path d="M26 174h148v8H26z" fill="url(#ea-ivory)" /><path d="M26 174h148v2.4H26zM36 167h128v2H36z" fill="url(#ea-gold)" />
      <Rose x={58} y={84} s={0.8} /><Rose x={78} y={90} s={0.7} /><Rose x={100} y={93} s={0.95} /><Rose x={122} y={90} s={0.7} /><Rose x={142} y={84} s={0.8} />
    </>
  ),
  rings: (
    <>
      <ellipse cx="100" cy="112" rx="80" ry="60" fill="url(#ea-glow)" opacity=".7" />
      <circle cx="74" cy="118" r="42" fill="none" stroke="url(#ea-ring)" strokeWidth="13" />
      <circle cx="74" cy="118" r="47" fill="none" stroke="#FFF3D6" strokeWidth="1.6" opacity=".8" /><circle cx="74" cy="118" r="36.4" fill="none" stroke="#6d4213" strokeWidth="1.6" opacity=".7" />
      <g transform="rotate(16 126 118)">
        <circle cx="126" cy="118" r="38" fill="none" stroke="url(#ea-ring)" strokeWidth="10" />
        <circle cx="126" cy="118" r="42" fill="none" stroke="#FFF3D6" strokeWidth="1.5" opacity=".8" /><circle cx="126" cy="118" r="33.6" fill="none" stroke="#6d4213" strokeWidth="1.5" opacity=".7" />
        <path d="M112 78l5-9h18l5 9-14 9z" fill="url(#ea-gold)" />
        <path d="M108 58l9-13h18l9 13-18 23z" fill="url(#ea-gem)" stroke="#fff" strokeWidth="1" strokeLinejoin="round" />
        <path d="M108 58h36M117 45l3 13 6 23 6-23 3-13M120 58l6-13 6 13" fill="none" stroke="#fff" strokeWidth=".9" opacity=".85" />
      </g>
      {/* first ring passes over the second once, so they are linked */}
      <path d="M96.5 82.2A42 42 0 0 1 115 110" fill="none" stroke="url(#ea-ring)" strokeWidth="13" /><path d="M100 78.900A47 47 0 0 1 120.300 109" fill="none" stroke="#FFF3D6" strokeWidth="1.6" opacity=".8" />
      <Rose x={52} y={164} s={1.1} /><Rose x={78} y={172} s={0.9} /><path d="M92 176c14 2 26-2 34-10-14-4-26 0-34 10zM36 168c-10 4-18 2-24-4 10-6 18-4 24 4z" fill="url(#ea-gold)" />
    </>
  ),
  reception: (
    <>
      <ellipse cx="100" cy="80" rx="76" ry="62" fill="url(#ea-glow)" opacity=".75" />
      {[['rotate(13 70 100)', 70], ['rotate(-13 130 100)', 130]].map(([t, x]) => {
        const c = Number(x);
        return (
          <g transform={String(t)} key={c}>
            <path d={`M${c - 19} 30c-4 40 2 66 19 70 17-4 23-30 19-70z`} fill="#F7EEDD" opacity=".16" />
            <path d={`M${c - 20.300} 52c0 28 6 44 20.300 48 14.300-4 20.300-20 20.300-48z`} fill="url(#ea-wine)" />
            <ellipse cx={c} cy="52" rx="20.300" ry="4" fill="#FFF0C9" />
            <path d={`M${c - 19} 30c-4 40 2 66 19 70 17-4 23-30 19-70`} fill="none" stroke="#F7EEDD" strokeWidth="1.6" opacity=".9" />
            <ellipse cx={c} cy="30" rx="19" ry="3.6" fill="none" stroke="url(#ea-gold)" strokeWidth="2.2" />
            <path d={`M${c - 13} 40c-2 22 0 36 6 46`} fill="none" stroke="#fff" strokeWidth="3" opacity=".55" strokeLinecap="round" />
            <path d={`M${c - 2} 99h4l1 58h-6z`} fill="url(#ea-pillar)" /><circle cx={c} cy="103" r="4.200" fill="url(#ea-gold)" />
            <ellipse cx={c} cy="160" rx="22" ry="5.500" fill="url(#ea-ivory)" stroke="url(#ea-gold)" strokeWidth="1.800" />
            {[[-6, 84], [5, 74], [-2, 66], [8, 60], [-9, 62], [2, 90]].map(([a, b]) => <circle key={b} cx={c + a} cy={b} r="1.500" fill="#fff" opacity=".85" />)}
          </g>
        );
      })}
      <path d="M100 8v12M84 13l5 9M116 13l-5 9" stroke="#FFDDA3" strokeWidth="2.400" strokeLinecap="round" />
      <Rose x={100} y={172} s={1.1} /><Rose x={80} y={178} s={0.75} /><Rose x={120} y={178} s={0.75} />
    </>
  ),
  dinner: (
    <>
      <ellipse cx="100" cy="104" rx="82" ry="62" fill="url(#ea-glow)" opacity=".6" />
      <ellipse cx="100" cy="150" rx="84" ry="16" fill="url(#ea-navy)" stroke="url(#ea-gold)" strokeWidth="2.500" />
      <ellipse cx="100" cy="145" rx="70" ry="11" fill="url(#ea-ivory)" /><ellipse cx="100" cy="145" rx="70" ry="11" fill="none" stroke="url(#ea-gold)" strokeWidth="1.600" />
      <path d="M44 141c0-38 24-62 56-62s56 24 56 62c-14 7-98 7-112 0z" fill="url(#ea-dome)" />
      <path d="M57 132c2-24 14-39 31-45-9 13-14 28-15 47z" fill="#fff" opacity=".6" /><path d="M146 130c-2-16-8-28-18-36 6 12 9 24 9 38z" fill="#fff" opacity=".22" />
      <path d="M42 138c16 8 100 8 116 0v6c-16 8-100 8-116 0z" fill="url(#ea-gold)" />
      <path d="M95 72h10v8H95z" fill="url(#ea-gold)" /><circle cx="100" cy="67" r="8" fill="url(#ea-gold)" /><circle cx="97.500" cy="64" r="2.300" fill="#fff" opacity=".8" />
      {[[22, 1], [178, -1]].map(([x]) => <g key={x}><path d={`M${x - 6} 92h12v44h-12z`} fill="url(#ea-ivory)" /><path d={`M${x - 10} 134h20l-3 8h-14z`} fill="url(#ea-gold)" /><path d={`M${x} 66c8 11 7 21 0 23-7-2-8-12 0-23z`} fill="url(#ea-flame)" /><circle cx={x} cy="80" r="17" fill="url(#ea-glow)" /></g>)}
      <Rose x={52} y={164} s={0.85} /><Rose x={148} y={164} s={0.85} />
    </>
  ),
  farewell: (
    <>
      {[[100, 84, 1], [38, 118, 0.46], [166, 66, 0.4], [150, 138, 0.3], [56, 44, 0.3]].map(([x, y, s]) => (
        <g transform={`translate(${x} ${y}) scale(${s})`} key={x}>
          <circle r="78" fill="url(#ea-glow)" opacity=".8" />
          <path d="M0-62c30 0 50 14 48 34C45 0 34 26 30 46c-14 7-46 7-60 0C-34 26-45 0-48-28c-2-20 18-34 48-34z" fill="url(#ea-paper)" />
          <path d="M0-62c-14 26-16 74-13 112M0-62c14 26 16 74 13 112M0-62c-34 10-38 60-30 108M0-62c34 10 38 60 30 108" fill="none" stroke="#b87528" strokeWidth="1.600" opacity=".65" />
          <path d="M-48-28c-2-20 18-34 48-34-24 6-34 24-32 56 0 18 2 36 4 53C-34 26-45 0-48-28z" fill="#fff" opacity=".2" />
          <ellipse cy="46" rx="30" ry="7" fill="#7a4310" /><ellipse cy="46" rx="30" ry="7" fill="none" stroke="url(#ea-gold)" strokeWidth="3" />
          <path d="M0 22c9 12 8 22 0 25-8-3-9-13 0-25z" fill="url(#ea-flame)" />
        </g>
      ))}
      <g fill="none" stroke="#FFDDA3" strokeLinecap="round"><path d="M46 172h108" strokeWidth="2" opacity=".8" /><path d="M66 180h72M20 176h16M164 178h20" strokeWidth="1.500" opacity=".5" /><path d="M84 187h34" strokeWidth="1.200" opacity=".35" /></g>
    </>
  ),
};

function Rose({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-12 4c-8 2-12 7-12 12 7 0 12-4 14-9zM12 4c8 2 12 7 12 12-7 0-12-4-14-9z" fill="url(#ea-gold)" />
      <circle r="13" fill="url(#ea-rose)" />
      <path d="M-12 2c3 8 14 12 22 5M-9-7c-3 7 1 14 9 14 7 0 11-6 9-12M-4-6c-4 4-2 10 4 9 5 0 6-6 3-9-2-2-5-2-7 0" fill="none" stroke="#b98a4c" strokeWidth="1.300" opacity=".75" strokeLinecap="round" />
    </g>
  );
}

export function EventArtDefs() {
  const g = (id: string, stops: [number, string][], a: object = { x1: 0, y1: 0, x2: 1, y2: 1 }) => (
    <linearGradient id={id} {...a}>{stops.map(([o, c]) => <stop key={o} offset={o} stopColor={c} />)}</linearGradient>
  );
  const r = (id: string, stops: [number, string, number?][], a: object = {}) => (
    <radialGradient id={id} {...a}>{stops.map(([o, c, p = 1]) => <stop key={o} offset={o} stopColor={c} stopOpacity={p} />)}</radialGradient>
  );
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      <defs>
        {g('ea-gold', [[0, '#FFE9BF'], [0.35, '#E9AF55'], [0.65, '#9a6420'], [1, '#FFDDA3']])}
        {g('ea-ring', [[0, '#fff0cc'], [0.25, '#E9AF55'], [0.5, '#8d5818'], [0.7, '#f3c473'], [1, '#a8702a']])}
        {g('ea-ivory', [[0, '#FFFBF2'], [0.55, '#F0E2C8'], [1, '#c3aa84']])}
        {g('ea-pillar', [[0, '#c9b492'], [0.35, '#FFFBF2'], [1, '#a98f68']], { x1: 0, y1: 0, x2: 1, y2: 0 })}
        {g('ea-navy', [[0, '#4a628f'], [0.45, '#202D45'], [1, '#0d1628']])}
        {g('ea-wine', [[0, '#FFE6B0'], [1, '#d9922f']], { x1: 0, y1: 0, x2: 0, y2: 1 })}
        {g('ea-gem', [[0, '#ffffff'], [0.4, '#cfe0ff'], [0.7, '#8fb0ea'], [1, '#ffffff']])}
        {g('ea-paper', [[0, '#d9b98d'], [0.5, '#f8cd84'], [0.85, '#ffc258'], [1, '#fff0c4']], { x1: 0, y1: 0, x2: 0, y2: 1 })}
        {g('ea-flame', [[0, '#ffb340'], [0.6, '#ffe9a8'], [1, '#ffffff']], { x1: 0, y1: 0, x2: 0, y2: 1 })}
        {r('ea-dome', [[0, '#fff7e2'], [0.3, '#f0c983'], [0.7, '#b67a2c'], [1, '#6e4414']], { cx: 0.34, cy: 0.28, r: 0.85 })}
        {r('ea-rose', [[0, '#e9cfa4'], [0.5, '#FBF3E3'], [1, '#e6d3b2']])}
        {r('ea-glow', [[0, '#FFDDA3', 0.6], [0.5, '#E9AF55', 0.2], [1, '#E9AF55', 0]])}
      </defs>
    </svg>
  );
}

export default function EventIllustration({ art: k }: { art: EventArt }) {
  return <svg className="event-art" viewBox="0 0 200 195" aria-hidden="true">{art[k]}</svg>;
}
