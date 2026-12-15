FROM node:20-alpine
# working directory inside the container
WORKDIR /app
# copy package.json (and package-lock.json) first, so the install step is cached
COPY package*.json ./
# install the dependencies
RUN npm install
# copy all the application files
COPY . .
# build the React app for production
RUN npm run build
# the React app runs on port 3000
EXPOSE 3000
# command that runs when the container starts
CMD ["npm", "start"]
