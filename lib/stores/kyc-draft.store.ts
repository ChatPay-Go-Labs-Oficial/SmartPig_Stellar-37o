import * as SecureStore from 'expo-secure-store';
import { create } from 'zustand';
import { isKycCountry, KYC_COUNTRIES, type KycCountry } from '@/lib/kyc/country';
import { isKycDocType, type KycDocType } from '@/lib/kyc/documents';
import { isPixKeyType, type PixKeyType } from '@/lib/kyc/pix-key';
import {
  isAddressProofType,
  isFundsSource,
  isPurpose,
  type AddressProofType,
  type FundsSource,
  type Purpose,
} from '@/lib/kyc/proofs';
import { joinLastNames } from '@/lib/kyc/mx-name';
import { cleanName } from '@/lib/kyc/validation';

/**
 * Rascunho do cadastro. O do fluxo antigo (blindpay.store) saiu com a entrada
 * antiga, e o que sobrou dele no aparelho é apagado na abertura do app
 * (dropLegacyStorage).
 *
 * - Só no SecureStore (Keychain/Keystore), nunca em log. No iPhone, com
 *   WHEN_UNLOCKED_THIS_DEVICE_ONLY: não vai para outro aparelho pelo backup.
 * - Tem dono: a conta vai gravada junto, e o rascunho de outra conta é apagado
 *   sem aparecer.
 * - Sai na saída da conta e na exclusão (use-sign-out, wipe-local-state).
 * - Das fotos e do PDF, só os links que o servidor devolve no envio: os
 *   arquivos saem do aparelho logo depois (lib/kyc/files).
 *
 * - Um por país (53c): o do Brasil fica inteiro quando a pessoa começa o do
 *   México. A memória guarda o do país escolhido; os outros ficam no aparelho.
 *   O de antes dos países (uma chave só) passa para a chave do país dele na
 *   primeira leitura.
 *
 * Sem o persist do zustand: a gravação espera a digitação parar
 * (WRITE_DEBOUNCE_MS), em vez de escrever no Keychain a cada tecla, e a leitura
 * só acontece com o dono e o país conhecidos.
 */
const LEGACY_STORAGE_KEY = 'smartpig-kyc-v2-draft';
const STORAGE_VERSION = 1;

function storageKey(country: KycCountry): string {
  return `${LEGACY_STORAGE_KEY}-${country}`;
}
const WRITE_DEBOUNCE_MS = 400;
const SECURE_OPTIONS: SecureStore.SecureStoreOptions = {
  keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
};

/**
 * Etapas do cadastro, na ordem (Figma 40a). Os comprovantes (`proofs`) são só
 * da Colômbia; `pix` é a conta dos saques em todos os países.
 */
export const KYC_STAGES = ['data', 'documents', 'proofs', 'pix'] as const;
export type KycStage = (typeof KYC_STAGES)[number];

/** Etapas do cadastro do país: 4 na Colômbia, 3 nos outros. */
export function kycStagesFor(country: KycCountry, nationality?: string): readonly KycStage[] {
  return country === 'CO' || nationality === 'BR' ? KYC_STAGES : KYC_STAGES.filter((stage) => stage !== 'proofs');
}

/** Telas de "Seus dados", na ordem: são as rotas de app/kyc. */
export const KYC_DATA_SCREENS = ['name', 'identity', 'cep', 'address'] as const;
export type KycDataScreen = (typeof KYC_DATA_SCREENS)[number];

/**
 * Telas de "Seus dados" do país. Fora do Brasil não há busca pelo código
 * postal: da identificação a pessoa segue direto para o endereço (40q, 40t).
 */
export function dataScreensFor(country: KycCountry): readonly KycDataScreen[] {
  return country === 'BR' ? KYC_DATA_SCREENS : KYC_DATA_SCREENS.filter((s) => s !== 'cep');
}

