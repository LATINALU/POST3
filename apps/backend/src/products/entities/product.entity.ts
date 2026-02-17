import { Field, ObjectType, ID, Float, Int } from '@nestjs/graphql';

@ObjectType()
export class Product {
  @Field(() => ID)
  id: string;

  @Field()
  sku: string;

  @Field({ nullable: true })
  barcode?: string;

  @Field()
  name: string;

  @Field({ nullable: true })
  description?: string;

  @Field(() => Float)
  price: number;

  @Field(() => Float)
  cost: number;

  @Field(() => Int)
  stock: number;

  @Field(() => Int)
  minStock: number;

  @Field()
  categoryId: string;

  @Field()
  businessType: string;

  @Field({ nullable: true })
  image?: string;

  @Field()
  isActive: boolean;

  @Field()
  createdAt: Date;

  @Field()
  updatedAt: Date;
}
