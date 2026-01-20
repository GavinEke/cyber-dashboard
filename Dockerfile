# Build stage
FROM node:24-alpine AS build

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci

# Copy source code
COPY . .

# Build the application
RUN npm run build

# Production stage
FROM node:24-alpine

# Copy built assets from build stage
COPY --from=build /app/dist ./dist
COPY --from=build /app/package*.json ./

# Install dependencies
RUN npm ci

# Set port and host
ENV PORT=4321
ENV HOST=0.0.0.0

# Expose port 80
EXPOSE 4321

# Start the server
CMD ["node", "./dist/server/entry.mjs"]