export interface KycDraft {
  /** País do cadastro; vazio no rascunho de antes da escolha do país (o do Brasil). */
  country: KycCountry | '';
  nationality: string;
  nationalTaxId: string;
  idDocNumber: string;
  idDocCountry: string;
  brazilFundsSource: string;
  sourceOfWealth: string;
  occupation: string;
  estimatedAnnualRevenue: string;
  accountPurpose: string;
  accountPurposeOther: string;
  expectedMonthlyVolume: string;
  payinPurpose: string;
  payoutPurpose: string;
  walletOwnerAddress: string;
  firstName: string;
  /** No México, o primeiro sobrenome (40w). */
  lastName: string;
  /** Só no México: o segundo sobrenome, como no CURP (40w). */
  secondLastName: string;
  /** Só no México: a pessoa marcou que não tem segundo sobrenome. */
  noSecondLastName: boolean;
  /** Só quando o login não trouxe e-mail (40g). */
  email: string;
  /** CPF (11 dígitos), CURP (18 letras e dígitos) ou CUIL (11 dígitos), sem máscara. */
  taxId: string;
  /** DDMMAAAA, sem máscara. */
  birthDate: string;
  /**
   * CEP (8 dígitos) ou código postal: 5 dígitos no México; 4 dígitos ou o CPA
   * (C1043AAZ) na Argentina. Sem máscara.
   */
  cep: string;
  street: string;
  number: string;
  complement: string;
  neighborhood: string;
  /** Da consulta do CEP ou da lista de cidades do estado (40n). */
  city: string;
  /** Código do estado (lib/kyc/places): da consulta do CEP ou escolhido na lista (40m). */
  state: string;
  /** CEP a que rua, bairro, cidade e UF se referem. */
  addressCep: string;
  /** Endereço confirmado do CEP (40e) ou preenchido à mão (40j). */
  addressSource: 'cep' | 'manual' | null;
  /** Documento escolhido (41a); vazio até a escolha. */
  docType: KycDocType | '';
  /** Frente e verso pela câmera ou pelo PDF da versão digital (41k). */
  docSource: 'camera' | 'pdf' | '';
  /**
   * Links devolvidos pelo servidor no envio de cada arquivo (POST
   * /ramp/upload). Pelo PDF, frente e verso recebem o mesmo link.
   */
  docFrontUrl: string;
  docBackUrl: string;
  selfieUrl: string;
  /** Tipo da chave Pix dos saques (42a); vazio até a escolha. */
  pixKeyType: PixKeyType | '';
  /**
   * O que a pessoa digitou para a chave (e-mail, dígitos do celular ou chave
   * aleatória). No CPF fica vazio: vale o `taxId` acima.
   */
  pixKey: string;
  /**
   * Conta dos saques no México (CLABE), na Argentina (CBU, CVU ou alias) e na
   * Colômbia (o número da conta), no lugar da chave Pix (42i).
   */
  account: string;
  /** Colômbia: código do banco na lista da BlindPay (42p). */
  bankCode: string;
  /** Colômbia: poupança ou corrente, nos valores da BlindPay. */
  accountKind: 'saving' | 'checking' | '';
  /** Colômbia (42m e 42r): tipo do comprovante de endereço. */
  addressProofType: AddressProofType | '';
  /** Link do comprovante de endereço devolvido pelo servidor no envio. */
  addressProofUrl: string;
  /** Nome do arquivo escolhido, só para mostrar (42r): não sai do aparelho. */
  addressProofName: string;
  /** Colômbia (42n): a principal origem do dinheiro. */
  fundsSource: FundsSource | '';
  /** Link do comprovante da origem (42o). */
  fundsProofUrl: string;
  fundsProofName: string;
  /** Colômbia (42q): a finalidade do uso; "Outro" com a explicação. */
  purpose: Purpose | '';
  purposeNote: string;
  /**
   * Aceite dos termos da BlindPay (42f → 42b): o `tos_id` que a página dos
   * termos devolve. Vale para um envio só.
   */
  tosId: string;
  /** O `tosId` do último cadastro aceito pelo servidor: um recusado precisa de outro aceite. */
  submittedTosId: string;
  /**
   * Os dados do último cadastro aceito pelo servidor (sentKycSnapshot), em
   * JSON: a revisão do reenvio (43n e 43o) marca o que mudou desde então.
   * Vazio em rascunho de antes desta versão.
   */
  sentDraft: string;
  /**
   * Autorização para a carteira receber a moeda da BlindPay, ainda sem a
   * assinatura: guardada para o envio continuar dela se parar na biometria.
   */
  trustlineXdr: string;
}

