package com.example.stockdashboard.controller;

import com.example.stockdashboard.service.AlphaVantageService;
import com.example.stockdashboard.service.PredictionService;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/stock")
@CrossOrigin(origins = "*") // Allows your HTML/JS to talk to the Java backend
public class StockController {

    private final AlphaVantageService alphaService;
    private final PredictionService predictService;

    public StockController(AlphaVantageService alphaService, PredictionService predictService) {
        this.alphaService = alphaService;
        this.predictService = predictService;
    }

    @GetMapping("/{symbol}")
    public Map<String, Object> getData(@PathVariable("symbol") String symbol) {
        // 1. Fetch the daily data (prices + open/high/volume/change)
        Map<String, Object> dailyData = alphaService.getDailyData(symbol);

        @SuppressWarnings("unchecked")
        List<Double> prices = (List<Double>) dailyData.get("prices");

        // 2. Run the AI "Brain" logic (Bullish/Bearish)
        String signal = predictService.calculateSignal(prices);

        // 3. Fetch the news headlines and sentiment scores
        List<Map<String, String>> news = alphaService.getStockNews(symbol);

        // 4. Wrap it all up into one response for app.js
        Map<String, Object> response = new HashMap<>(dailyData);
        response.put("symbol", symbol);
        response.put("prediction", signal);
        response.put("news", news);

        return response;
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, String>> handleExceptions(Exception e) {
        Map<String, String> response = new HashMap<>();
        response.put("error", e.getMessage() != null ? e.getMessage() : "Unknown API Error");
        return ResponseEntity.status(400).body(response);
    }
}
