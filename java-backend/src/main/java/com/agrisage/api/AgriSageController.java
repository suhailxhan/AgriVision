package com.agrisage.api;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * Companion Spring Boot 3 REST controller backed by parameterized MySQL queries.
 * Configure authentication (e.g., Spring Security + JWT or Firebase Admin verifyIdToken)
 * before exposing this service publicly.
 */
@RestController
@RequestMapping("/api")
public class AgriSageController {

  private final JdbcTemplate jdbc;

  public AgriSageController(JdbcTemplate jdbc) {
    this.jdbc = jdbc;
  }

  @GetMapping("/health")
  public Map<String, Object> health() {
    return Map.of("status", "ok", "stack", "java-spring-boot-mysql", "time", Instant.now().toString());
  }

  @GetMapping("/demo-accounts")
  public List<Map<String, Object>> listDemoAccounts() {
    return jdbc.queryForList(
      "SELECT u.id, u.display_name AS displayName, u.email, u.role, f.name AS farmName, f.region " +
      "FROM users u LEFT JOIN farms f ON f.owner_id = u.id ORDER BY u.id"
    );
  }

  @GetMapping("/pesticides")
  public List<Map<String, Object>> listPesticides(@RequestParam(required = false) String search) {
    if (search != null && !search.isBlank()) {
      String pattern = "%" + search.trim().toLowerCase() + "%";
      return jdbc.queryForList(
        "SELECT * FROM pesticides WHERE LOWER(name) LIKE ? OR LOWER(active_ingredient) LIKE ? ORDER BY name",
        pattern, pattern
      );
    }
    return jdbc.queryForList("SELECT * FROM pesticides ORDER BY name");
  }

  @GetMapping("/organic-practices")
  public List<Map<String, Object>> listOrganicPractices() {
    return jdbc.queryForList("SELECT * FROM organic_practices ORDER BY id");
  }

  @GetMapping("/articles")
  public List<Map<String, Object>> listArticles() {
    return jdbc.queryForList("SELECT * FROM articles ORDER BY published_date DESC");
  }

  @GetMapping("/farms/{ownerId}")
  public ResponseEntity<?> getFarm(@PathVariable String ownerId) {
    List<Map<String, Object>> rows = jdbc.queryForList(
      "SELECT * FROM farms WHERE owner_id = ?", ownerId
    );
    if (rows.isEmpty()) {
      return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Farm not found"));
    }
    List<Map<String, Object>> crops = jdbc.queryForList(
      "SELECT crop_name AS cropName, stage, area_allocated AS areaAllocated FROM farm_crops WHERE farm_id = ?",
      rows.get(0).get("id")
    );
    return ResponseEntity.ok(Map.of("farm", rows.get(0), "crops", crops));
  }

  @PutMapping("/farms/{ownerId}")
  public ResponseEntity<?> updateFarm(@PathVariable String ownerId, @RequestBody Map<String, Object> body) {
    String name = String.valueOf(body.getOrDefault("name", "")).trim();
    String region = String.valueOf(body.getOrDefault("region", "")).trim();
    String sizeValue = String.valueOf(body.getOrDefault("size", "0")).trim();
    String sizeUnit = "hectares".equals(body.get("sizeUnit")) ? "hectares" : "acres";
    String soilType = String.valueOf(body.getOrDefault("soilType", "Loamy Silt")).trim();
    String language = String.valueOf(body.getOrDefault("language", "English")).trim();
    boolean notifications = Boolean.TRUE.equals(body.get("notificationsEnabled"));

    if (name.isEmpty() || region.isEmpty()) {
      return ResponseEntity.badRequest().body(Map.of("error", "Farm name and region are required."));
    }

    int updated = jdbc.update(
      "UPDATE farms SET name = ?, region = ?, size_value = ?, size_unit = ?, soil_type = ?, language = ?, notifications_enabled = ? WHERE owner_id = ?",
      name, region, sizeValue, sizeUnit, soilType, language, notifications, ownerId
    );
    if (updated == 0) {
      return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Farm not found"));
    }
    return ResponseEntity.ok(Map.of("updated", true));
  }

  @GetMapping("/advisories")
  public List<Map<String, Object>> listAdvisories(@RequestParam String ownerId) {
    return jdbc.queryForList(
      "SELECT * FROM advisories WHERE owner_id = ? ORDER BY created_at DESC", ownerId
    );
  }

  @PostMapping("/advisories")
  public ResponseEntity<?> createAdvisory(@RequestBody Map<String, Object> body) {
    String ownerId = String.valueOf(body.getOrDefault("ownerId", "")).trim();
    String crop = String.valueOf(body.getOrDefault("crop", "")).trim();
    String symptoms = String.valueOf(body.getOrDefault("symptoms", "")).trim();
    if (ownerId.isEmpty() || crop.isEmpty() || symptoms.length() < 3) {
      return ResponseEntity.badRequest().body(Map.of("error", "ownerId, crop, and symptoms are required."));
    }

    String id = "adv-" + UUID.randomUUID().toString().substring(0, 12);
    String summary = "Initial assessment for " + crop + ": inspect affected foliage and prioritize IPM checks.";
    jdbc.update(
      "INSERT INTO advisories (id, owner_id, crop, stage, symptoms, region, notes, summary, possible_causes_json, non_chemical_steps_json, pesticide_options_json, safety_reminder, source_metadata, status) " +
      "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'open')",
      id, ownerId, crop,
      String.valueOf(body.getOrDefault("stage", "")),
      symptoms,
      String.valueOf(body.getOrDefault("region", "")),
      String.valueOf(body.getOrDefault("notes", "")),
      summary,
      "[\"Fungal stress\",\"Pest pressure\",\"Moisture imbalance\"]",
      "[\"Prune damaged lower foliage\",\"Switch to drip irrigation\",\"Inspect undersides of leaves\"]",
      "[]",
      "Always read and follow the product label and consult a qualified local agricultural extension officer.",
      "AgriSage Java/MySQL Backend"
    );
    return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("id", id, "status", "open"));
  }

  @DeleteMapping("/advisories/{id}")
  public ResponseEntity<?> deleteAdvisory(@PathVariable String id, @RequestParam String ownerId) {
    int deleted = jdbc.update("DELETE FROM advisories WHERE id = ? AND owner_id = ?", id, ownerId);
    if (deleted == 0) {
      return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Advisory not found"));
    }
    return ResponseEntity.ok(Map.of("deleted", true));
  }

  @PostMapping("/feedback")
  public ResponseEntity<?> submitFeedback(@RequestBody Map<String, Object> body) {
    String ownerId = String.valueOf(body.getOrDefault("ownerId", "")).trim();
    String targetType = String.valueOf(body.getOrDefault("targetType", "general")).trim();
    String targetId = String.valueOf(body.getOrDefault("targetId", "general")).trim();
    String message = String.valueOf(body.getOrDefault("message", "")).trim();
    if (ownerId.isEmpty() || message.length() < 5) {
      return ResponseEntity.badRequest().body(Map.of("error", "ownerId and message (min 5 chars) are required."));
    }

    String id = "fb-" + UUID.randomUUID().toString().substring(0, 12);
    jdbc.update(
      "INSERT INTO feedback_reports (id, owner_id, target_type, target_id, message, status) VALUES (?, ?, ?, ?, ?, 'submitted')",
      id, ownerId, targetType, targetId, message
    );
    return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("id", id, "status", "submitted"));
  }
}
