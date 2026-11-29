// Ilustração usada quando o imóvel ainda não tem foto.
// Desenho simples e claramente ilustrativo, para não parecer foto do imóvel real.

const PALETAS = [
  { ceu: '#dfe7e1', ceu2: '#c9d6cd', parede: '#f4f1ea', detalhe: '#8aa294', chao: '#b8c7bc' },
  { ceu: '#eee4d6', ceu2: '#e2d3bd', parede: '#fbf7f0', detalhe: '#b58b62', chao: '#d4c2a6' },
  { ceu: '#dde4ec', ceu2: '#c7d2de', parede: '#f5f7fa', detalhe: '#6f8399', chao: '#b6c3d1' },
  { ceu: '#efdcd3', ceu2: '#e4c6b8', parede: '#fbf4f0', detalhe: '#b8735a', chao: '#d9b8a8' },
];

export function Ilustracao({ tipo, indice }: { tipo: 'Apartamento' | 'Casa'; indice: number }) {
  // Varia cor e altura para que imóveis vizinhos na lista não fiquem iguais.
  const p = PALETAS[(indice + Math.floor(indice / PALETAS.length)) % PALETAS.length];
  return (
    <svg viewBox="0 0 400 260" preserveAspectRatio="xMidYMax slice" className="h-full w-full" role="img" aria-label={`Ilustração de ${tipo.toLowerCase()}`}>
      <rect width="400" height="260" fill={p.ceu} />
      <rect y="150" width="400" height="110" fill={p.ceu2} />
      {tipo === 'Apartamento' ? <Predio p={p} alto={(indice * 2) % 3} /> : <Casa p={p} />}
      <rect y="232" width="400" height="28" fill={p.chao} />
      <Arvore x={indice % 2 ? 70 : 330} p={p} />
    </svg>
  );
}

type Paleta = (typeof PALETAS)[number];

function Predio({ p, alto }: { p: Paleta; alto: number }) {
  const topo = 40 + alto * 14;
  const andares = Math.floor((232 - topo - 20) / 26);
  return (
    <g>
      <rect x="230" y={topo + 50} width="70" height={232 - topo - 50} fill={p.parede} opacity="0.7" />
      <rect x="130" y={topo} width="130" height={232 - topo} rx="4" fill={p.parede} />
      <rect x="130" y={topo} width="130" height="10" fill={p.detalhe} opacity="0.6" />
      {Array.from({ length: andares }).map((_, a) =>
        [0, 1, 2].map((c) => (
          <rect key={`${a}-${c}`} x={146 + c * 38} y={topo + 22 + a * 26} width="24" height="14" rx="2" fill={p.detalhe} opacity={(a + c) % 4 === 0 ? 0.9 : 0.45} />
        )),
      )}
      <rect x="182" y="208" width="26" height="24" rx="2" fill={p.detalhe} />
    </g>
  );
}

function Casa({ p }: { p: Paleta }) {
  return (
    <g>
      <rect x="130" y="140" width="150" height="92" fill={p.parede} />
      <path d="M118 146 L205 84 L292 146 Z" fill={p.detalhe} />
      <rect x="192" y="182" width="28" height="50" rx="2" fill={p.detalhe} />
      <rect x="146" y="162" width="32" height="26" rx="2" fill={p.detalhe} opacity="0.5" />
      <rect x="234" y="162" width="32" height="26" rx="2" fill={p.detalhe} opacity="0.5" />
      <rect x="250" y="96" width="14" height="30" fill={p.parede} />
    </g>
  );
}

function Arvore({ x, p }: { x: number; p: Paleta }) {
  return (
    <g>
      <rect x={x - 3} y="196" width="6" height="36" fill={p.detalhe} opacity="0.7" />
      <circle cx={x} cy="186" r="22" fill={p.detalhe} opacity="0.55" />
    </g>
  );
}
