# Use the official Node.js image as the base image
FROM node:20

# Set the working directory inside the container
WORKDIR /app

# Copy package.json and package-lock.json to the working directory
COPY package*.json ./

# Install the application dependencies
RUN npm install

# Copy the rest of the application files
COPY . .

# Build the NestJS application
RUN npm run build

# Expose the application port
EXPOSE 3000

ENV NODE_ENV=production
ENV PORT=3000
ENV PICSART_API_KEY=eyJravhunk-KEY
ENV PIC_WISH_API_KEY=KEY
ENV PICSART_API_BASE_URL=https://api.picsart.io/tools/1.0/upscale/ultra
ENV PICSART_API_REMOVE_BG=https://api.picsart.io/tools/1.0/removebg
ENV PIC_WISH_API=https://techhk.aoscdn.com/api/tasks/visual/
ENV UPLOAD_DIR=uploads
ENV DEVELOPMENT=https://picassopix.com/version-test/api/1.1/wf/
ENV PRODUCTION=https://picassopix.com/api/1.1/wf/
ENV MODE=development
ENV BUBBLE_API_KEY=KEY
ENV BUBBLE_URL=https://picassopix.com/version-test/api/1.1/wf/

# Command to run the application
CMD ["node", "dist/src/main"]
