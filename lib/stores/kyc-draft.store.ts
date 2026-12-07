import * as SecureStore from 'expo-secure-store';
import { create } from 'zustand';
import { isKycDocType, type KycDocType } from '@/lib/kyc/documents';
import { isPixKeyType, type PixKeyType } from '@/lib/kyc/pix-key';

/**
 * Rascunho do cadastro Pix novo. Separado do rascunho do fluxo antigo
 * (blindpay.store), que só é apagado (na aprovação e na saída da conta) até
 * sair com a entrada antiga, na 2ª PR.
 *
 * - Só no SecureStore (Keychain/Keystore), nunca em log. No iPhone, com
 *   WHEN_UNLOCKED_THIS_DEVICE_ONLY: não vai para outro aparelho pelo backup.
 * - Tem dono: a conta vai gravada junto, e o rascunho de outra conta é apagado
 *   sem aparecer.
 * - Sai na saída da conta e na exclusão (use-sign-out, wipe-local-state).
 * - Das fotos e do PDF, só os links que o servidor devolve no envio: os
 *   arquivos saem do aparelho logo depois (lib/kyc/files).
 *
 * Sem o persist do zustand: a gravação espera a digitação parar
 * (WRITE_DEBOUNCE_MS), em vez de escrever no Keychain a cada tecla, e a leitura
 * só acontece com o dono conhecido.
 */
const STORAGE_KEY = 'smartpig-kyc-v2-draft';
const STORAGE_VERSION = 1;
const WRITE_DEBOUNCE_MS = 400;
const SECURE_OPTIONS: SecureStore.SecureStoreOptions = {
  keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
};

/** Etapas do cadastro, na ordem (Figma 40a). */
export const KYC_STAGES = ['data', 'documents', 'pix'] as const;
export type KycStage = (typeof KYC_STAGES)[number];

/** Telas de "Seus dados", na ordem: são as rotas de app/kyc. */
export const KYC_DATA_SCREENS = ['name', 'identity', 'cep', 'address'] as const;
export type KycDataScreen = (typeof KYC_DATA_SCREENS)[number];

export interface KycDraft {
  firstName: string;
  lastName: string;
  /** Só quando o login não trouxe e-mail (40g). */
  email: string;
  /** 11 dígitos, sem máscara. */
  cpf: string;
  /** DDMMAAAA, sem máscara. */
  birthDate: string;
  /** 8 dígitos, sem máscara. */
  cep: string;
  street: string;
  number: string;
  complement: string;
  neighborhood: string;
  /** Da consulta do CEP ou da lista do IBGE (40n). */
  city: string;
  /** UF: da consulta do CEP ou escolhida na lista (40m). */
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
   * aleatória). No CPF fica vazio: vale o `cpf` acima.
   */
  pixKey: string;
  /**
   * Aceite dos termos da BlindPay (42f → 42b): o `tos_id` que a página dos
   * termos devolve. Vale para um envio só.
   */
  tosId: string;
  /** O `tosId` do último cadastro aceito pelo servidor: um recusado precisa de outro aceite. */
  submittedTosId: string;
  /**
   * Autorização para a carteira receber a moeda da BlindPay, ainda sem a
   * assinatura: guardada para o envio continuar dela se parar na biometria.
   */
  trustlineXdr: string;
}

export const EMPTY_KYC_DRAFT: KycDraft = {
  firstName: '',
  lastName: '',
  email: '',
  cpf: '',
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
  tosId: '',
  submittedTosId: '',
  trustlineXdr: '',
};

