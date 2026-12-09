import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getKycFileLink, getKycStatus, getReceiver, getRfi, type KycFileItem } from '@/lib/api/blindpay';
import type { KycCountry } from '@/lib/kyc/country';
import { clearApprovedKycDraft } from '@/lib/stores/kyc-draft.store';

/**
 * As chaves da conta servem de prefixo: as consultas de cada país acrescentam
 * o país, e invalidar pela chave da conta atinge todos os países.
 */
export const blindpayKeys = {
  receiver: (userId: string) => ['blindpay-receiver', userId] as const,
  bankAccounts: (userId: string) => ['blindpay-bank-accounts', userId] as const,
  kycStatus: (userId: string) => ['blindpay-kyc-status', userId] as const,
  rfi: (userId: string) => ['blindpay-rfi', userId] as const,
  fileLink: (userId: string) => ['blindpay-kyc-file', userId] as const,
};

/** O link vale 1 hora: renova antes de vencer. */
const FILE_LINK_STALE_MS = 1000 * 60 * 45;

/** Intervalo de poll enquanto o KYC ainda não fechou. */
const KYC_POLL_MS = 10_000;

/**
 * Status do KYC, com poll enquanto está em análise.
 *
 * O webhook `customer.update` é o aviso principal, mas ele chega no backend —
 * o app só descobre olhando. Enquanto o status é terminal (aprovado ou
 * rejeitado) o poll para, porque não há mais o que esperar.
 *
 * Do cadastro do país escolhido: a conta tem um por país.
 */
export function useKycStatus(userId: string | null, country: KycCountry) {
  const query = useQuery({
    queryKey: [...blindpayKeys.kycStatus(userId ?? ''), country],
    queryFn: async () => {
      try {
        return await getKycStatus(country);
      } catch (err: any) {
        // 404 = ainda não existe receiver. É estado normal de quem não começou
        // o onboarding, não erro — devolver null deixa a UI decidir.
        if (err?.response?.status === 404) return null;
        throw err;
      }
    },
    enabled: !!userId,
    refetchInterval: (query) => {
      const status = query.state.data?.kycStatus;
      if (!status) return false;
      return status === 'APPROVED' || status === 'REJECTED'
        ? false
        : KYC_POLL_MS;
    },
    staleTime: 1000 * 15,
    meta: { skipErrorToast: true },
  });

  // Aprovado: o rascunho do cadastro deste país (app/kyc) não serve mais. Vale
  // em qualquer tela que consulte a situação.
  const status = query.data?.kycStatus;
  useEffect(() => {
    if (userId && (status === 'APPROVED' || status === 'APPROVED_RFI')) {
      clearApprovedKycDraft(userId, country);
    }
  }, [userId, country, status]);

  return query;
}

/**
 * O pedido de informação aberto, lido de novo a cada abertura da resposta
 * (43h): o da situação pode ter ficado para trás. null sem pedido aberto.
 */
export function useKycRfi(userId: string | null, country: KycCountry) {
  return useQuery({
    queryKey: [...blindpayKeys.rfi(userId ?? ''), country],
    queryFn: async () => {
      try {
        return await getRfi(country);
      } catch (err: any) {
        if (err?.response?.status === 404) return null;
        throw err;
      }
    },
    enabled: !!userId,
    staleTime: 0,
    gcTime: 0,
    meta: { skipErrorToast: true },
  });
}

/**
 * Trata 404 (ainda sem cadastro na BlindPay) como `null`, não como erro. Com
 * `country`, o cadastro daquele país (a conta pode ter mais de um).
 */
export function useBlindPayReceiver(userId: string | null, country?: string) {
  return useQuery({
    queryKey: country
      ? [...blindpayKeys.receiver(userId ?? ''), country]
      : blindpayKeys.receiver(userId ?? ''),
    queryFn: async () => {
      try {
        return await getReceiver(userId!, country);
      } catch (err: any) {
        if (err?.response?.status === 404) {
          return null;
        }
        throw err;
      }
    },
    enabled: !!userId,
    retry: 2,
    staleTime: 1000 * 30,
    meta: { skipErrorToast: true },
  });
}

/**
 * Link temporário de um arquivo do cadastro daquele país (a foto recusada da
 * 43c). Sem o arquivo, ou com erro, `null`: quem mostra volta à ilustração.
 * Recusa e reenvio trocam o cadastro: a chave leva o id do cliente atual.
 */
export function useKycFileLink(
  userId: string | null,
  country: KycCountry,
  item: KycFileItem,
  customerId: string | null | undefined,
) {
  return useQuery({
    queryKey: [...blindpayKeys.fileLink(userId ?? ''), country, item, customerId ?? ''],
    queryFn: async () => {
      try {
        return (await getKycFileLink(item, country)).url || null;
      } catch {
        return null;
      }
    },
    enabled: !!userId,
    staleTime: FILE_LINK_STALE_MS,
    gcTime: FILE_LINK_STALE_MS,
    meta: { skipErrorToast: true },
  });
}
