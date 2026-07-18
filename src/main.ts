import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Prefix global -> semua endpoint diakses lewat /api/v1/...
  app.setGlobalPrefix('api/v1');

  // ValidationPipe global sesuai ketentuan tugas
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // hapus properti yang tidak ada di DTO
      forbidNonWhitelisted: true, // tolak request jika ada properti asing (400)
      transform: true, // ubah payload jadi instance DTO otomatis
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  const port = process.env.PORT || 3000;
  await app.listen(port);
  console.log(`Aplikasi berjalan di: ${await app.getUrl()}`);
}
bootstrap();
