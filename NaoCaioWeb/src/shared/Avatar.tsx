import type { AvatarId } from "../domain/episode/types";

interface AvatarProps {
  id: AvatarId;
  size?: number;
}

/**
 * TODO: Ficou pendente corrigir essa coisa horrível que me acompanha desde o mock e eu esqueci de atualizar pqp
 * Migrar isso para um crud no back-end que armazena em um S3 (cloudflare R2 que é de graça) para colocar esses caras e adicionar uma forma de cadastrar no builder.
 *
 * Illustrated synthetic avatars (zero real people — compliant with hackathon rules).
 * "lucas" is intentionally reused on both Grupo da Família and the cloned-photo scammer!
 */
export function Avatar({ id, size = 40 }: AvatarProps) {
  switch (id) {
    case "lucas":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 64 64"
          className="shrink-0 rounded-full"
        >
          <rect width="64" height="64" rx="32" fill="#dbeafe" />
          <circle cx="32" cy="25" r="11" fill="#f3c6a5" />
          <path
            d="M21 22 C22 13, 42 13, 43 22 C40 18, 24 18, 21 22 Z"
            fill="#1e293b"
          />
          <circle cx="28" cy="25" r="1.6" fill="#1e293b" />
          <circle cx="36" cy="25" r="1.6" fill="#1e293b" />
          <path
            d="M28 30 Q32 33 36 30"
            fill="none"
            stroke="#9a5b3c"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path d="M12 64 C14 46, 50 46, 52 64 Z" fill="#2563eb" />
        </svg>
      );
    case "tia-cida":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 64 64"
          className="shrink-0 rounded-full"
        >
          <rect width="64" height="64" rx="32" fill="#fce7f3" />
          <circle cx="32" cy="24" r="13" fill="#6b7280" />
          <circle cx="32" cy="26" r="10.5" fill="#e8b896" />
          <circle cx="28" cy="26" r="1.5" fill="#1e293b" />
          <circle cx="36" cy="26" r="1.5" fill="#1e293b" />
          <path
            d="M28 31 Q32 34 36 31"
            fill="none"
            stroke="#9a5b3c"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path d="M12 64 C14 46, 50 46, 52 64 Z" fill="#be185d" />
        </svg>
      );
    case "familia-group":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 64 64"
          className="shrink-0 rounded-full"
        >
          <rect width="64" height="64" rx="32" fill="#ccfbf1" />
          <circle cx="23" cy="26" r="7" fill="#0f766e" />
          <circle cx="41" cy="26" r="7" fill="#115e59" />
          <path d="M11 52 C12 40, 34 40, 35 52 Z" fill="#0f766e" />
          <path d="M29 52 C30 40, 52 40, 53 52 Z" fill="#14b8a6" />
        </svg>
      );
    case "clinica":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 64 64"
          className="shrink-0 rounded-full"
        >
          <rect width="64" height="64" rx="32" fill="#e0f2fe" />
          <rect x="27" y="16" width="10" height="32" rx="3" fill="#0284c7" />
          <rect x="16" y="27" width="32" height="10" rx="3" fill="#0284c7" />
        </svg>
      );
    case "farmacia":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 64 64"
          className="shrink-0 rounded-full"
        >
          <rect width="64" height="64" rx="32" fill="#dcfce7" />
          <rect x="27" y="16" width="10" height="32" rx="3" fill="#15803d" />
          <rect x="16" y="27" width="32" height="10" rx="3" fill="#15803d" />
        </svg>
      );
    case "advogado":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 64 64"
          className="shrink-0 rounded-full"
        >
          <rect width="64" height="64" rx="32" fill="#e0e7ff" />
          <path
            d="M32 18v26"
            stroke="#4338ca"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <path
            d="M14 22h36"
            stroke="#4338ca"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <path
            d="M14 22v8M50 22v8"
            stroke="#4338ca"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            d="M8 30a6 6 0 0 0 12 0"
            fill="none"
            stroke="#4338ca"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M44 30a6 6 0 0 0 12 0"
            fill="none"
            stroke="#4338ca"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M25 46h14"
            stroke="#4338ca"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        </svg>
      );
    case "defesa-civil":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 64 64"
          className="shrink-0 rounded-full"
        >
          <rect width="64" height="64" rx="32" fill="#cffafe" />
          <path d="M14 32a18 18 0 0 1 36 0Z" fill="#0e7490" />
          <path
            d="M32 14v-4"
            stroke="#0e7490"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M32 32v17a5 5 0 0 1-10 0"
            fill="none"
            stroke="#0e7490"
            strokeWidth="4"
            strokeLinecap="round"
          />
        </svg>
      );
    case "vizinha":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 64 64"
          className="shrink-0 rounded-full"
        >
          <rect width="64" height="64" rx="32" fill="#ffedd5" />
          <circle cx="32" cy="17" r="5" fill="#9ca3af" />
          <circle cx="32" cy="28" r="11" fill="#e8b896" />
          <path
            d="M21 28c0-9 22-9 22 0c-2-4-6-6-11-6s-9 2-11 6z"
            fill="#d1d5db"
          />
          <circle
            cx="28"
            cy="29"
            r="3.2"
            fill="none"
            stroke="#374151"
            strokeWidth="1.6"
          />
          <circle
            cx="36"
            cy="29"
            r="3.2"
            fill="none"
            stroke="#374151"
            strokeWidth="1.6"
          />
          <path d="M31.2 29h1.6" stroke="#374151" strokeWidth="1.6" />
          <path
            d="M29 35 Q32 37 35 35"
            fill="none"
            stroke="#9a5b3c"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path d="M12 64 C14 47, 50 47, 52 64 Z" fill="#c2410c" />
        </svg>
      );
    case "vizinhos-group":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 64 64"
          className="shrink-0 rounded-full"
        >
          <rect width="64" height="64" rx="32" fill="#fef3c7" />
          <circle cx="20" cy="24" r="6" fill="#b45309" />
          <circle cx="44" cy="24" r="6" fill="#d97706" />
          <circle cx="32" cy="21" r="6.5" fill="#f59e0b" />
          <path d="M10 46c0-8 20-8 20 0z" fill="#b45309" />
          <path d="M34 46c0-8 20-8 20 0z" fill="#d97706" />
          <path d="M22 44c0-9 20-9 20 0z" fill="#f59e0b" />
        </svg>
      );
    case "fiscal":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 64 64"
          className="shrink-0 rounded-full"
        >
          <rect width="64" height="64" rx="32" fill="#f1f5f9" />
          <rect x="18" y="14" width="28" height="36" rx="4" fill="#334155" />
          <rect x="23" y="20" width="18" height="24" rx="2" fill="#f8fafc" />
          <path
            d="M27 30l3 3 6-6"
            fill="none"
            stroke="#0f766e"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M27 40h10"
            stroke="#94a3b8"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>
      );
    case "contador":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 64 64"
          className="shrink-0 rounded-full"
        >
          <rect width="64" height="64" rx="32" fill="#ede9fe" />
          <rect x="20" y="14" width="24" height="36" rx="4" fill="#5b21b6" />
          <rect x="24" y="19" width="16" height="8" rx="1.5" fill="#ede9fe" />
          <circle cx="28" cy="34" r="2" fill="#ede9fe" />
          <circle cx="36" cy="34" r="2" fill="#ede9fe" />
          <circle cx="28" cy="42" r="2" fill="#ede9fe" />
          <circle cx="36" cy="42" r="2" fill="#ede9fe" />
        </svg>
      );
    case "loja":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 64 64"
          className="shrink-0 rounded-full"
        >
          <rect width="64" height="64" rx="32" fill="#d1fae5" />
          <path d="M16 28v22h32V28" fill="#047857" />
          <path d="M14 28l4-12h28l4 12Z" fill="#059669" />
          <rect x="27" y="36" width="10" height="14" fill="#d1fae5" />
          <rect x="19" y="33" width="6" height="6" fill="#d1fae5" />
          <rect x="39" y="33" width="6" height="6" fill="#d1fae5" />
        </svg>
      );
    case "rh":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 64 64"
          className="shrink-0 rounded-full"
        >
          <rect width="64" height="64" rx="32" fill="#f3e8ff" />
          <path
            d="M26 24v-4a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v4"
            fill="none"
            stroke="#7e22ce"
            strokeWidth="3.5"
          />
          <rect x="14" y="24" width="36" height="24" rx="4" fill="#7e22ce" />
          <rect x="29" y="32" width="6" height="5" rx="1" fill="#f3e8ff" />
        </svg>
      );
    default:
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 64 64"
          className="shrink-0 rounded-full"
        >
          <rect width="64" height="64" rx="32" fill="#e5e7eb" />
          <circle cx="32" cy="25" r="10" fill="#9ca3af" />
          <path d="M12 64 C14 46, 50 46, 52 64 Z" fill="#9ca3af" />
        </svg>
      );
  }
}
