package com.expensetrack.service;

import com.expensetrack.dto.SummaryResponse;
import com.expensetrack.dto.SummaryResponse.MonthTotal;
import com.expensetrack.exception.ExpenseNotFoundException;
import com.expensetrack.model.Category;
import com.expensetrack.model.Expense;
import com.expensetrack.repository.ExpenseRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import java.util.stream.Collectors;

@Service
public class ExpenseService {

    private static final Logger log = LoggerFactory.getLogger(ExpenseService.class);

    private final ExpenseRepository repository;

    public ExpenseService(ExpenseRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<Expense> findAll() {
        return repository.findAllByOrderByExpenseDateDescIdDesc();
    }

    @Transactional(readOnly = true)
    public Expense findById(Long id) {
        return repository.findById(id).orElseThrow(() -> new ExpenseNotFoundException(id));
    }

    @Transactional
    public Expense create(Expense expense) {
        expense.setId(null); // never let the client choose the id
        Expense saved = repository.save(expense);
        log.info("Created expense id={} title='{}' amount={}", saved.getId(), saved.getTitle(), saved.getAmount());
        return saved;
    }

    @Transactional
    public Expense update(Long id, Expense input) {
        Expense existing = findById(id);
        existing.setTitle(input.getTitle());
        existing.setAmount(input.getAmount());
        existing.setCategory(input.getCategory());
        existing.setExpenseDate(input.getExpenseDate());
        existing.setDescription(input.getDescription());
        Expense saved = repository.save(existing);
        log.info("Updated expense id={}", id);
        return saved;
    }

    @Transactional
    public void delete(Long id) {
        if (!repository.existsById(id)) {
            log.warn("Delete requested for missing expense id={}", id);
            throw new ExpenseNotFoundException(id);
        }
        repository.deleteById(id);
        log.info("Deleted expense id={}", id);
    }

    /** Totals, current-month total, per-category totals and the last 6 months. */
    @Transactional(readOnly = true)
    public SummaryResponse summary() {
        YearMonth now = YearMonth.now();

        BigDecimal total = orZero(repository.sumAll());
        BigDecimal monthTotal = orZero(repository.sumBetween(now.atDay(1), now.atEndOfMonth()));
        long count = repository.count();
        BigDecimal average = count == 0
                ? BigDecimal.ZERO
                : total.divide(BigDecimal.valueOf(count), 2, RoundingMode.HALF_UP);

        // Every category appears, even with 0, so the dashboard layout stays stable.
        Map<String, BigDecimal> byCategory = new LinkedHashMap<>();
        for (Category c : Category.values()) {
            byCategory.put(c.name(), BigDecimal.ZERO);
        }
        for (Object[] row : repository.sumByCategory()) {
            byCategory.put(((Category) row[0]).name(), orZero((BigDecimal) row[1]));
        }

        // Last 6 months including the current one, oldest first.
        YearMonth first = now.minusMonths(5);
        Map<YearMonth, BigDecimal> perMonth = new TreeMap<>();
        for (int i = 0; i < 6; i++) {
            perMonth.put(first.plusMonths(i), BigDecimal.ZERO);
        }
        LocalDate from = first.atDay(1);
        LocalDate to = now.atEndOfMonth();
        for (Expense e : repository.findByExpenseDateBetween(from, to)) {
            perMonth.merge(YearMonth.from(e.getExpenseDate()), e.getAmount(), BigDecimal::add);
        }
        List<MonthTotal> monthly = perMonth.entrySet().stream()
                .map(en -> new MonthTotal(en.getKey().toString(), en.getValue()))
                .collect(Collectors.toList());

        return new SummaryResponse(total, monthTotal, now.toString(), count, average, byCategory, monthly);
    }

    private static BigDecimal orZero(BigDecimal value) {
        return value == null ? BigDecimal.ZERO : value;
    }
}
