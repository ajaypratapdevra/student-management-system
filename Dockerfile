FROM node:24-alpine

ENV NODE_ENV=production
WORKDIR /app

# Install dependencies first so Docker can cache this layer
COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY server.js ./
COPY src ./src
COPY public ./public

# Do not run as root
USER node

EXPOSE 8080

# Run node directly (not via npm) so it receives SIGTERM from Cloud Run
CMD ["node", "server.js"]
