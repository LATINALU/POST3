import { Field, ObjectType, ID } from '@nestjs/graphql';

@ObjectType()
export class Ticket {
  @Field(() => ID)
  id: string;

  @Field()
  saleId: string;

  @Field({ nullable: true })
  qrCode?: string;

  @Field({ nullable: true })
  pdfUrl?: string;

  @Field()
  emailSent: boolean;

  @Field()
  createdAt: Date;
}
