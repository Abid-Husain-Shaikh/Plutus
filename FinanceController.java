package com.example.stockdashboard.controller;

import com.example.stockdashboard.service.FinanceService;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/finance")
@CrossOrigin(origins = "*")
public class FinanceController {

    private final FinanceService financeService;

    public FinanceController(FinanceService financeService) {
        this.financeService = financeService;
    }

    @GetMapping("/currency")
    public ResponseEntity<Map<String, Object>> getExchangeRate(
            @RequestParam(defaultValue = "USD") String from,
            @RequestParam(defaultValue = "EUR") String to) {
        return ResponseEntity.ok(financeService.getExchangeRate(from, to));
    }

    @GetMapping("/ipo")
    public ResponseEntity<List<Map<String, String>>> getIPOs() {
        return ResponseEntity.ok(financeService.getUpcomingIPOs());
    }

    @PostMapping("/calculator/compound")
    public ResponseEntity<Map<String, Object>> calculateCompound(
            @RequestBody Map<String, Object> request) {
        
        double principal = Double.parseDouble(request.getOrDefault("principal", "1000").toString());
        double rate = Double.parseDouble(request.getOrDefault("rate", "5").toString());
        int years = Integer.parseInt(request.getOrDefault("years", "10").toString());
        int frequency = Integer.parseInt(request.getOrDefault("frequency", "12").toString());

        return ResponseEntity.ok(financeService.calculateCompoundInterest(principal, rate, years, frequency));
    }
}
