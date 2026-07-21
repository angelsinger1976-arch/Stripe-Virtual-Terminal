# Use an official Node.js runtime as a parent image
FROM node:18-alpine

# Set the working directory in the container
WORKDIR /app

# Copy package.json and package-lock.json to the working directory
COPY package*.json ./

# Install any needed packages
# In production, you would use `npm ci` for faster, more reliable builds
RUN npm install

# Copy the rest of the application's source code from the host to the container
COPY . .

# Make port 3001 available to the world outside this container
EXPOSE 3001

# Run the app when the container launches
# The 'dev' script will use nodemon for auto-reloading in development
CMD ["npm", "run", "dev"]
