# Use a supported JDK base image
FROM eclipse-temurin:17-jdk

# Set the working directory
WORKDIR /app

# Copy the server source code
COPY . .

# Compile the Java application
RUN javac com/cinebook/*.java

# Run the server
# The port is handled dynamically by Render via the PORT env var
CMD ["java", "com.cinebook.CineServer"]
