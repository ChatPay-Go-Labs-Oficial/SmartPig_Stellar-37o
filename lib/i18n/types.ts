/**
 * Mesma forma dos textos em português, com qualquer texto no lugar: o outro
 * idioma precisa ter todas as chaves do namespace (chave faltando não compila).
 */
export type Translation<T> = {
  [K in keyof T]: T[K] extends string ? string : Translation<T[K]>;
};
