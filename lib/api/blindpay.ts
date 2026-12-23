import { apiClient } from './client';

// ─── Types ──────────────────────────────────────────────────────────────────

export interface BlindPayBankAccountRecord {
  id: string;
  receiverId: string;
  blindpayBankAccountId: string;
  type: string;
  pixKey: string | null;
  /**
   * Dados da conta fora do Pix, como a BlindPay os guarda: `spei_clabe` no
   * México, `transfers_type` e `transfers_account` na Argentina,
   * `ach_cop_bank_code` e `ach_cop_bank_account` na Colômbia. Null no Pix.
   */
  details?: Record<string, unknown> | null;
  isDefault: boolean;
  createdAt: string;
}

export interface BlindPayBlockchainWalletRecord {
  id: string;
  receiverId: string;
  blindpayWalletId: string;
  network: string;
  address: string;
  createdAt: string;
}

export interface BlindPayReceiverRecord {
  id: string;
  userId: string;
  blindpayReceiverId: string;
  name: string;
  taxId: string | null;
  /** País do cadastro (BR, MX, AR, CO); o backend de antes do país não manda. */
  country?: string;
  /** Situação guardada no backend (webhook ou a última consulta do status). */
  kycStatus?: KycStatus;
  createdAt: string;
  updatedAt: string;
  bankAccounts?: BlindPayBankAccountRecord[];
  blockchainWallets?: BlindPayBlockchainWalletRecord[];
}

export interface CreateReceiverRequest {
  userId: string;
  email: string;
  firstName?: string;
  lastName?: string;
  taxId?: string;
  /** País do cadastro: o app manda sempre (a conta pode ter um por país). */
  country: string;
  type?: 'individual' | 'business';
  kycType?: 'light' | 'standard' | 'enhanced';
  addressLine1?: string;
  addressLine2?: string;
  city?: string;
  stateProvinceRegion?: string;
  postalCode?: string;
  dateOfBirth?: string;
  nationality?: string;
  idDocNumber?: string;
  sourceOfWealth?: string;
  occupation?: string;
  estimatedAnnualRevenue?: string;
  accountPurpose?: string;
  accountPurposeOther?: string;
  expectedMonthlyVolume?: string;
  idDocCountry?: string;
  idDocType?: 'PASSPORT' | 'ID_CARD' | 'DRIVERS';
  selfieFileUrl?: string;
  idDocFrontUrl?: string;
  idDocBackUrl?: string;
  tosId?: string;
  /** Cadastro reforçado (Colômbia): origem do dinheiro, finalidade e comprovante de endereço. */
  sourceOfFundsDocType?: string;
  sourceOfFundsDocFile?: string;
  purposeOfTransactions?: string;
  purposeOfTransactionsExplanation?: string;
  proofOfAddressDocType?: string;
  proofOfAddressDocFile?: string;
}

/**
 * Espelha o enum do backend. `COMPLIANCE_REQUEST` pausa o cliente enquanto o
 * compliance espera documentos; `APPROVED_RFI` mantém ele operacional.
 */
export type KycStatus =
  | 'VERIFYING'
  | 'APPROVED'
  | 'REJECTED'
  | 'COMPLIANCE_REQUEST'
  | 'APPROVED_RFI';

export interface KycStatusResponse {
  kycStatus: KycStatus;
  /** Motivo da rejeição já achatado pelo backend, quando existe. */
  rejectionReason: string | null;
  warnings: unknown;
  /** O pedido de informação aberto (KycRfi), em COMPLIANCE_REQUEST e APPROVED_RFI. */
  rfi: unknown | null;
  /** `true` só quando a BlindPay aceita uma nova tentativa. */
  canResubmit: boolean;
  updatedAt: string;
}

/**
 * Pedido de informação da BlindPay, como o backend repassa: seções com título
 * e descrição escritos pelo compliance, em inglês, e os campos a responder.
 * Um campo com `items` é uma lista; com `multiple`, vários arquivos; o de
 * arquivo leva o link do envio (regex `^https://...`).
 */
export interface KycRfiField {
  key: string;
  label: string;
  required: boolean;
  regex?: string;
  items?: { label: string; value: string }[];
  multiple?: boolean;
}

export interface KycRfiSection {
  title: string;
  description: string;
  supporting_document?: string;
  fields: KycRfiField[];
}

