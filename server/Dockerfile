# Dockerfile of the server (Express API) - 
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
# the server runs on port 3001
EXPOSE 3001
CMD ["node", "index.js"]
