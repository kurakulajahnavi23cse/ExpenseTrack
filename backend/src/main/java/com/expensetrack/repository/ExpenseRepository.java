package com.expensetrack.repository;

import com.expensetrack.model.Expense;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public interface ExpenseRepository extends JpaRepository<Expense, Long> {

    /** Newest first. */
    List<Expense> findAllByOrderByExpenseDateDescIdDesc();

    /** Sum of every expense (null when the table is empty). */
    @Query("select sum(e.amount) from Expense e")
    BigDecimal sumAll();

    /** Sum of expenses between two dates, inclusive (null when none). */
    @Query("select sum(e.amount) from Expense e where e.expenseDate between :start and :end")
    BigDecimal sumBetween(@Param("start") LocalDate start, @Param("end") LocalDate end);

    /** One row per category: [Category, total]. */
    @Query("select e.category, sum(e.amount) from Expense e group by e.category")
    List<Object[]> sumByCategory();

    List<Expense> findByExpenseDateBetween(LocalDate start, LocalDate end);
}
