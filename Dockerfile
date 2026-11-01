FROM node:26-slim

WORKDIR /app
# load .env as well and let dotconfig include
ADD . /app

RUN npm install --omit=dev

CMD [ "npm", "run", "prod" ]