export const EMPTY_KYC_DRAFT: KycDraft = {
  country: '',
  nationality: '',
  nationalTaxId: '',
  idDocNumber: '',
  idDocCountry: '',
  brazilFundsSource: '',
  sourceOfWealth: '',
  occupation: '',
  estimatedAnnualRevenue: '',
  accountPurpose: '',
  accountPurposeOther: '',
  expectedMonthlyVolume: '',
  payinPurpose: '',
  payoutPurpose: '',
  walletOwnerAddress: '',
  firstName: '',
  lastName: '',
  secondLastName: '',
  noSecondLastName: false,
  email: '',
  taxId: '',
  birthDate: '',
  cep: '',
  street: '',
  number: '',
  complement: '',
  neighborhood: '',
  city: '',
  state: '',
  addressCep: '',
  addressSource: null,
  docType: '',
  docSource: '',
  docFrontUrl: '',
  docBackUrl: '',
  selfieUrl: '',
  pixKeyType: '',
  pixKey: '',
  account: '',
  bankCode: '',
  accountKind: '',
  addressProofType: '',
  addressProofUrl: '',
  addressProofName: '',
  fundsSource: '',
  fundsProofUrl: '',
  fundsProofName: '',
  purpose: '',
  purposeNote: '',
  tosId: '',
  submittedTosId: '',
  sentDraft: '',
  trustlineXdr: '',
};

/** País do rascunho; o sem país é o do Brasil, de antes da escolha. */
export function draftCountry(draft: KycDraft): KycCountry {
  return draft.country || 'BR';
}

/** Algum campo já preenchido? O país não conta: vem da escolha, não da pessoa no cadastro. */
export function hasDraftData(draft: KycDraft): boolean {
  return Object.entries(draft).some(
    ([key, value]) =>
      key !== 'addressSource' && key !== 'country' && value !== '' && value !== false,
  );
}

/** Os sobrenomes do cadastro: no México, os dois juntos (40w). */
export function draftLastName(draft: KycDraft): string {
  return joinLastNames(draft.lastName, draft.noSecondLastName ? '' : draft.secondLastName);
}

/** O nome em partes, para conferir com o CURP (40x). */
export function draftNameParts(draft: KycDraft): {
  firstName: string;
  lastName: string;
  secondLastName: string;
} {
  return {
    firstName: draft.firstName,
    lastName: draft.lastName,
    secondLastName: draft.noSecondLastName ? '' : draft.secondLastName,
  };
}

/** O nome completo do cadastro, como vai para o parceiro. */
export function draftFullName(draft: KycDraft): string {
  return [cleanName(draft.firstName), draftLastName(draft)].filter(Boolean).join(' ');
}

interface StoredDraft {
  version: typeof STORAGE_VERSION;
  owner: string;
  draft: KycDraft;
  completed: KycStage[];
  resumeAt: KycDataScreen | null;
}

interface KycDraftState {
  /** Conta dona do rascunho em memória. */
  owner: string | null;
  /** País do rascunho em memória. */
  country: KycCountry | null;
  draft: KycDraft;
  /** Etapas concluídas. */
  completed: KycStage[];
  /** Tela onde a pessoa parou; null quando não começou ou acabou de concluir uma etapa. */
  resumeAt: KycDataScreen | null;
  /** Rascunho de `owner` em `country` já lido do aparelho. */
  hydrated: boolean;
  /** Lê o rascunho da conta no país; o de outro país que estava na memória fica gravado. */
  hydrate: (owner: string, country: KycCountry) => Promise<void>;
  update: (patch: Partial<KycDraft>) => void;
  setResumeAt: (screen: KycDataScreen | null) => void;
  completeStage: (stage: KycStage) => void;
  /** Grava agora o que está esperando a digitação parar. */
  flush: () => Promise<void>;
  /** Apaga o rascunho de um país, no aparelho e na memória. Nunca lança. */
  clearCountry: (country: KycCountry) => Promise<void>;
  /** Apaga os rascunhos de todos os países, do aparelho e da memória. Nunca lança. */
  clear: () => Promise<void>;
}