export interface KycRfi {
  id: string;
  status: 'pending' | 'submitted' | 'expired' | 'cancelled';
  request: KycRfiSection[];
  /** Prazo de 27 dias. */
  expires_at: string;
  submitted_at: string | null;
  created_at: string;
}

export interface SubmitRfiRequest {
  userId: string;
  /** País do cadastro, sempre: sem ele, o backend escolheria o do Brasil. */
  country: string;
  /** As respostas pela `key` de cada campo; os de vários arquivos, em lista. */
  responses: Record<string, string | string[]>;
}

export interface CreateBankAccountRequest {
  userId: string;
  /** País do cadastro, sempre: sem ele, o backend escolheria o do Brasil. */
  country: string;
  name: string;
  /** Brasil. */
  pixKey?: string;
  /** México: a CLABE. */
  spei?: {
    beneficiaryName: string;
    speiProtocol?: 'clabe';
    speiClabe: string;
  };
  /** Argentina: CBU, CVU ou alias. */
  transfers?: {
    transfersType: 'CBU' | 'CVU' | 'ALIAS';
    transfersAccount: string;
    beneficiaryName: string;
  };
  /** Colômbia: a conta da ACH COP, com o banco e o documento do titular. */
  achCop?: {
    beneficiaryFirstName: string;
    beneficiaryLastName: string;
    documentType: 'CC' | 'CE';
    documentId: string;
    email: string;
    bankCode: string;
    bankAccount: string;
    accountType: 'checking' | 'saving';
  };
}

export interface CreateBlockchainWalletRequest {
  userId: string;
  /** País do cadastro, sempre: sem ele, o backend escolheria o do Brasil. */
  country: string;
  stellarAddress: string;
  name?: string;
  ownerType?: 'self_custody';
  payinPurpose?: string;
  payoutPurpose?: string;
}

export interface CreateBlockchainWalletResponse extends BlindPayBlockchainWalletRecord {
  /** Presente quando a conta ainda precisa de uma etapa de preparo antes de receber via PIX. */
  trustlineXdr?: string | null;
}

// ─── API functions ────────────────────────────────────────────────────────

export async function initiateTos(
  userId: string,
  redirectUrl?: string,
): Promise<{ tosUrl: string }> {
  const { data } = await apiClient.post('/ramp/tos', { userId, redirectUrl });
  return data;
}

/**
 * Recebe a URI local do arquivo (não um Blob) e deixa o próprio FormData do
 * React Native montar o multipart nativamente — `fetch(uri).blob()` é um
 * padrão conhecido por falhar silenciosamente com "Network Error" em fotos
 * maiores (ex.: fotos tiradas na câmera, ao contrário de imagens da galeria
 * já compactadas). Também não fixamos o header Content-Type: sem o boundary
 * correto, gerado automaticamente pelo FormData, o backend não consegue
 * interpretar o corpo da requisição.
 */
