package com.ruchi.lifeos.revisits;

import io.swagger.v3.oas.annotations.Operation;
import java.util.List;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/revisits")
@CrossOrigin(origins = "*")
public class RevisitItemController {
    private final RevisitItemService service;

    public RevisitItemController(RevisitItemService service) {
        this.service = service;
    }

    @GetMapping
    @Operation(summary = "List active and completed revisit items")
    public List<RevisitItem> getAll() {
        return service.getActiveItems();
    }

    @PutMapping("/{id}/complete")
    @Operation(summary = "Mark a revisit item complete")
    public RevisitItem markDone(@PathVariable Long id) {
        return service.markDone(id);
    }
}
