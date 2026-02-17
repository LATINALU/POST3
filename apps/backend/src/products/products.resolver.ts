import { Resolver, Query, Mutation, Args } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { ProductsService } from './products.service';
import { GqlAuthGuard } from '../auth/guards/gql-auth.guard';
import { Product } from './entities/product.entity';

@Resolver(() => Product)
export class ProductsResolver {
  constructor(private readonly productsService: ProductsService) {}

  @Query(() => [Product])
  @UseGuards(GqlAuthGuard)
  async products(@Args('businessType', { nullable: true }) businessType?: string) {
    return this.productsService.findAll(businessType);
  }

  @Query(() => Product, { nullable: true })
  @UseGuards(GqlAuthGuard)
  async product(@Args('id') id: string) {
    return this.productsService.findById(id);
  }

  @Query(() => Product, { nullable: true })
  @UseGuards(GqlAuthGuard)
  async productByBarcode(@Args('barcode') barcode: string) {
    return this.productsService.findByBarcode(barcode);
  }
}
