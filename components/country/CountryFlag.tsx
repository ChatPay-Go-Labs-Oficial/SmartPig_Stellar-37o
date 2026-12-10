import { Image } from 'expo-image';
import { COUNTRY_FLAGS, type CountryCode } from '@/lib/locale/countries';

/** Bandeira do país em círculo (Figma v2/Bandeira): 32 nas listas, 18 nas Preferências. */
export function CountryFlag({ country, size }: { country: CountryCode; size: number }) {
  return (
    <Image
      source={COUNTRY_FLAGS[country]}
      style={{ width: size, height: size }}
      contentFit="contain"
      accessible={false}
    />
  );
}
