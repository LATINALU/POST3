import { Resolver, Query, Args } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { TicketsService } from './tickets.service';
import { GqlAuthGuard } from '../auth/guards/gql-auth.guard';
import { Ticket } from './entities/ticket.entity';

@Resolver(() => Ticket)
export class TicketsResolver {
  constructor(private readonly ticketsService: TicketsService) {}

  @Query(() => Ticket, { nullable: true })
  @UseGuards(GqlAuthGuard)
  async ticket(@Args('saleId') saleId: string) {
    return this.ticketsService.findBySaleId(saleId);
  }
}
