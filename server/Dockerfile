# Use a lightweight OpenJDK base image
FROM openjdk:17-jdk-slim

# Set the working directory
WORKDIR /app

# Copy the server source code
COPY . .

# Compile the Java application
RUN javac com/cinebook/*.java

# Run the server
# The port is handled dynamically by Render via the PORT env var
CMD ["java", "com.cinebook.CineServer"]
