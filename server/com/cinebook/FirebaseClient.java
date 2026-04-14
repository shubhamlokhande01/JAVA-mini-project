package com.cinebook;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.concurrent.CompletableFuture;

public class FirebaseClient {
    private static final String PROJECT_ID = "mini-java"; 
    private static final String API_KEY = "AIzaSyBh-xDXegbT5VMgwhE1jUwTdRUcfPJKyaw";
    private static final String BASE_URL = "https://firestore.googleapis.com/v1/projects/" + PROJECT_ID + "/databases/(default)/documents/";
    private static final String AUTH_PARAM = "?key=" + API_KEY;
    
    private final HttpClient client;

    public FirebaseClient() {
        this.client = HttpClient.newHttpClient();
    }

    public void saveBooking(String ticketId, String movieName, String seats, double amount, String userName) {
        String json = String.format("{\"fields\": {" +
                    "\"ticketId\": {\"stringValue\": \"%s\"}," +
                    "\"movieName\": {\"stringValue\": \"%s\"}," +
                    "\"userName\": {\"stringValue\": \"%s\"}," +
                    "\"seats\": {\"stringValue\": \"%s\"}," +
                    "\"amount\": {\"doubleValue\": %f}," +
                    "\"timestamp\": {\"timestampValue\": \"2026-04-14T20:21:00Z\"}" + 
                    "}}", ticketId, movieName, userName, seats, amount);

        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(BASE_URL + "bookings" + AUTH_PARAM))
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(json))
                .build();

        client.sendAsync(request, HttpResponse.BodyHandlers.ofString())
                .thenAccept(res -> {
                    System.out.println("Firestore Response Code: " + res.statusCode());
                    if (res.statusCode() >= 400) {
                        System.err.println("Firestore Error Body: " + res.body());
                    }
                });
    }

    public CompletableFuture<String> getBookings() {
        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(BASE_URL + "bookings" + AUTH_PARAM))
                .GET()
                .build();

        return client.sendAsync(request, HttpResponse.BodyHandlers.ofString())
                .thenApply(HttpResponse::body);
    }

    public CompletableFuture<String> getMovies() {
        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(BASE_URL + "movies" + AUTH_PARAM))
                .GET()
                .build();

        return client.sendAsync(request, HttpResponse.BodyHandlers.ofString())
                .thenApply(HttpResponse::body);
    }

    public CompletableFuture<String> createBooking(String jsonBody) {
        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(BASE_URL + "bookings" + AUTH_PARAM))
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(jsonBody))
                .build();

        return client.sendAsync(request, HttpResponse.BodyHandlers.ofString())
                .thenApply(HttpResponse::body);
    }
}
