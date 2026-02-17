import { Resolver, Query, Mutation, Args } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { SalesService } from './sales.service';
import { GqlAuthGuard } from '../auth/guards/gql-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Sale } from './entities/sale.entity';

@Resolver(() => Sale)
export class SalesResolver {
  constructor(private readonly salesService: SalesService) {}

  @Query(() => [Sale])
  @UseGuards(GqlAuthGuard)
  async sales() {
    return this.salesService.findAll();
  }

  @Query(() => [Sale])
  @UseGuards(GqlAuthGuard)
  async todaySales(@CurrentUser() user: any) {
    return this.salesService.getTodaySales(user.id);
  }

  @Query(() => Sale, { nullable: true })
  @UseGuards(GqlAuthGuard)
  async sale(@Args('id') id: string) {
    return this.salesService.findById(id);
  }

  @Query(() => Sale, { nullable: true })
  @UseGuards(GqlAuthGuard)
  async saleByTicket(@Args('ticketNumber') ticketNumber: string) {
    return this.salesService.findByTicketNumber(ticketNumber);
  }
}
