
# Use Node.js 22
FROM node:22

# Set the working directory inside the container
WORKDIR /app

# Copy dependency files
COPY package*.json ./

# Install project dependencies
RUN npm ci --omit=dev

# Copy the application files
COPY . .

# Application listens on port 3000
EXPOSE 3000

# Start Campus-notes
CMD ["node", "server.js"]
