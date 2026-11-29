FROM node:22-alpine
RUN apk add --no-cache python3 make g++
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev || npm install --omit=dev
COPY src ./src
COPY data ./data
ENV NODE_ENV=production PORT=4000 DATA_DIR=/app/data/db
VOLUME ["/app/data/db"]
EXPOSE 4000
CMD ["node", "src/index.js"]
