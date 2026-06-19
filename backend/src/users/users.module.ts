import { Module } from '@nestjs/common';
import { UsersController } from './users.controller';
import { ArtesanosController } from './artesanos.controller';
import { AddressesController } from './addresses.controller';
import { UsersService } from './users.service';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [UsersController, ArtesanosController, AddressesController],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}
