package com.example.stockdashboard.service;

import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class PredictionService {

    public String calculateSignal(List<Double> prices) {
        if (prices == null || prices.size() < 2) return "NEUTRAL (Not enough data)";

        // Get the average of the last 7 prices
        double sum = 0;
        for (Double p : prices) sum += p;
        double average = sum / prices.size();

        // Compare today's price to the average
        double latestPrice = prices.get(0);

        if (latestPrice > average) {
            return "BULLISH (Price is above average - Buy Signal)";
        } else {
            return "BEARISH (Price is below average - Sell Signal)";
        }
    }
}