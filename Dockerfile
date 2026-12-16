# syntax=docker/dockerfile:1

ARG NODE_VERSION=24.22.0

FROM node:${NODE_VERSION}-alpine

ENV NODE_ENV=production

WORKDIR /usr/src/app

# Copy dependency files first so this layer is cached
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# Run as a non-root user
USER node

COPY . .

EXPOSE 5000

CMD ["npm", "start"]