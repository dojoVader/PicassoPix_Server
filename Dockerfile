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
ENV PICSART_API_KEY=eyJraWQiOiI5NzIxYmUzNi1iMjcwLTQ5ZDUtOTc1Ni05ZDU5N2M4NmIwNTEiLCJhbGciOiJSUzI1NiJ9.eyJzdWIiOiJhdXRoLXNlcnZpY2UtMDdkNjI2OWItNDI0OS00NmU4LTg0ZmMtMTQ3ZDQ5M2ZhMzk3IiwiYXVkIjoiNDYxODY1MTA3MDA2MTAxIiwibmJmIjoxNzI0MTY5MTkwLCJzY29wZSI6WyJiMmItYXBpLmdlbl9haSIsImIyYi1hcGkuaW1hZ2VfYXBpIl0sImlzcyI6Imh0dHBzOi8vYXBpLnBpY3NhcnQuY29tL3Rva2VuLXNlcnZpY2UiLCJvd25lcklkIjoiNDYxODY1MTA3MDA2MTAxIiwiaWF0IjoxNzI0MTY5MTg5LCJqdGkiOiI2YTAzZmIwNi0yZDg1LTRjM2QtODcyOS1iZjFlZWJmM2FiNDAifQ.okb_c3KferHLFUFvhunk-0sPQEfl3NmeFb_n2CbQVMIKrIiS3THd9DDrRPKcKT5Z6ffxTu4hhKJtQA8cozmxuw5Z8defHKLvzQAdr1dYCset3zR7Xl3goAW3uj9TVca-HWxWgPwdGh5tUvsinXQxXgEdcjemAZF7VMiFoP_7E81e9Dcl3pZphOV_ifvoiHtGXxjXVqXeAqbD7XjEgFEmAep4A6PNamRYHulPwl0u_XZttJCtpTqLxoWmMw7JHr-LN8mYyvo8LkH0zaG40W61CY1usiJMbI2Y5SnL4-adGmOQyb8_q1AdiwQG9HHKwIFcy7rYKbVaasm5nCcQCy-zsg
ENV PIC_WISH_API_KEY=wxutlce6q98ctpqmi
ENV PICSART_API_BASE_URL=https://api.picsart.io/tools/1.0/upscale/ultra
ENV PICSART_API_REMOVE_BG=https://api.picsart.io/tools/1.0/removebg
ENV PIC_WISH_API=https://techhk.aoscdn.com/api/tasks/visual/
ENV UPLOAD_DIR=uploads
ENV DEVELOPMENT=https://picassopix.com/version-test/api/1.1/wf/
ENV PRODUCTION=https://picassopix.com/api/1.1/wf/
ENV MODE=development
ENV BUBBLE_API_KEY=de2c0a30c3ba5b4dc0fa1a636366d998
ENV BUBBLE_URL=https://picassopix.com/version-test/api/1.1/wf/

# Command to run the application
CMD ["node", "dist/src/main"]
