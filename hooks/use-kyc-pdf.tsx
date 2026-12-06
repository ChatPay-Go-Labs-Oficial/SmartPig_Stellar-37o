import { useCallback, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useKycTranslation } from '@/hooks/use-kyc-country';
import { Button3D, V2Dialog } from '@/components/v2';
import { pickKycPdf } from '@/lib/kyc/files';

export interface PickedKycPdf {
  uri: string;
  name: string;
}

/**
 * Escolha do PDF da versão digital (41k), a partir da câmera da frente (41c),
 * da câmera desativada (41n) e da própria conferência ("Escolher outro
 * arquivo"). O arquivo acima do limite do servidor recebe o aviso antes do
 * envio e já sai do aparelho.
 *
 * `notice` é o aviso: a tela o põe junto do resto.
 */
export function useKycPdfPicker() {
  const { t } = useKycTranslation();
  const { t: tc } = useTranslation();
  const [tooLarge, setTooLarge] = useState(false);
  const picking = useRef(false);

  const choose = useCallback(async (onPicked: (file: PickedKycPdf) => void) => {
    if (picking.current) return;
    picking.current = true;
    try {
      const result = await pickKycPdf();
      if (result.status === 'too-large') setTooLarge(true);
      else if (result.status === 'picked') onPicked({ uri: result.uri, name: result.name });
    } finally {
      picking.current = false;
    }
  }, []);

  const notice = (
    <V2Dialog
      visible={tooLarge}
      onClose={() => setTooLarge(false)}
      title={t('pdf.tooLargeTitle')}
      message={t('pdf.tooLargeMessage')}
    >
      <Button3D label={tc('actions.close')} onPress={() => setTooLarge(false)} />
    </V2Dialog>
  );

  return { choose, notice };
}
