FROM node:20-alpine
RUN mkdir /app && chown node:node /app
USER node
WORKDIR /app
COPY --chown=node:node package*.json ./
RUN npm ci
COPY --chown=node:node . .
CMD ["npm", "run", "start:dev"]