export async function uploadKycFile(
  fileUri: string,
  fileName: string,
  mimeType: string,
): Promise<{ url: string }> {
  const formData = new FormData();
  formData.append('file', { uri: fileUri, name: fileName, type: mimeType } as any);
  // O apiClient usa `application/json` como Content-Type padrão da instância;
  // sem sobrescrever aqui, a requisição sairia com esse header errado em vez
  // de multipart. O React Native recalcula o boundary de verdade em nível
  // nativo a partir do FormData, então não precisamos (nem devemos) informá-lo
  // manualmente — só forçar o tipo multipart/form-data.
  const { data } = await apiClient.post('/ramp/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}

/** Tipo da foto na pré-análise. */
export type KycAnalyzeKind = 'document' | 'passport' | 'selfie' | 'address_proof';

/** Nível da pré-análise. `unknown`: a análise falhou, e o app segue sem bloquear. */
export type KycPhotoQuality = 'good' | 'attention' | 'risk' | 'unknown';

/**
 * Pré-análise da foto antes do envio (Figma 41g a 41i e 43v). O servidor
 * repassa ao parceiro e devolve só o nível; a foto não fica guardada.
 */
export async function analyzeKycFile(
  fileUri: string,
  fileName: string,
  mimeType: string,
  kind: KycAnalyzeKind,
  timeoutMs: number,
): Promise<KycPhotoQuality> {
  const formData = new FormData();
  formData.append('file', { uri: fileUri, name: fileName, type: mimeType } as any);
  formData.append('kind', kind);
  const { data } = await apiClient.post('/ramp/upload/analyze', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    timeout: timeoutMs,
  });
  const quality = (data as { quality?: unknown } | null)?.quality;
  return quality === 'good' || quality === 'attention' || quality === 'risk' ? quality : 'unknown';
}

/** Arquivos do próprio cadastro que o servidor sabe mostrar. */
export type KycFileItem =
  | 'document_front'
  | 'document_back'
  | 'selfie'
  | 'address_proof'
  | 'source_of_funds';

/**
 * Link temporário (1 hora) de um arquivo do próprio cadastro naquele país: a
 * foto recusada na Sua verificação (43c). O servidor lê o endereço no cadastro
 * da pessoa; o app nunca manda endereço de arquivo.
 */
export async function getKycFileLink(
  item: KycFileItem,
  country: string,
): Promise<{ url: string; expiresAt: string }> {
  const { data } = await apiClient.get(`/ramp/receiver/files/${item}`, { params: { country } });
  return data;
}

export async function createReceiver(
  dto: CreateReceiverRequest,
): Promise<BlindPayReceiverRecord> {
  const { data } = await apiClient.post('/ramp/receiver', dto);
  return data;
}

/**
 * O cadastro da conta no país. O país vai sempre: sem ele, o backend
 * escolheria por conta própria (o do Brasil, quando há mais de um).
 */
export async function getReceiver(
  userId: string,
  country: string,
): Promise<BlindPayReceiverRecord> {
  const { data } = await apiClient.get('/ramp/receiver', { params: { country } });
  return data;
}

/**
 * Consulta o status real na BlindPay (o backend persiste de passagem), do
 * cadastro do país.
 */
export async function getKycStatus(country: string): Promise<KycStatusResponse> {
  const { data } = await apiClient.get('/ramp/receiver/kyc-status', { params: { country } });
  return data;
}

/**
 * Refaz o KYC depois de uma rejeição. Cria um customer novo na BlindPay — a
 * API não permite corrigir um existente — e o backend recria a conta Pix e a
 * wallet contra ele, então o usuário não redigita esses dados.
 */
export async function resubmitReceiver(
  dto: CreateReceiverRequest,
): Promise<BlindPayReceiverRecord> {
  const { data } = await apiClient.post('/ramp/receiver/resubmit', dto);
  return data;
}

/** O pedido de informação aberto no cadastro do país, ou null quando não há nenhum. */
export async function getRfi(country: string): Promise<KycRfi | null> {
  const { data } = await apiClient.get('/ramp/receiver/rfi', { params: { country } });
  // Sem pedido, o servidor responde null, que chega como corpo vazio.
  return data && typeof data === 'object' ? (data as KycRfi) : null;
}

/**
 * Responde o pedido de informação, tudo de uma vez: a BlindPay não aceita
 * resposta parcial. Erros do backend: 404 `RFI_NOT_FOUND`, 400
 * `RFI_NOT_PENDING` e 400 `RFI_INVALID`, com os campos recusados.
 */
export async function submitRfi(dto: SubmitRfiRequest): Promise<{ success: boolean }> {
  const { data } = await apiClient.post('/ramp/receiver/rfi', dto);
  return data;
}

export async function createBankAccount(
  dto: CreateBankAccountRequest,
): Promise<BlindPayBankAccountRecord> {
  const { data } = await apiClient.post('/ramp/receiver/bank-accounts', dto);
  return data;
}

export async function listBankAccounts(
  userId: string,
  country: string,
): Promise<BlindPayBankAccountRecord[]> {
  const { data } = await apiClient.get('/ramp/receiver/bank-accounts', { params: { country } });
  return data;
}

/**
 * Registra a carteira no cadastro do país. Repetir com a mesma carteira
 * devolve a já registrada, sem outra na BlindPay, com a autorização do dólar
 * só quando ela falta na rede.
 */
export async function createBlockchainWallet(
  dto: CreateBlockchainWalletRequest,
): Promise<CreateBlockchainWalletResponse> {
  const { data } = await apiClient.post('/ramp/receiver/wallets', dto);
  return data;
}

export interface WalletCompliance {
  complete: boolean;
  registered: boolean;
  ownerType?: string | null;
  payinPurpose?: string | null;
  payoutPurpose?: string | null;
}
export async function getWalletCompliance(stellarAddress: string): Promise<WalletCompliance> {
  const { data } = await apiClient.get('/ramp/receiver/wallet-compliance', {
    params: {country:'BR',stellarAddress},
  });
  return data;
}
