package com.example.stockdashboard.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.http.ResponseEntity;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.ArrayList;
import java.util.HashMap; // Added for Phase 1
import java.util.Iterator;
import java.util.List;
import java.util.Map; // Added for Phase 1

@Service
public class AlphaVantageService {

    private final RestTemplate restTemplate;

    @Value("${alphavantage.api.key}")
    private String apiKey;

    @Value("${alphavantage.api.url}")
    private String apiUrl;

    public AlphaVantageService(RestTemplate restTemplate) {
        this.restTemplate = restTemplate;
    }

    public Map<String, Object> getDailyData(String symbol) {
        String url = String.format("%s?function=TIME_SERIES_DAILY&symbol=%s&apikey=%s", apiUrl, symbol, apiKey);

        try {
            ResponseEntity<String> response = restTemplate.getForEntity(url, String.class);
            String responseBody = response.getBody();

            ObjectMapper mapper = new ObjectMapper();
            JsonNode rootNode = mapper.readTree(responseBody);
            JsonNode timeSeriesNode = rootNode.path("Time Series (Daily)");

            Map<String, Object> result = new HashMap<>();
            List<Map<String, Object>> chartData = new ArrayList<>();
            List<Double> simplePrices = new ArrayList<>(); // Keep for PredictionService

            if (timeSeriesNode.isObject()) {
                Iterator<Map.Entry<String, JsonNode>> fields = timeSeriesNode.fields();
                boolean first = true;
                double latestClose = 0.0;
                double previousClose = 0.0;

                while (fields.hasNext()) {
                    Map.Entry<String, JsonNode> entry = fields.next();
                    String dateStr = entry.getKey();
                    JsonNode dailyData = entry.getValue();

                    double open = dailyData.path("1. open").asDouble();
                    double high = dailyData.path("2. high").asDouble();
                    double low = dailyData.path("3. low").asDouble();
                    double close = dailyData.path("4. close").asDouble();
                    long volume = dailyData.path("5. volume").asLong();

                    simplePrices.add(close);

                    Map<String, Object> candle = new HashMap<>();
                    candle.put("time", dateStr); // TradingView uses 'time' (YYYY-MM-DD)
                    candle.put("open", open);
                    candle.put("high", high);
                    candle.put("low", low);
                    candle.put("close", close);
                    candle.put("value", volume); // Volume value

                    // Add color for histogram based on daily gain/loss
                    if (close >= open) {
                        candle.put("color", "rgba(0, 229, 255, 0.5)"); // Cyan up
                    } else {
                        candle.put("color", "rgba(255, 107, 107, 0.5)"); // Red down
                    }

                    chartData.add(candle);

                    if (first) {
                        result.put("open", dailyData.path("1. open").asText());
                        result.put("high", dailyData.path("2. high").asText());
                        result.put("volume", dailyData.path("5. volume").asText());
                        result.put("currentPrice", close);
                        latestClose = close;
                        first = false;
                    } else if (previousClose == 0.0) {
                        previousClose = close;
                    }
                }

                double changePercent = 0.0;
                if (previousClose != 0.0) {
                    changePercent = ((latestClose - previousClose) / previousClose) * 100;
                }

                result.put("changePercent", Math.round(changePercent * 100.0) / 100.0);
                result.put("chartData", chartData);
                result.put("prices", simplePrices);

            } else if (rootNode.has("Information")) {
                throw new RuntimeException("API Rate Limit or Error: " + rootNode.path("Information").asText());
            } else if (rootNode.has("Error Message")) {
                throw new RuntimeException("API Error: " + rootNode.path("Error Message").asText());
            }

            return result;
        } catch (Exception e) {
            throw new RuntimeException("Failed to fetch or parse data from Alpha Vantage", e);
        }
    }

    // --- PHASE 1: NEWS & SENTIMENT METHOD ADDED BELOW ---
    public List<Map<String, String>> getStockNews(String symbol) {
        // This calls the special 'NEWS_SENTIMENT' function from Alpha Vantage
        String url = String.format("%s?function=NEWS_SENTIMENT&tickers=%s&apikey=%s", apiUrl, symbol, apiKey);
        List<Map<String, String>> newsList = new ArrayList<>();

        try {
            String response = restTemplate.getForObject(url, String.class);
            ObjectMapper mapper = new ObjectMapper();
            JsonNode rootNode = mapper.readTree(response);

            if (rootNode.has("Information") || rootNode.has("Note") || !rootNode.has("feed")) {
                return new ArrayList<>();
            }

            JsonNode feed = rootNode.path("feed");

            // We only take the top 3 most recent news stories to keep the UI clean
            if (feed.isArray()) {
                for (int i = 0; i < Math.min(feed.size(), 3); i++) {
                    JsonNode item = feed.get(i);
                    Map<String, String> story = new HashMap<>();
                    story.put("title", item.path("title").asText());
                    story.put("sentiment", item.path("overall_sentiment_label").asText());
                    story.put("url", item.path("url").asText());
                    newsList.add(story);
                }
            }
        } catch (Exception e) {
            System.err.println("News fetch failed: " + e.getMessage());
        }
        return newsList;
    }
}