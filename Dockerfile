FROM node:18-bullseye-slim

# Install build deps for native modules (better-sqlite3)
RUN apt-get update && apt-get install -y --no-install-recommends \
  build-essential python3 g++ make ca-certificates git && \
  rm -rf /var/lib/apt/lists/*

WORKDIR /usr/src/app

# Copy server and client code
COPY . /usr/src/app

WORKDIR /usr/src/app/server

# Install dependencies and seed DB
RUN npm ci --only=production || npm install --production
RUN npm run seed || true

EXPOSE 3000

CMD ["node", "index.js"]
