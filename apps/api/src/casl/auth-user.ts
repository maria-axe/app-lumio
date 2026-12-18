export type UserRole = 'ADMIN' | 'TEACHER' | 'STUDENT';
export type UserPlan = 'FREE' | 'PRO';

export interface AuthUser {
  id: string;
  role: UserRole;
  plan: UserPlan;
}

const VALID_ROLES = new Set<UserRole>(['ADMIN', 'TEACHER', 'STUDENT']);
const VALID_PLANS = new Set<UserPlan>(['FREE', 'PRO']);

export function extractUserFromHeaders(
  headers: Record<string, string | string[] | undefined>,
): AuthUser {
  const rawId = Array.isArray(headers['x-user-id'])
    ? headers['x-user-id'][0]
    : headers['x-user-id'];
  const rawRole = Array.isArray(headers['x-user-role'])
    ? headers['x-user-role'][0]
    : headers['x-user-role'];
  const rawPlan = Array.isArray(headers['x-user-plan'])
    ? headers['x-user-plan'][0]
    : headers['x-user-plan'];

  const upperRole = rawRole?.toUpperCase() as UserRole | undefined;
  const upperPlan = rawPlan?.toUpperCase() as UserPlan | undefined;

  // Fallback dev padrão: ADMIN/PRO para manter os quadros locais do Lumio funcionando sem login
  return {
    id: rawId?.trim() || 'demo-owner',
    role: upperRole && VALID_ROLES.has(upperRole) ? upperRole : 'ADMIN',
    plan: upperPlan && VALID_PLANS.has(upperPlan) ? upperPlan : 'PRO',
  };
}
