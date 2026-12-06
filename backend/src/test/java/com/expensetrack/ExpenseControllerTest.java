package com.expensetrack;

import com.expensetrack.repository.ExpenseRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDate;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class ExpenseControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ExpenseRepository repository;

    @BeforeEach
    void cleanDatabase() {
        repository.deleteAll();
    }

    private String json(String title, String amount, String category, LocalDate date) {
        return """
                {"title":"%s","amount":%s,"category":"%s","date":"%s","description":"test"}
                """.formatted(title, amount, category, date);
    }

    @Test
    void createsAndListsExpenses() throws Exception {
        mockMvc.perform(post("/api/expenses")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json("Lunch", "120.50", "Food", LocalDate.now())))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNumber())
                .andExpect(jsonPath("$.title").value("Lunch"))
                .andExpect(jsonPath("$.category").value("Food"));

        mockMvc.perform(get("/api/expenses"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)));
    }

    @Test
    void rejectsInvalidExpense() throws Exception {
        mockMvc.perform(post("/api/expenses")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json("", "-5", "Food", LocalDate.now())))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").exists());
    }

    @Test
    void rejectsUnknownCategory() throws Exception {
        mockMvc.perform(post("/api/expenses")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json("Gym", "500", "Gaming", LocalDate.now())))
                .andExpect(status().isBadRequest());
    }

    @Test
    void updatesAndDeletesExpense() throws Exception {
        String created = mockMvc.perform(post("/api/expenses")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json("Bus pass", "300", "Travel", LocalDate.now())))
                .andReturn().getResponse().getContentAsString();
        String id = created.replaceAll("(?s).*\"id\":(\\d+).*", "$1");

        mockMvc.perform(put("/api/expenses/" + id)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json("Metro pass", "350", "Travel", LocalDate.now())))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("Metro pass"));

        mockMvc.perform(delete("/api/expenses/" + id)).andExpect(status().isNoContent());
        mockMvc.perform(get("/api/expenses/" + id)).andExpect(status().isNotFound());
    }

    @Test
    void summaryCalculatesTotalsAndCategories() throws Exception {
        mockMvc.perform(post("/api/expenses").contentType(MediaType.APPLICATION_JSON)
                .content(json("Pizza", "200", "Food", LocalDate.now())));
        mockMvc.perform(post("/api/expenses").contentType(MediaType.APPLICATION_JSON)
                .content(json("Books", "800", "Education", LocalDate.now())));

        mockMvc.perform(get("/api/expenses/summary"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalExpense").value(1000.0))
                .andExpect(jsonPath("$.monthlyExpense").value(1000.0))
                .andExpect(jsonPath("$.expenseCount").value(2))
                .andExpect(jsonPath("$.byCategory.Food").value(200.0))
                .andExpect(jsonPath("$.byCategory.Education").value(800.0))
                .andExpect(jsonPath("$.monthly", hasSize(6)));
    }
}
