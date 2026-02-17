import { Resolver, Mutation, Args, Query, Context } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginInput } from './dto/login.input';
import { AuthResponse } from './dto/auth.response';
import { GqlAuthGuard } from './guards/gql-auth.guard';
import { CurrentUser } from './decorators/current-user.decorator';

@Resolver()
export class AuthResolver {
  constructor(private readonly authService: AuthService) {}

  @Mutation(() => AuthResponse)
  async login(@Args('loginInput') loginInput: LoginInput): Promise<AuthResponse> {
    return this.authService.login(loginInput);
  }

  @Query(() => AuthResponse)
  @UseGuards(GqlAuthGuard)
  async me(@CurrentUser() user: any): Promise<AuthResponse> {
    return {
      token: '',
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        businessType: user.businessType,
      },
    };
  }
}
