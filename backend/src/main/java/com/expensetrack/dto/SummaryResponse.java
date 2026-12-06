package com.expensetrack.dto;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

/** Everything the dashboard needs, in one response. */
public record SummaryResponse(
        BigDecimal totalExpense,
        BigDecimal monthlyExpense,
        String month,
        long expenseCount,
        BigDecimal averageExpense,
        Map<String, BigDecimal> byCategory,
        List<MonthTotal> monthly) {

    /** Total for one month, month written as yyyy-MM. */
    public record MonthTotal(String month, BigDecimal total) { }
}
