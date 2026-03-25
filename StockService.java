// src/main/java/com/example/stockdashboard/service/StockService.java
package com.example.stockdashboard.service;

import org.springframework.stereotype.Service;
import java.util.*;

@Service
public class StockService {
    // This is your Predefined Registry
    public List<Map<String, Object>> getPredefinedStocks() {
        List<Map<String, Object>> stocks = new ArrayList<>();

        stocks.add(createStock("RELIANCE", "Reliance Industries", 2950.0, "Telecom"));
        stocks.add(createStock("TCS", "Tata Consultancy", 3910.0, "IT"));
        stocks.add(createStock("AAPL", "Apple Inc.", 15450.0, "Tech"));
        stocks.add(createStock("TSLA", "Tesla", 14800.0, "Auto"));

        return stocks;
    }

    private Map<String, Object> createStock(String sym, String name, double base, String sector) {
        Map<String, Object> map = new HashMap<>();
        map.put("symbol", sym);
        map.put("name", name);
        map.put("basePrice", base);
        map.put("sector", sector);
        return map;
    }
}