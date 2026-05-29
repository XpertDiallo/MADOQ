import type { ReactNode } from 'react';
import { ShieldAlert } from 'lucide-react';
import { currentUser } from '../data/mockData';

interface RoleGuardProps {
  allow: string[];
  children: ReactNode;
}

/**
 * Garde d'interface démonstrative. En production, le serveur doit vérifier le rôle
 * issu du cookie JWT httpOnly avant de servir ou modifier les ressources.
 */
export function RoleGuard({ allow, children }: RoleGuardProps) {
  if (allow.includes(currentUser.role)) return children;
  return (
    <div className="flex h-72 flex-col items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white text-slate-600">
      <ShieldAlert className="h-8 w-8 text-brand-700" />
      <p className="font-semibold">Accès non autorisé pour ce rôle.</p>
    </div>
  );
}
