import { Resolver, Query, Args } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { CategoriesService } from './categories.service';
import { GqlAuthGuard } from '../auth/guards/gql-auth.guard';
import { Category } from './entities/category.entity';

@Resolver(() => Category)
export class CategoriesResolver {
  constructor(private readonly categoriesService: CategoriesService) {}

  @Query(() => [Category])
  @UseGuards(GqlAuthGuard)
  async categories(@Args('businessType', { nullable: true }) businessType?: string) {
    return this.categoriesService.findAll(businessType);
  }

  @Query(() => Category, { nullable: true })
  @UseGuards(GqlAuthGuard)
  async category(@Args('id') id: string) {
    return this.categoriesService.findById(id);
  }
}
