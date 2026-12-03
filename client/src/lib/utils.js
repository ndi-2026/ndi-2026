import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

// Assemble des classes Tailwind sans doublons : cn('p-2', condition && 'p-4') → 'p-4'
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

// Deux premières lettres d'un nom, en majuscules (avatars).
export const initiales = (nom = '?') => nom.slice(0, 2).toUpperCase();
