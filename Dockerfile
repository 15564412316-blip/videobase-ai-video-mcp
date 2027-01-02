FROM node:22-alpine
WORKDIR /app
COPY package.json ./
COPY src ./src
COPY data ./data
COPY skills ./skills
ENV NODE_ENV=production
ENTRYPOINT ["node", "src/index.mjs"]
