import Feather from '@expo/vector-icons/Feather';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import type { StyleProp, TextStyle } from 'react-native';
import { V2Colors } from '@/constants/theme-v2';

// Os ícones V2 do Figma são do Lucide (traço 2). O Lucide nasceu como fork do
// Feather, que já vem no @expo/vector-icons — mesmo desenho e mesmo traço, sem
// adicionar react-native-svg (dependência nativa, exigiria build novo).
//
// O nome é o do ícone no Figma ("v2/Ícone/<nome>"); o mapa resolve o glifo.
// Ícone novo entra aqui, nunca como glifo solto na tela.
const FEATHER = {
  plus: 'plus',
  'arrow-up': 'arrow-up',
  'arrow-down': 'arrow-down',
  'refresh-cw': 'refresh-cw',
  send: 'send',
  copy: 'copy',
  info: 'info',
  // Selo do nome de usuário (Figma 38b e 38i).
  at: 'at-sign',
  'chevron-right': 'chevron-right',
  'chevron-left': 'chevron-left',
  'chevron-down': 'chevron-down',
  download: 'download',
  lock: 'lock',
  x: 'x',
  bell: 'bell',
  gift: 'gift',
  check: 'check',
  // Figma "pencil" (o Editar da revisão, 42b).
  pencil: 'edit-2',
  alert: 'alert-circle',
  trending: 'trending-up',
  // Lucide volume-2 / volume-x (som da Home ligado e desligado).
  volume: 'volume-2',
  'volume-off': 'volume-x',
  home: 'home',
  user: 'user',
  settings: 'settings',
  logout: 'log-out',
  clock: 'clock',
  // Etapas da jornada do Nível de Usuário (Consistente, Dedicado) e "Lição concluída".
  star: 'star',
  zap: 'zap',
  // Figma "v2/Ícone/book" é o livro aberto (Lucide "book-open"): lição 1 e Dicionário.
  book: 'book-open',
  // Erro ao abrir a lição (35l).
  'cloud-off': 'cloud-off',
  // "Falar com o atendimento" do Depositar (Figma 50r2 e 50t3).
  'message-circle': 'message-circle',
  // Visuais das lições (D1): cópias do registro (L1-T02) e guarda-volumes (L1-T04).
  monitor: 'monitor',
  package: 'package',
  // Endereço encontrado pelo CEP (cadastro Pix, 40e).
  'map-pin': 'map-pin',
  // Cadastro Pix, documento e selfie: câmera desativada (41n), dica de luz nas
  // câmeras (41c) e o PDF da versão digital (41k).
  camera: 'camera',
  sun: 'sun',
  'file-text': 'file-text',
  // País e idioma (48a, 49a).
  globe: 'globe',
} as const;

// Sem par no Feather: cai para o contorno do Material Community.
const COMMUNITY = {
  piggy: 'piggy-bank-outline',
  // Lucide "history" (seta anti-horária com ponteiros); o Feather não tem.
  history: 'history',
  graduation: 'school-outline',
  wallet: 'wallet-outline',
  // Figma "shield" é o Lucide shield-check; o Feather só tem o escudo vazio.
  shield: 'shield-check-outline',
  // Lucide "coins": duas moedas sobrepostas.
  coins: 'circle-multiple-outline',
  // Lucide "sparkles" (estrela de quatro pontas): selo "Novo nível" e "Que legal!".
  sparkles: 'star-four-points-outline',
  // Lucide "fingerprint" (bloqueio por biometria).
  fingerprint: 'fingerprint',
  // Lucide "party-popper" (Figma "celebration"): presente resgatado.
  celebration: 'party-popper',
  // Lucide "trophy": etapa Veterano, título e "Módulo concluído". O Feather não tem.
  trophy: 'trophy-outline',
  // Visuais das lições (D1), sem par no Feather: comprovante (L1-T04), máquina
  // de bebidas (L1-T06) e a conta no banco (L5-T01).
  receipt: 'receipt-text-outline',
  'cup-soda': 'cup-outline',
  landmark: 'bank-outline',
  // Lucide "languages" (seletor de idioma, 48a e 49a); o Feather não tem.
  languages: 'translate',
  // Lucide "id-card" e "scan-face" (Sua verificação, 43a a 47g): documento,
  // cadastro por fazer e selfie. O Feather não tem.
  'id-card': 'card-account-details-outline',
  'scan-face': 'face-recognition',
} as const;

const MATERIAL = {
  pix: 'pix',
} as const;

export type V2IconName = keyof typeof FEATHER | keyof typeof COMMUNITY | keyof typeof MATERIAL;

interface V2IconProps {
  name: V2IconName;
  size?: number;
  color?: string;
  style?: StyleProp<TextStyle>;
}

export function V2Icon({ name, size = 24, color = V2Colors.text, style }: V2IconProps) {
  if (name in MATERIAL) {
    return (
      <MaterialIcons
        name={MATERIAL[name as keyof typeof MATERIAL]}
        size={size}
        color={color}
        style={style}
      />
    );
  }
  if (name in COMMUNITY) {
    return (
      <MaterialCommunityIcons
        name={COMMUNITY[name as keyof typeof COMMUNITY]}
        size={size}
        color={color}
        style={style}
      />
    );
  }
  return (
    <Feather name={FEATHER[name as keyof typeof FEATHER]} size={size} color={color} style={style} />
  );
}
