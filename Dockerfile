FROM node:18-bullseye-slim

# Install build deps for native modules
RUN apt-get update && apt-get install -y --no-install-recommends \
  build-essential python3 g++ make ca-certificates git && \
  rm -rf /var/lib/apt/lists/*

WORKDIR /usr/src/app

# Copy all code
COPY . /usr/src/app

# Build frontend
WORKDIR /usr/src/app/frontend
RUN npm ci || npm install
RUN npm run build

# Install and setup backend
WORKDIR /usr/src/app/backend
RUN npm ci --only=production || npm install --production

EXPOSE 3000

CMD ["node", "index.js"]
