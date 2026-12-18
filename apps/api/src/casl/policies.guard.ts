import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { extractUserFromHeaders } from './auth-user';
import { CaslAbilityFactory } from './casl-ability.factory';
import { CHECK_POLICIES_KEY, PolicyHandlerCallback } from './check-policies.decorator';

@Injectable()
export class PoliciesGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly caslAbilityFactory: CaslAbilityFactory,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const policyHandlers =
      this.reflector.get<PolicyHandlerCallback[]>(CHECK_POLICIES_KEY, context.getHandler()) ?? [];

    const request = context.switchToHttp().getRequest();
    const user = extractUserFromHeaders(request.headers ?? {});
    const ability = this.caslAbilityFactory.createForUser(user);

    request.user = user;
    request.ability = ability;

    const allowed = policyHandlers.every((handler) => handler(ability));
    if (!allowed) {
      throw new ForbiddenException(
        `Acesso negado pelo CASL (role=${user.role}, plan=${user.plan}, userId=${user.id})`,
      );
    }

    return true;
  }
}
