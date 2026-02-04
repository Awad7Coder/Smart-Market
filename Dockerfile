# 1. Use Node image
FROM node:20-alpine

# 2. Create app directory
WORKDIR /usr/src/app

# 3. Copy package files and install dependencies
COPY package*.json ./
RUN npm install

# 4. Copy the rest of your code
COPY . .

# 5. Build the NestJS app
RUN npm run build

# 6. Expose the port your app runs on
EXPOSE 3000

# 7. Start the app
CMD ["npm", "run", "start:dev"]