FROM node:20-alpine

WORKDIR /app

# Salin file daftar library dulu lalu install
COPY package.json package-lock.json ./
RUN npm install

# Salin seluruh kode frontend
COPY . .

EXPOSE 5173

CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0", "--port", "5173"]