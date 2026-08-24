ARG NODE_VERSION=22.22.3
FROM node:${NODE_VERSION}-alpine

WORKDIR /usr/src/app

RUN apk add --no-cache python3 make g++ gcc openssl-dev

COPY package.json npm-shrinkwrap.json ./
RUN npm install
COPY . .

EXPOSE 3000

CMD ["npm", "run", "start:staging"]
