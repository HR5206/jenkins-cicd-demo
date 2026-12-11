# 1. Base image
FROM node:24-alpine

# 2. Set working directory inside the container.
WORKDIR /app

# 3. Copy package files first 
COPY package.json package-lock.json ./

# 4. Install only production dependencies
RUN npm ci --omit=dev

# 5. Copy the rest of the application code
COPY . .

# 6. Tell Docker which port the app will use
EXPOSE 3000

# 7. Command that runs when the container starts.
CMD ["npm", "start"]