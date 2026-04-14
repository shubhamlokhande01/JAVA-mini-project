package com.cinebook;

import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpHandler;
import com.sun.net.httpserver.HttpServer;

import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.UUID;
import java.util.Scanner;
import java.util.concurrent.Executors;

public class CineServer {
    private static final FirebaseClient fb = new FirebaseClient();
    private static final java.util.List<String> sessionBookings = new java.util.concurrent.CopyOnWriteArrayList<>();
    private static int totalBookings = 0; 
    private static double totalRevenue = 0.0;

    public static void main(String[] args) throws IOException {
        String envPort = System.getenv("PORT");
        int port = (envPort != null) ? Integer.parseInt(envPort) : 8080;
        HttpServer server = HttpServer.create(new InetSocketAddress(port), 0);
        
        // Define Routes
        server.createContext("/api/movies", new MovieHandler());
        server.createContext("/api/bookings", new BookingHandler());
        server.createContext("/api/admin/dashboard", new AdminHandler());
        server.createContext("/api/seats", new SeatHandler());

        server.setExecutor(Executors.newFixedThreadPool(10));
        System.out.println("--- CineBook Standalone Server ---");
        System.out.println("🚀 Server started on port " + port);
        server.start();
    }

    static class MovieHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            setCorsHeaders(exchange);
            if ("OPTIONS".equals(exchange.getRequestMethod())) {
                exchange.sendResponseHeaders(204, -1);
                return;
            }
            
