# Frontend Dockerfile
FROM node:18-alpine

WORKDIR /app

# Copy dependency files first for better layer caching
COPY package.json ./
COPY package-lock.json* ./

RUN npm install

# Copy the rest of the application
COPY . .

EXPOSE 3000

CMD ["npm", "start"]