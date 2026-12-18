import type { Illustration as Kind } from '../lib/types';

/**
 * Eigene, schlichte Linien-Illustrationen im Stil des Logos (Platzhalter,
 * bis echte Produktfotos vorliegen). Strichfarbe = currentColor.
 */
const DOUGH: Record<string, string> = {
  cookie: '#d9a066',
  'cookie-green': '#cfd59a',
  'cookie-red': '#b23a48',
  'cookie-box': '#d9a066',
};
const BROWNIE: Record<string, string> = {
  brownie: '#5a2f1d',
  'brownie-caramel': '#5a2f1d',
  'brownie-dough': '#5a2f1d',
  'brownie-box': '#5a2f1d',
};

function Cookie({ fill, x = 100, y = 100, r = 62 }: { fill: string; x?: number; y?: number; r?: number }) {
  // Biss oben rechts über eine Maske
  const id = `bite-${x}-${y}-${fill.slice(1)}`;
  return (
    <g>
      <mask id={id}>
        <rect x="0" y="0" width="200" height="200" fill="#fff" />
        <circle cx={x + r * 0.82} cy={y - r * 0.62} r={r * 0.22} fill="#000" />
        <circle cx={x + r * 0.98} cy={y - r * 0.3} r={r * 0.18} fill="#000" />
      </mask>
      <g mask={`url(#${id})`}>
        <circle cx={x} cy={y} r={r} fill={fill} stroke="currentColor" strokeWidth="4" />
        {[
          [-0.4, -0.35], [0.1, -0.5], [-0.55, 0.15], [0.05, 0.05], [0.45, 0.25], [-0.15, 0.5], [0.35, -0.1],
        ].map(([dx, dy], i) => (
          <ellipse
            key={i}
            cx={x + dx * r}
            cy={y + dy * r}
            rx={r * 0.09}
            ry={r * 0.06}
            transform={`rotate(${i * 37} ${x + dx * r} ${y + dy * r})`}
            fill="currentColor"
          />
        ))}
      </g>
    </g>
  );
}

function Brownie({ kind }: { kind: string }) {
  const top = kind === 'brownie-caramel' ? '#e2a24c' : kind === 'brownie-dough' ? '#d9a066' : '#3e1d12';
  return (
    <g stroke="currentColor" strokeWidth="4" strokeLinejoin="round">
      <path d="M45 95 L150 80 L170 105 L65 122 Z" fill={top} />
      <path d="M45 95 L65 122 L65 165 L45 138 Z" fill="#4a2416" />
      <path d="M65 122 L170 105 L170 148 L65 165 Z" fill={BROWNIE[kind] ?? '#5a2f1d'} />
      {kind === 'brownie-caramel' && (
        <path d="M80 118 q6 14 12 0 q6 14 12 -2 q6 14 12 -2" fill="none" stroke="#e2a24c" strokeWidth="5" />
      )}
      {kind === 'brownie-dough' &&
        [[85, 98], [115, 93], [140, 92], [100, 106]].map(([cx, cy], i) => (
          <circle key={i} cx={cx} cy={cy} r="4" fill="currentColor" stroke="none" />
        ))}
      <path d="M80 140 l8 4 M110 136 l10 3 M140 130 l8 5" fill="none" strokeWidth="3" opacity=".5" />
    </g>
  );
}

function Cupcake() {
  return (
    <g stroke="currentColor" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
      <path d="M60 110 L72 170 L128 170 L140 110 Z" fill="#f5c6d3" />
      <path d="M75 112 L82 168 M100 112 L100 168 M125 112 L118 168" fill="none" />
      <path
        d="M52 112 C40 95 60 80 72 84 C70 62 95 55 104 66 C112 50 140 58 134 80 C150 82 158 102 146 112 Z"
        fill="#f7f3e6"
      />
      <path d="M70 98 C88 92 110 100 132 94" fill="none" />
      <circle cx="104" cy="52" r="9" fill="#b23a48" />
    </g>
  );
}

function Cake({ tall }: { tall: boolean }) {
  const h = tall ? 70 : 50;
  return (
    <g stroke="currentColor" strokeWidth="4" strokeLinejoin="round">
      <ellipse cx="100" cy={150} rx="72" ry="16" fill="#f7f3e6" />
      <path d={`M35 ${150 - h} L35 145 C35 165 165 165 165 145 L165 ${150 - h}`} fill={tall ? '#3e1d12' : '#e9c99a'} />
      <ellipse cx="100" cy={150 - h} rx="65" ry="16" fill="#f7f3e6" />
      {tall ? (
        <path d="M45 85 q10 12 20 0 q10 12 20 0 q10 12 20 0 q10 12 20 0 q10 12 20 0 q10 12 10 4" fill="none" stroke="#f5c6d3" strokeWidth="6" />
      ) : (
        [[70, 98], [100, 94], [130, 98], [85, 108], [117, 108]].map(([cx, cy], i) => (
          <path key={i} d={`M${cx} ${cy} l12 -4 l-4 10 z`} fill="#e07b39" strokeWidth="2" />
        ))
      )}
    </g>
  );
}

export function Illustration({ kind, title }: { kind: Kind; title: string }) {
  let body;
  if (kind === 'cookie-box') {
    body = (
      <g>
        <rect x="30" y="80" width="140" height="80" rx="6" fill="#f7f3e6" stroke="currentColor" strokeWidth="4" />
        <Cookie fill={DOUGH.cookie} x={70} y={95} r={30} />
        <Cookie fill={DOUGH['cookie-red']} x={130} y={95} r={30} />
        <Cookie fill={DOUGH['cookie-green']} x={100} y={70} r={30} />
      </g>
    );
  } else if (kind.startsWith('cookie')) {
    body = <Cookie fill={DOUGH[kind]} />;
  } else if (kind === 'brownie-box') {
    body = (
      <g transform="translate(0 10)">
        <g transform="translate(-20 -30) scale(.8)"><Brownie kind="brownie" /></g>
        <g transform="translate(40 10) scale(.8)"><Brownie kind="brownie-caramel" /></g>
      </g>
    );
  } else if (kind.startsWith('brownie')) {
    body = <Brownie kind={kind} />;
  } else if (kind === 'cupcake') {
    body = <Cupcake />;
  } else {
    body = <Cake tall={kind === 'torte'} />;
  }
  return (
    <svg viewBox="0 0 200 200" role="img" aria-label={`Illustration: ${title}`} className="illu">
      {body}
    </svg>
  );
}
