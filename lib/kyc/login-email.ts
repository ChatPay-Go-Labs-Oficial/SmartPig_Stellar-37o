type LinkedAccount = { type?: unknown; address?: unknown; email?: unknown };

/**
 * E-mail que veio com o login do Privy: conta de e-mail, Google ou Apple, nessa
 * ordem. Null quando o login não trouxe (a Apple pode não mandar): a tela do
 * nome passa a pedir o e-mail (Figma 40g).
 */
export function findLoginEmail(user: unknown): string | null {
  const accounts =
    ((user as { linked_accounts?: unknown[] } | null)?.linked_accounts as LinkedAccount[]) ?? [];

  const pick = (type: string, field: 'address' | 'email'): string | null => {
    for (const account of accounts) {
      const value = account?.type === type ? account[field] : undefined;
      if (typeof value === 'string' && value.trim()) return value.trim();
    }
    return null;
  };

  return pick('email', 'address') ?? pick('google_oauth', 'email') ?? pick('apple_oauth', 'email');
}