function readKey(key: string): Promise<string | null> {
  return SecureStore.getItemAsync(key, SECURE_OPTIONS).catch(() => null);
}

function deleteKey(key: string): Promise<void> {
  return SecureStore.deleteItemAsync(key, SECURE_OPTIONS).catch(() => {});
}

/**
 * O rascunho de antes dos países, numa chave só: vai para a chave do país dele,
 * se ela ainda estiver livre, e a chave antiga sai. O de outra conta sai sem
 * aparecer.
 */
async function migrateLegacy(owner: string): Promise<void> {
  const raw = await readKey(LEGACY_STORAGE_KEY);
  if (raw === null) return;
  const stored = parseStored(raw, owner);
  if (stored) {
    const key = storageKey(draftCountry(stored.draft));
    if ((await readKey(key)) === null) {
      await SecureStore.setItemAsync(key, raw, SECURE_OPTIONS).catch(() => {});
    }
  }
  await deleteKey(LEGACY_STORAGE_KEY);
}

function parseStored(raw: string | null, owner: string): StoredDraft | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw) as Partial<StoredDraft> | null;
    if (
      !value ||
      value.version !== STORAGE_VERSION ||
      value.owner !== owner ||
      typeof value.draft !== 'object' ||
      value.draft === null
    ) {
      return null;
    }
    const completed = Array.isArray(value.completed)
      ? value.completed.filter((stage): stage is KycStage =>
          (KYC_STAGES as readonly unknown[]).includes(stage),
        )
      : [];
    const resumeAt = (KYC_DATA_SCREENS as readonly unknown[]).includes(value.resumeAt)
      ? (value.resumeAt as KycDataScreen)
      : null;
    const stored = value.draft as Partial<KycDraft> & { cpf?: unknown };
    const draft: KycDraft = { ...EMPTY_KYC_DRAFT, ...stored };
    // Rascunho de antes do país: o CPF ficava em `cpf`.
    if (!draft.taxId && typeof stored.cpf === 'string') draft.taxId = stored.cpf;
    delete (draft as { cpf?: unknown }).cpf;
    if (!isKycCountry(draft.country)) draft.country = '';
    if (typeof draft.account !== 'string') draft.account = '';
    if (typeof draft.secondLastName !== 'string') draft.secondLastName = '';
    if (typeof draft.noSecondLastName !== 'boolean') draft.noSecondLastName = false;
    for (const key of [
      'nationality',
      'nationalTaxId',
      'idDocNumber',
      'idDocCountry',
      'brazilFundsSource',
      'sourceOfWealth',
      'occupation',
      'estimatedAnnualRevenue',
      'accountPurpose',
      'accountPurposeOther',
      'expectedMonthlyVolume',
      'payinPurpose',
      'payoutPurpose',
      'walletOwnerAddress',
      'bankCode',
      'addressProofUrl',
      'addressProofName',
      'fundsProofUrl',
      'fundsProofName',
      'purposeNote',
      'sentDraft',
    ] as const) {
      if (typeof draft[key] !== 'string') draft[key] = '';
    }
    if (draft.accountKind !== 'saving' && draft.accountKind !== 'checking') draft.accountKind = '';
    if (!isAddressProofType(draft.addressProofType)) draft.addressProofType = '';
    if (!isFundsSource(draft.fundsSource)) draft.fundsSource = '';
    if (!isPurpose(draft.purpose)) draft.purpose = '';
    if (!isKycDocType(draft.docType)) draft.docType = '';
    if (draft.docSource !== 'camera' && draft.docSource !== 'pdf') draft.docSource = '';
    if (!isPixKeyType(draft.pixKeyType)) draft.pixKeyType = '';
    if (typeof draft.pixKey !== 'string') draft.pixKey = '';
    if (typeof draft.tosId !== 'string') draft.tosId = '';
    if (typeof draft.submittedTosId !== 'string') draft.submittedTosId = '';
    if (typeof draft.trustlineXdr !== 'string') draft.trustlineXdr = '';
    return {
      version: STORAGE_VERSION,
      owner,
      draft,
      completed,
      resumeAt,
    };
  } catch {
    return null;
  }
}

