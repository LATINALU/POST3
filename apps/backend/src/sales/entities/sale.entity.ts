import { Field, ObjectType, ID, Float } from '@nestjs/graphql';

@ObjectType()
export class SaleItem {
  @Field(() => ID)
  id: string;

  @Field()
  productId: string;

  @Field()
  quantity: number;

  @Field(() => Float)
  unitPrice: number;

  @Field(() => Float)
  discount: number;

  @Field(() => Float)
  total: number;
}

@ObjectType()
export class Sale {
  @Field(() => ID)
  id: string;

  @Field()
  ticketNumber: string;

  @Field()
  userId: string;

  @Field({ nullable: true })
  customerId?: string;

  @Field(() => Float)
  subtotal: number;

  @Field(() => Float)
  tax: number;

  @Field(() => Float)
  discount: number;

  @Field(() => Float)
  total: number;

  @Field()
  paymentMethod: string;

  @Field()
  status: string;

  @Field({ nullable: true })
  notes?: string;

  @Field(() => [SaleItem])
  items: SaleItem[];

  @Field()
  createdAt: Date;

  @Field()
  updatedAt: Date;
}
