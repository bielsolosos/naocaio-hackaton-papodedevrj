import type { AvatarId } from '../domain/episode/types';

interface AvatarProps {
  id: AvatarId;
  size?: number;
}

/**
 * Illustrated synthetic avatars (zero real people — compliant with hackathon rules).
 * "lucas" is intentionally reused on both Grupo da Família and the cloned-photo scammer!
 */
export function Avatar({ id, size = 40 }: AvatarProps) {
  switch (id) {
    case 'lucas':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className="shrink-0 rounded-full">
          <rect width="64" height="64" rx="32" fill="#dbeafe" />
          <circle cx="32" cy="25" r="11" fill="#f3c6a5" />
          <path d="M21 22 C22 13, 42 13, 43 22 C40 18, 24 18, 21 22 Z" fill="#1e293b" />
          <circle cx="28" cy="25" r="1.6" fill="#1e293b" />
          <circle cx="36" cy="25" r="1.6" fill="#1e293b" />
          <path d="M28 30 Q32 33 36 30" fill="none" stroke="#9a5b3c" strokeWidth="2" strokeLinecap="round" />
          <path d="M12 64 C14 46, 50 46, 52 64 Z" fill="#2563eb" />
        </svg>
      );
    case 'tia-cida':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className="shrink-0 rounded-full">
          <rect width="64" height="64" rx="32" fill="#fce7f3" />
          <circle cx="32" cy="24" r="13" fill="#6b7280" />
          <circle cx="32" cy="26" r="10.5" fill="#e8b896" />
          <circle cx="28" cy="26" r="1.5" fill="#1e293b" />
          <circle cx="36" cy="26" r="1.5" fill="#1e293b" />
          <path d="M28 31 Q32 34 36 31" fill="none" stroke="#9a5b3c" strokeWidth="2" strokeLinecap="round" />
          <path d="M12 64 C14 46, 50 46, 52 64 Z" fill="#be185d" />
        </svg>
      );
    case 'familia-group':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className="shrink-0 rounded-full">
          <rect width="64" height="64" rx="32" fill="#ccfbf1" />
          <circle cx="23" cy="26" r="7" fill="#0f766e" />
          <circle cx="41" cy="26" r="7" fill="#115e59" />
          <path d="M11 52 C12 40, 34 40, 35 52 Z" fill="#0f766e" />
          <path d="M29 52 C30 40, 52 40, 53 52 Z" fill="#14b8a6" />
        </svg>
      );
    case 'clinica':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className="shrink-0 rounded-full">
          <rect width="64" height="64" rx="32" fill="#e0f2fe" />
          <rect x="27" y="16" width="10" height="32" rx="3" fill="#0284c7" />
          <rect x="16" y="27" width="32" height="10" rx="3" fill="#0284c7" />
        </svg>
      );
    case 'farmacia':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className="shrink-0 rounded-full">
          <rect width="64" height="64" rx="32" fill="#dcfce7" />
          <rect x="27" y="16" width="10" height="32" rx="3" fill="#15803d" />
          <rect x="16" y="27" width="32" height="10" rx="3" fill="#15803d" />
        </svg>
      );
  }
}