/** Algum campo já preenchido? */
export function hasDraftData(draft: KycDraft): boolean {
  return Object.entries(draft).some(([key, value]) => key !== 'addressSource' && value !== '');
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
  draft: KycDraft;
  /** Etapas concluídas. */
  completed: KycStage[];
  /** Tela onde a pessoa parou; null quando não começou ou acabou de concluir uma etapa. */
  resumeAt: KycDataScreen | null;
  /** Rascunho de `owner` já lido do aparelho. */
  hydrated: boolean;
  hydrate: (owner: string) => Promise<void>;
  update: (patch: Partial<KycDraft>) => void;
  setResumeAt: (screen: KycDataScreen | null) => void;
  completeStage: (stage: KycStage) => void;
  /** Grava agora o que está esperando a digitação parar. */
  flush: () => Promise<void>;
  /** Apaga o rascunho do aparelho e da memória. Nunca lança. */
  clear: () => Promise<void>;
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
    const draft: KycDraft = { ...EMPTY_KYC_DRAFT, ...value.draft };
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

let writeTimer: ReturnType<typeof setTimeout> | null = null;
let hydrating: { owner: string; promise: Promise<void> } | null = null;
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
    const { owner, draft, completed, resumeAt } = get();
    if (!owner) return;
    const stored: StoredDraft = { version: STORAGE_VERSION, owner, draft, completed, resumeAt };
    await SecureStore.setItemAsync(STORAGE_KEY, JSON.stringify(stored), SECURE_OPTIONS).catch(
      () => {},
    );
  }

  function scheduleWrite() {
    cancelPendingWrite();
    writeTimer = setTimeout(() => {
      writeTimer = null;
      void write();
    }, WRITE_DEBOUNCE_MS);
  }

  async function load(owner: string) {
    const startedAt = generation;
    if (clearedFor === owner) clearedFor = null;
    cancelPendingWrite();
    const raw = await SecureStore.getItemAsync(STORAGE_KEY, SECURE_OPTIONS).catch(() => null);
    const stored = parseStored(raw, owner);
    if (!stored && raw !== null) {
      // De outra conta, de outra versão ou ilegível: sai sem aparecer.
      await SecureStore.deleteItemAsync(STORAGE_KEY, SECURE_OPTIONS).catch(() => {});
    }
    if (startedAt !== generation) return;
    set({
      owner,
      draft: stored?.draft ?? EMPTY_KYC_DRAFT,
      completed: stored?.completed ?? [],
      resumeAt: stored?.resumeAt ?? null,
      hydrated: true,
    });
  }

  return {
    owner: null,
    draft: EMPTY_KYC_DRAFT,
    completed: [],
    resumeAt: null,
    hydrated: false,

    hydrate: (owner) => {
      const state = get();
      if (state.hydrated && state.owner === owner) return Promise.resolve();
      if (hydrating?.owner === owner) return hydrating.promise;
      const previous = hydrating?.promise ?? Promise.resolve();
      const promise = previous
        .then(() => load(owner))
        .finally(() => {
          if (hydrating?.promise === promise) hydrating = null;
        });
      hydrating = { owner, promise };
      return promise;
    },

    update: (patch) => {
      set((state) => ({ draft: { ...state.draft, ...patch } }));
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

    clear: async () => {
      generation += 1;
      cancelPendingWrite();
      set({
        owner: null,
        draft: EMPTY_KYC_DRAFT,
        completed: [],
        resumeAt: null,
        hydrated: false,
      });
      await SecureStore.deleteItemAsync(STORAGE_KEY, SECURE_OPTIONS).catch(() => {});
    },
  };
});

/** Cadastros (app/kyc) abertos agora. */
let openFlows = 0;
/** Conta aprovada com o cadastro aberto: o rascunho sai quando ele fechar. */
let clearOnClose: string | null = null;
/** Conta cujo rascunho já saiu pela aprovação: não apaga de novo a cada consulta. */
let clearedFor: string | null = null;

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
    const owner = clearOnClose;
    clearOnClose = null;
    clearApprovedKycDraft(owner);
  };
}

/**
 * Cadastro aprovado: o rascunho de `owner` não serve mais e sai do aparelho.
 * Até a aprovação ele fica, para o "Refazer" depois de uma recusa.
 */
export function clearApprovedKycDraft(owner: string): void {
  if (clearedFor === owner) return;
  if (openFlows > 0) {
    clearOnClose = owner;
    return;
  }
  const state = useKycDraftStore.getState();
  // O rascunho em memória é de outra conta: não é o desta aprovação.
  if (state.owner !== null && state.owner !== owner) return;
  clearedFor = owner;
  void state.clear();
}
