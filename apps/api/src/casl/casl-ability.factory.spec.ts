import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { CaslAbilityFactory, quotaSubject } from './casl-ability.factory';
import { PoliciesGuard } from './policies.guard';

describe('CaslAbilityFactory & PoliciesGuard — RBAC + ABAC (Spec 03)', () => {
  const factory = new CaslAbilityFactory();

  it('ADMIN deve ter acesso total (RBAC manage all)', () => {
    const ability = factory.createForUser({ id: 'admin-1', role: 'ADMIN', plan: 'FREE' });

    expect(ability.can('reset', 'Quota')).toBe(true);
    expect(ability.can('approve', 'Content')).toBe(true);
    expect(ability.can('use_pro_board', 'Board')).toBe(true);
    expect(ability.can('consume', quotaSubject('qualquer-dono'))).toBe(true);
  });

  it('TEACHER deve aprovar conteúdo e usar quadro PRO, mas ser bloqueado em reset de quota', () => {
    const ability = factory.createForUser({ id: 'prof-1', role: 'TEACHER', plan: 'FREE' });

    expect(ability.can('approve', 'Content')).toBe(true);
    expect(ability.can('use_pro_board', 'Board')).toBe(true);
    expect(ability.can('consume', quotaSubject('outro-usuario'))).toBe(true);
    expect(ability.can('reset', 'Quota')).toBe(false);
  });

  it('STUDENT FREE só pode consumir próprio workspace (ABAC) e é bloqueado em PRO, reset e approve', () => {
    const ability = factory.createForUser({ id: 'aluno-1', role: 'STUDENT', plan: 'FREE' });

    expect(ability.can('read', quotaSubject('aluno-1'))).toBe(true);
    expect(ability.can('consume', quotaSubject('aluno-1'))).toBe(true);
    expect(ability.can('consume', quotaSubject('aluno-2'))).toBe(false);
    expect(ability.can('use_pro_board', 'Board')).toBe(false);
    expect(ability.can('reset', 'Quota')).toBe(false);
    expect(ability.can('approve', 'Content')).toBe(false);
  });

  it('STUDENT PRO pode usar quadro PRO (ABAC plan) mas continua bloqueado em workspace alheio e reset', () => {
    const ability = factory.createForUser({ id: 'aluno-pro', role: 'STUDENT', plan: 'PRO' });

    expect(ability.can('use_pro_board', 'Board')).toBe(true);
    expect(ability.can('consume', quotaSubject('aluno-pro'))).toBe(true);
    expect(ability.can('consume', quotaSubject('outro-dono'))).toBe(false);
    expect(ability.can('reset', 'Quota')).toBe(false);
  });

  it('PoliciesGuard deve lançar 403 Forbidden quando política falha e permitir quando passa', () => {
    const reflector = {
      get: jest.fn().mockReturnValue([(ability: ReturnType<CaslAbilityFactory['createForUser']>) => ability.can('reset', 'Quota')]),
    } as unknown as Reflector;

    const guard = new PoliciesGuard(reflector, factory);

    const makeContext = (headers: Record<string, string>) =>
      ({
        getHandler: () => ({}),
        switchToHttp: () => ({
          getRequest: () => ({ headers }),
        }),
      }) as unknown as ExecutionContext;

    expect(() =>
      guard.canActivate(makeContext({ 'x-user-role': 'STUDENT', 'x-user-id': 'aluno-1' })),
    ).toThrow(ForbiddenException);

    expect(
      guard.canActivate(makeContext({ 'x-user-role': 'ADMIN', 'x-user-id': 'admin-1' })),
    ).toBe(true);
  });
});
