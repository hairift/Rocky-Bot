FROM node:22-bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends ffmpeg fonts-dejavu-core ca-certificates yt-dlp && rm -rf /var/lib/apt/lists/*
WORKDIR /aplikasi
COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force && mkdir data && chown node:node data
COPY sumber ./sumber
COPY alat ./alat
COPY dok/ikon.png ./dok/
USER node
CMD ["node","sumber/mulai.js"]
