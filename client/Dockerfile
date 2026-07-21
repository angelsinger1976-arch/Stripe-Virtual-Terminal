# Use an official Node.js runtime as a parent image
FROM node:18-alpine

# Set the working directory in the container
WORKDIR /app

# Copy package.json and package-lock.json to the working directory
COPY package*.json ./

# Install any needed packages
RUN npm install

# Copy the rest of the application's source code
COPY . .

# Make port 3000 available
EXPOSE 3000

# Run the app's 'dev' script which starts the Vite dev server
CMD ["npm", "run", "dev"]
