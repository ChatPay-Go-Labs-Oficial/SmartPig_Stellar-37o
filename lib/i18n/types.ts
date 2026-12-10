/**
 * Mesma forma dos textos em português, com qualquer texto no lugar: o outro
 * idioma precisa ter todas as chaves do namespace (chave faltando não compila).
 */
export type Translation<T> = {
  [K in keyof T]: T[K] extends string ? string : Translation<T[K]>;
};

/**
 * Parte dos textos de um namespace, na mesma forma: o que um país troca no
 * cadastro (kyc-mx.ts, kyc-ar.ts). O que fica de fora vem do namespace inteiro.
 */
export type Override<T> = {
  [K in keyof T]?: T[K] extends string ? string : Override<T[K]>;
};