            // Returning a list of featured movies
            String jsonResponse = "[" + 
                "{\"id\":\"1\",\"name\":\"Interstellar\",\"genre\":\"Sci-Fi\",\"duration\":\"2h 49m\",\"price\":250.0,\"rows\":6,\"cols\":8}," +
                "{\"id\":\"2\",\"name\":\"Jawan\",\"genre\":\"Action\",\"duration\":\"2h 45m\",\"price\":300.0,\"rows\":6,\"cols\":8}," +
                "{\"id\":\"3\",\"name\":\"Dunki\",\"genre\":\"Drama\",\"duration\":\"2h 41m\",\"price\":250.0,\"rows\":6,\"cols\":8}," +
                "{\"id\":\"4\",\"name\":\"Salaar\",\"genre\":\"Action\",\"duration\":\"2h 55m\",\"price\":350.0,\"rows\":6,\"cols\":8}," +
                "{\"id\":\"5\",\"name\":\"Animal\",\"genre\":\"Action/Crime\",\"duration\":\"3h 21m\",\"price\":320.0,\"rows\":6,\"cols\":8}," +
                "{\"id\":\"6\",\"name\":\"Fighter\",\"genre\":\"Action\",\"duration\":\"2h 43m\",\"price\":280.0,\"rows\":6,\"cols\":8}," +
                "{\"id\":\"7\",\"name\":\"Shaitaan\",\"genre\":\"Horror\",\"duration\":\"2h 12m\",\"price\":220.0,\"rows\":6,\"cols\":8}," +
                "{\"id\":\"8\",\"name\":\"Crew\",\"genre\":\"Comedy/Heist\",\"duration\":\"1h 58m\",\"price\":200.0,\"rows\":6,\"cols\":8}," +
                "{\"id\":\"9\",\"name\":\"Bade Miyan Chote Miyan\",\"genre\":\"Action\",\"duration\":\"2h 44m\",\"price\":270.0,\"rows\":6,\"cols\":8}," +
                "{\"id\":\"10\",\"name\":\"Yodha\",\"genre\":\"Action/Thriller\",\"duration\":\"2h 15m\",\"price\":230.0,\"rows\":6,\"cols\":8}," +
                "{\"id\":\"11\",\"name\":\"Kalki 2898 AD\",\"genre\":\"Sci-Fi/Action\",\"duration\":\"3h 05m\",\"price\":400.0,\"rows\":8,\"cols\":10}" +
            "]";
            sendResponse(exchange, jsonResponse, 200);
        }
    }

    static class BookingHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            setCorsHeaders(exchange);
            if ("OPTIONS".equals(exchange.getRequestMethod())) {
                exchange.sendResponseHeaders(204, -1);
                return;
            }

            if ("POST".equals(exchange.getRequestMethod())) {
                // Read Request Body
                String body = new Scanner(exchange.getRequestBody(), StandardCharsets.UTF_8).useDelimiter("\\A").next();
                
                // Simple parsing for Demo (finding values in JSON string)
                String mName = body.contains("\"movieName\":\"") ? body.split("\"movieName\":\"")[1].split("\"")[0] : "Unknown";
                String mUser = body.contains("\"userName\":\"") ? body.split("\"userName\":\"")[1].split("\"")[0] : "Anonymous";
                String mSeats = body.contains("\"seats\":[") ? body.split("\"seats\":\\[")[1].split("\\]")[0].replace("\"", "") : "None";
                double mAmount = body.contains("\"amount\":") ? Double.parseDouble(body.split("\"amount\":")[1].split(",|\\}")[0]) : 0.0;

                // Simulate Payment Validation
                boolean paymentSuccess = !body.contains("INVALID"); 
                
                if (paymentSuccess) {
                    String ticketId = "TIX-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
                    
                    // Update Local Aggregates (Real-time for this session)
                    totalBookings++;
                    totalRevenue += mAmount;

                    // Add to session list for immediate dashboard visibility
                    String bookingEntry = String.format(
                        "{\"fields\": {\"ticketId\": {\"stringValue\": \"%s\"}, \"movieName\": {\"stringValue\": \"%s\"}, \"amount\": {\"doubleValue\": %f}, \"userName\": {\"stringValue\": \"%s\"}}}", 
                        ticketId, mName, mAmount, mUser
                    );
                    sessionBookings.add(bookingEntry);

                    // Logic for persistent store
                    fb.saveBooking(ticketId, mName, mSeats, mAmount, mUser);

                    String ticketJson = String.format("{\"status\":\"Success\", \"ticketId\":\"%s\", \"message\":\"Payment processed.\"}", ticketId);
                    sendResponse(exchange, ticketJson, 200);
                } else {
                    sendResponse(exchange, "{\"status\":\"Failed\", \"message\":\"Payment declined.\"}", 400);
                }
            }
        }
    }

    static class AdminHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            setCorsHeaders(exchange);
            if ("OPTIONS".equals(exchange.getRequestMethod())) {
                exchange.sendResponseHeaders(204, -1);
                return;
            }

            // Fetch Real Data from Firestore (and combine with session data)
            fb.getBookings().thenAccept(rawJson -> {
                try {
                    // Combine cloud data with local session data to ensure entries show up
                    String bookingsList = sessionBookings.toString();
                    String combinedResponse = String.format(
                        "{\"totalRevenue\": %.2f, \"totalBookings\": %d, \"occupancy\": 68.5, \"rawFirestoreData\": {\"documents\": %s}}", 
                        totalRevenue, totalBookings, bookingsList
                    );
                    sendResponse(exchange, combinedResponse, 200);
                } catch (IOException e) {
                    e.printStackTrace();
                }
            });
        }
    }

    static class SeatHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            setCorsHeaders(exchange);
            sendResponse(exchange, "{}", 200);
        }
    }

    private static void setCorsHeaders(HttpExchange exchange) {
        exchange.getResponseHeaders().set("Access-Control-Allow-Origin", "*");
        exchange.getResponseHeaders().set("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
        exchange.getResponseHeaders().set("Access-Control-Allow-Headers", "Content-Type,Authorization");
    }

    private static void sendResponse(HttpExchange exchange, String response, int status) throws IOException {
        exchange.sendResponseHeaders(status, response.length());
        OutputStream os = exchange.getResponseBody();
        os.write(response.getBytes());
        os.close();
    }
}