/**
 * Países em que a conta tem um rascunho começado neste aparelho, para a troca
 * de país (53a e 53c). O que espera a digitação parar é gravado antes.
 */
export async function kycDraftCountries(owner: string): Promise<KycCountry[]> {
  const state = useKycDraftStore.getState();
  if (state.owner === owner) await state.flush();
  await migrateLegacy(owner);
  const found = await Promise.all(
    KYC_COUNTRIES.map(async (country) => {
      const stored = parseStored(await readKey(storageKey(country)), owner);
      return stored && hasDraftData(stored.draft) ? country : null;
    }),
  );
  return found.filter((country): country is KycCountry => country !== null);
}

let writeTimer: ReturnType<typeof setTimeout> | null = null;
let hydrating: { owner: string; country: KycCountry; promise: Promise<void> } | null = null;
// A remoção do rascunho no aparelho em andamento (clear): uma leitura pedida
// logo depois espera por ela, para não trazer de volta o que está saindo.
let clearing: Promise<void> | null = null;
// Sobe a cada clear(): uma leitura que termina depois da saída da conta não
// devolve o rascunho para a memória.
let generation = 0;

function cancelPendingWrite(): boolean {
  if (!writeTimer) return false;
  clearTimeout(writeTimer);
  writeTimer = null;
  return true;
}

