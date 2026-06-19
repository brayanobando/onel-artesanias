FROM node:20-alpine
WORKDIR /app

RUN apk add --no-cache openssl

COPY package*.json ./
RUN npm install --legacy-peer-deps

COPY . .
RUN npx prisma generate
RUN npm run build

# Verificar que el build produjo los archivos esperados
RUN ls -la dist/

EXPOSE 3001
CMD ["node", "dist/main"]
