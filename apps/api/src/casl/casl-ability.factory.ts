import {
  AbilityBuilder,
  createMongoAbility,
  MongoAbility,
  subject,
} from '@casl/ability';
import { Injectable } from '@nestjs/common';
import { AuthUser } from './auth-user';

export type Action = 'manage' | 'read' | 'consume' | 'reset' | 'approve' | 'use_pro_board';

export interface QuotaResource {
  ownerId: string;
}

export type Subjects = 'all' | 'Quota' | 'Content' | 'Board' | QuotaResource;

export type AppAbility = MongoAbility<[Action, Subjects]>;

export function quotaSubject(ownerId: string) {
  return subject('Quota', { ownerId });
}

@Injectable()
export class CaslAbilityFactory {
  createForUser(user: AuthUser): AppAbility {
    const { can, cannot, build } = new AbilityBuilder<AppAbility>(createMongoAbility);

    if (user.role === 'ADMIN') {
      // RBAC: ADMIN tem acesso total a todos os recursos
      can('manage', 'all');
      return build();
    }

    if (user.role === 'TEACHER') {
      // RBAC: TEACHER pode ler/consumir quotas, usar quadros PRO e aprovar conteúdos
      can('read', 'Quota');
      can('consume', 'Quota');
      can('use_pro_board', 'Board');
      can('approve', 'Content');
      cannot('reset', 'Quota').because('Apenas ADMIN pode recarregar créditos');
      return build();
    }

    // RBAC + ABAC para STUDENT:
    // ABAC (ownerId): só pode ler e consumir quota do próprio workspace
    can('read', 'Quota', { ownerId: user.id });
    can('consume', 'Quota', { ownerId: user.id });

    // ABAC (plan): quadros avançados exigem plano PRO
    if (user.plan === 'PRO') {
      can('use_pro_board', 'Board');
    } else {
      cannot('use_pro_board', 'Board').because('Quadro avançado exige plano PRO');
    }

    cannot('reset', 'Quota').because('Estudantes não podem recarregar créditos');
    cannot('approve', 'Content').because('Apenas TEACHER ou ADMIN podem aprovar conteúdos');

    return build();
  }

  summarizeForUser(user: AuthUser) {
    const ability = this.createForUser(user);
    return {
      user,
      permissions: {
        readOwnQuota: ability.can('read', quotaSubject(user.id)),
        consumeOwnQuota: ability.can('consume', quotaSubject(user.id)),
        consumeOtherQuota: ability.can('consume', quotaSubject('other-user')),
        resetQuota: ability.can('reset', 'Quota'),
        approveContent: ability.can('approve', 'Content'),
        useProBoard: ability.can('use_pro_board', 'Board'),
      },
    };
  }
}