export const useKycDraftStore = create<KycDraftState>()((set, get) => {
  async function write() {
    const { owner, country, draft, completed, resumeAt } = get();
    if (!owner || !country) return;
    const stored: StoredDraft = { version: STORAGE_VERSION, owner, draft, completed, resumeAt };
    await SecureStore.setItemAsync(
      storageKey(country),
      JSON.stringify(stored),
      SECURE_OPTIONS,
    ).catch(() => {});
  }

  function scheduleWrite() {
    cancelPendingWrite();
    writeTimer = setTimeout(() => {
      writeTimer = null;
      void write();
    }, WRITE_DEBOUNCE_MS);
  }

  async function load(owner: string, country: KycCountry) {
    const startedAt = generation;
    clearedFor.delete(clearedKey(owner, country));
    // O rascunho de outro país da mesma conta é gravado antes de sair da
    // memória; o de outra conta, não.
    if (get().owner === owner) {
      if (cancelPendingWrite()) await write();
    } else {
      cancelPendingWrite();
    }
    await migrateLegacy(owner);
    const key = storageKey(country);
    const raw = await readKey(key);
    const stored = parseStored(raw, owner);
    if (!stored && raw !== null) {
      // De outra conta, de outra versão ou ilegível: sai sem aparecer.
      await deleteKey(key);
    }
    if (startedAt !== generation) return;
    set({
      owner,
      country,
      // O rascunho sem país (de antes da escolha) é o do Brasil.
      draft: { ...(stored?.draft ?? EMPTY_KYC_DRAFT), country },
      completed: stored?.completed ?? [],
      resumeAt: stored?.resumeAt ?? null,
      hydrated: true,
    });
  }

  return {
    owner: null,
    country: null,
    draft: EMPTY_KYC_DRAFT,
    completed: [],
    resumeAt: null,
    hydrated: false,

    hydrate: (owner, country) => {
      const state = get();
      if (state.hydrated && state.owner === owner && state.country === country) {
        return Promise.resolve();
      }
      if (hydrating?.owner === owner && hydrating.country === country) return hydrating.promise;
      const previous = Promise.all([hydrating?.promise, clearing]).then(() => {});
      const promise = previous
        .then(() => load(owner, country))
        .finally(() => {
          if (hydrating?.promise === promise) hydrating = null;
        });
      hydrating = { owner, country, promise };
      return promise;
    },

    update: (patch) => {
      set((state) => {
        const addressChanged=(['cep','street','number','complement','neighborhood','city','state'] as const)
          .some(key=>key in patch && String(patch[key]??'').trim()!==String(state.draft[key]??'').trim());
        return {draft:{...state.draft,...(addressChanged?{addressProofType:'',addressProofUrl:'',addressProofName:''}:{}),...patch},
          completed:addressChanged?state.completed.filter(stage=>stage!=='proofs'):state.completed};
      });
      scheduleWrite();
    },

    setResumeAt: (screen) => {
      if (get().resumeAt === screen) return;
      set({ resumeAt: screen });
      scheduleWrite();
    },

    completeStage: (stage) => {
      set((state) => ({
        completed: state.completed.includes(stage) ? state.completed : [...state.completed, stage],
        resumeAt: null,
      }));
      cancelPendingWrite();
      void write();
    },

    flush: async () => {
      if (cancelPendingWrite()) await write();
    },

    clearCountry: async (country) => {
      const state = get();
      if (state.country === country) {
        generation += 1;
        cancelPendingWrite();
        set({
          owner: null,
          country: null,
          draft: EMPTY_KYC_DRAFT,
          completed: [],
          resumeAt: null,
          hydrated: false,
        });
      }
      const removal = deleteKey(storageKey(country));
      clearing = removal;
      await removal;
      if (clearing === removal) clearing = null;
    },

    clear: async () => {
      generation += 1;
      cancelPendingWrite();
      set({
        owner: null,
        country: null,
        draft: EMPTY_KYC_DRAFT,
        completed: [],
        resumeAt: null,
        hydrated: false,
      });
      const removal = Promise.all(
        [LEGACY_STORAGE_KEY, ...KYC_COUNTRIES.map(storageKey)].map(deleteKey),
      ).then(() => {});
      clearing = removal;
      await removal;
      if (clearing === removal) clearing = null;
    },
  };
});

/** Cadastros (app/kyc) abertos agora. */
let openFlows = 0;
/** Aprovação vista com o cadastro aberto: o rascunho sai quando ele fechar. */
let clearOnClose: { owner: string; country: KycCountry } | null = null;
/** Conta e país cujo rascunho já saiu pela aprovação: não apaga de novo a cada consulta. */
const clearedFor = new Set<string>();

function clearedKey(owner: string, country: KycCountry): string {
  return `${owner}:${country}`;
}

/**
 * Marca o cadastro aberto (app/kyc/_layout). Devolve a função do fechamento:
 * a limpeza da aprovação espera por ela, para o rascunho não sumir de baixo
 * das telas.
 */
export function holdKycDraft(): () => void {
  openFlows += 1;
  return () => {
    openFlows -= 1;
    if (openFlows > 0 || !clearOnClose) return;
    const { owner, country } = clearOnClose;
    clearOnClose = null;
    clearApprovedKycDraft(owner, country);
  };
}

/**
 * Cadastro aprovado no país: o rascunho de `owner` lá não serve mais e sai do
 * aparelho. Até a aprovação ele fica, para o "Refazer" depois de uma recusa.
 * Os rascunhos dos outros países ficam.
 */
export function clearApprovedKycDraft(owner: string, country: KycCountry): void {
  const key = clearedKey(owner, country);
  if (clearedFor.has(key)) return;
  if (openFlows > 0) {
    clearOnClose = { owner, country };
    return;
  }
  const state = useKycDraftStore.getState();
  // O rascunho em memória é de outra conta: não é o desta aprovação, e a
  // chave do aparelho é da conta da memória.
  if (state.owner !== null && state.owner !== owner) return;
  clearedFor.add(key);
  void state.clearCountry(country);
}
