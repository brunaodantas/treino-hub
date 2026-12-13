import { useState } from 'react'

const bancada = 'M105 48H141M111 49V103M137 49V103'
const cadeira = 'M20 31V65H64M24 65V103M60 65V103'
const guias = {
  'Flexão de Braços Inclinada': {
    passos: ['Apoie as mãos numa bancada alta, firme e fixa. Mantenha o corpo alinhado.',
      'Dobre os cotovelos devagar e aproxime o peito só até onde for confortável. Empurre para voltar.'],
    apoio: bancada,
    poses: [
      { cabeca: [101, 15], corpo: 'M93 26L60 60L24 99H34', membros: 'M93 26L111 44H118' },
      { cabeca: [114, 29], corpo: 'M103 37L65 67L24 99H34', membros: 'M103 37L89 48L111 44H118' },
    ],
  },
  'Sentar e Levantar de Cadeira Alta': {
    passos: ['Use uma cadeira alta e firme, encostada na parede. Pés apoiados, quadril acima dos joelhos.',
      'Incline o tronco levemente a partir do quadril e levante com controle. Sente devagar, sem descer fundo.'],
    apoio: cadeira,
    poses: [
      { cabeca: [66, 16], corpo: 'M60 30L48 60L81 70L84 99H97', membros: 'M60 30L80 41H103' },
      { cabeca: [84, 12], corpo: 'M84 26V54L83 77L84 99H97', membros: 'M84 26L92 43L91 59' },
    ],
  },
  'Ponte de Glúteo': {
    passos: ['Deite de costas, com os joelhos dobrados em ângulo confortável e os pés apoiados.',
      'Contraia os glúteos e eleve pouco o quadril, sem arquear a lombar. Desça devagar.'],
    poses: [
      { cabeca: [16, 93], corpo: 'M29 97H74L98 70L120 99H132', membros: 'M30 99H63' },
      { cabeca: [16, 93], corpo: 'M29 97L72 82L103 67L120 99H132', membros: 'M30 99H63' },
    ],
  },
  'Dead Bug': {
    passos: ['Deite de costas com joelhos dobrados, pés no chão e lombar apoiada.',
      'Deslize um calcanhar um pouco à frente, sem tirá-lo do chão. Volte e alterne. Encurte o movimento se perder o apoio lombar.'],
    poses: [
      { cabeca: [15, 93], corpo: 'M28 97H66L87 70L106 99L115 92', membros: 'M29 96V61' },
      { cabeca: [15, 93], corpo: 'M28 97H66L96 82L128 99L137 92', membros: 'M29 96V61', fundo: 'M66 97L87 70L106 99L115 92' },
    ],
  },
  'Prancha': {
    passos: ['Apoie as mãos numa bancada alta, fixa e firme. Afaste os pés só o necessário para inclinar o corpo.',
      'Mantenha cabeça, tronco e quadril alinhados. Respire normalmente. Encerre antes de a lombar ceder.'],
    apoio: bancada,
    poses: [
      { cabeca: [94, 12], corpo: 'M89 25L77 60L64 99H74', membros: 'M89 25L111 44H118' },
      { cabeca: [101, 15], corpo: 'M93 26L60 60L24 99H34', membros: 'M93 26L111 44H118' },
    ],
  },
} satisfies Record<string, Guia>

type Guia = {
  passos: string[]
  apoio?: string
  poses: { cabeca: number[]; corpo: string; membros: string; fundo?: string }[]
}

export default function ComoFazer({ nome }: { nome: string }) {
  const [aberto, setAberto] = useState(false)
  const guia: Guia = guias[nome as keyof typeof guias]
  if (!guia) return null
  return (
    <div className="como-fazer">
      <button type="button" aria-expanded={aberto} aria-label={`Como fazer ${nome}`} onClick={() => setAberto(!aberto)}>
        Como fazer <span aria-hidden="true">{aberto ? '−' : '+'}</span>
      </button>
      {aberto && <div className="guia-ex">
        <svg viewBox="0 0 320 120" role="img" aria-label={`${nome} em duas etapas, da esquerda para a direita`}>
          {guia.poses.map((pose, i) => (
            <g key={i} transform={`translate(${i * 170} 3)`} strokeLinecap="round" strokeLinejoin="round" fill="none">
              <path d="M6 104H144" stroke="#746e62" strokeWidth="2" />
              {guia.apoio && <path d={guia.apoio} stroke="#aaa392" strokeWidth="4" />}
              {pose.fundo && <path d={pose.fundo} stroke="#817b70" strokeWidth="6" />}
              <path d={pose.corpo} stroke="#f2ede4" strokeWidth="8" />
              <circle cx={pose.cabeca[0]} cy={pose.cabeca[1]} r="9" fill="#f2ede4" />
              <path d={pose.membros} stroke="#acd6a1" strokeWidth="6" />
            </g>
          ))}
          <path d="M149 60H171M163 52L171 60L163 68" fill="none" stroke="#acd6a1" strokeWidth="3" strokeLinecap="round" />
        </svg>
        <ol>{guia.passos.map(passo => <li key={passo}>{passo}</li>)}</ol>
      </div>}
    </div>
  )
}
