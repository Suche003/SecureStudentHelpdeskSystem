use axum::{
    extract::{Path, State},
    http::HeaderMap,
    Json,
};

use bcrypt::{hash, verify, DEFAULT_COST};
use chrono::{Duration, Utc};
use jsonwebtoken::{encode, EncodingKey, Header};
use serde_json::json;

use crate::{
    auth::{
        get_claims_from_headers, is_admin, is_staff_or_admin, jwt_secret,
    },
    db::DbPool,
    models::{Announcement, Claims, LoginRequest, Response, Ticket, User},
};

/* =========================
   VALIDATION HELPERS
========================= */

fn is_valid_role(role: &str) -> bool {
    role == "student" || role == "support_staff"
}

fn is_valid_password(password: &str) -> bool {
    password.len() >= 8
        && password.chars().any(|c| c.is_uppercase())
        && password.chars().any(|c| c.is_lowercase())
        && password.chars().any(|c| c.is_ascii_digit())
}

fn is_valid_official_email(email: &str, role: &str) -> bool {
    match role {
        "student" => email.ends_with("@student.uni.au"),
        "support_staff" => email.ends_with("@staff.uni.au"),
        _ => false,
    }
}

fn is_blank(value: &str) -> bool {
    value.trim().is_empty()
}

fn is_valid_ticket_status(status: &str) -> bool {
    matches!(
        status,
        "Open" | "In Progress" | "Resolved" | "Closed"
    )
}

fn is_valid_priority(priority: &str) -> bool {
    matches!(priority, "Low" | "Medium" | "High")
}

/* =========================
   USERS
========================= */

pub async fn create_user(
    headers: HeaderMap,
    State(pool): State<DbPool>,
    Json(payload): Json<User>,
) -> Json<serde_json::Value> {
    let claims = match get_claims_from_headers(&headers) {
        Ok(claims) => claims,
        Err(err) => return Json(json!({ "error": err })),
    };

    if !is_admin(&claims.role) {
        return Json(json!({
            "error": "Access denied. Only admin can create users."
        }));
    }

    if is_blank(&payload.name) {
        return Json(json!({
            "error": "Name is required."
        }));
    }

    if !is_valid_role(&payload.role) {
        return Json(json!({
            "error": "Invalid role. Only student and support_staff are allowed."
        }));
    }

    if !is_valid_official_email(&payload.email, &payload.role) {
        return Json(json!({
            "error": "Invalid official email format for selected role."
        }));
    }

    if !is_valid_password(&payload.password) {
        return Json(json!({
            "error": "Password must be at least 8 characters and include uppercase, lowercase, and a number."
        }));
    }

    let hashed_password = match hash(&payload.password, DEFAULT_COST) {
        Ok(password) => password,
        Err(_) => {
            return Json(json!({
                "error": "Failed to secure password."
            }));
        }
    };

    let result = sqlx::query(
        "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)",
    )
    .bind(payload.name.trim())
    .bind(payload.email.trim())
    .bind(&hashed_password)
    .bind(&payload.role)
    .execute(&pool)
    .await;

    match result {
        Ok(_) => Json(json!({
            "message": "User created successfully"
        })),
        Err(_) => Json(json!({
            "error": "Email already exists or database error."
        })),
    }
}

pub async fn get_users(
    headers: HeaderMap,
    State(pool): State<DbPool>,
) -> Json<serde_json::Value> {
    let claims = match get_claims_from_headers(&headers) {
        Ok(claims) => claims,
        Err(err) => return Json(json!({ "error": err })),
    };

    if !is_admin(&claims.role) {
        return Json(json!({
            "error": "Access denied. Only admin can view users."
        }));
    }

    let users = sqlx::query_as::<_, (i64, String, String, String)>(
        "SELECT id, name, email, role FROM users",
    )
    .fetch_all(&pool)
    .await
    .unwrap();

    Json(json!(users))
}

pub async fn update_user(
    headers: HeaderMap,
    Path(id): Path<i64>,
    State(pool): State<DbPool>,
    Json(payload): Json<User>,
) -> Json<serde_json::Value> {
    let claims = match get_claims_from_headers(&headers) {
        Ok(claims) => claims,
        Err(err) => return Json(json!({ "error": err })),
    };

    if !is_admin(&claims.role) {
        return Json(json!({
            "error": "Access denied. Only admin can update users."
        }));
    }

    if is_blank(&payload.name) {
        return Json(json!({
            "error": "Name is required."
        }));
    }

    if !is_valid_role(&payload.role) {
        return Json(json!({
            "error": "Invalid role."
        }));
    }

    if !is_valid_official_email(&payload.email, &payload.role) {
        return Json(json!({
            "error": "Invalid official email format for selected role."
        }));
    }

    let result = sqlx::query(
        "UPDATE users SET name = ?, email = ?, role = ? WHERE id = ?",
    )
    .bind(payload.name.trim())
    .bind(payload.email.trim())
    .bind(&payload.role)
    .bind(id)
    .execute(&pool)
    .await;

    match result {
        Ok(_) => Json(json!({
            "message": "User updated successfully"
        })),
        Err(err) => Json(json!({
            "error": err.to_string()
        })),
    }
}

pub async fn delete_user(
    headers: HeaderMap,
    Path(id): Path<i64>,
    State(pool): State<DbPool>,
) -> Json<serde_json::Value> {
    let claims = match get_claims_from_headers(&headers) {
        Ok(claims) => claims,
        Err(err) => return Json(json!({ "error": err })),
    };

    if !is_admin(&claims.role) {
        return Json(json!({
            "error": "Access denied. Only admin can delete users."
        }));
    }

    let result = sqlx::query("DELETE FROM users WHERE id = ?")
        .bind(id)
        .execute(&pool)
        .await;

    match result {
        Ok(_) => Json(json!({
            "message": "User deleted successfully"
        })),
        Err(err) => Json(json!({
            "error": err.to_string()
        })),
    }
}

/* =========================
   AUTH
========================= */

pub async fn login_user(
    State(pool): State<DbPool>,
    Json(payload): Json<LoginRequest>,
) -> Json<serde_json::Value> {
    if is_blank(&payload.email) || is_blank(&payload.password) {
        return Json(json!({
            "error": "Email and password are required."
        }));
    }

    let user = sqlx::query_as::<_, (i64, String, String, String, String)>(
        "SELECT id, name, email, password, role FROM users WHERE email = ?",
    )
    .bind(payload.email.trim())
    .fetch_optional(&pool)
    .await
    .unwrap();

    match user {
        Some((id, name, email, password_hash, role)) => {
            let valid_password =
                verify(&payload.password, &password_hash).unwrap();

            if valid_password {
                let expiration = Utc::now()
                    .checked_add_signed(Duration::hours(24))
                    .unwrap()
                    .timestamp() as usize;

                let claims = Claims {
                    user_id: id,
                    email: email.clone(),
                    role: role.clone(),
                    exp: expiration,
                };

                let token = encode(
                    &Header::default(),
                    &claims,
                    &EncodingKey::from_secret(jwt_secret().as_ref()),
                )
                .unwrap();

                Json(json!({
                    "message": "Login successful",
                    "token": token,
                    "user": {
                        "id": id,
                        "name": name,
                        "email": email,
                        "role": role
                    }
                }))
            } else {
                Json(json!({
                    "error": "Invalid email or password"
                }))
            }
        }
        None => Json(json!({
            "error": "Invalid email or password"
        })),
    }
}

/* =========================
   TICKETS
========================= */

pub async fn create_ticket(
    headers: HeaderMap,
    State(pool): State<DbPool>,
    Json(payload): Json<Ticket>,
) -> Json<serde_json::Value> {
    let claims = match get_claims_from_headers(&headers) {
        Ok(claims) => claims,
        Err(err) => return Json(json!({ "error": err })),
    };

    if claims.role != "student" {
        return Json(json!({
            "error": "Only students can create tickets."
        }));
    }

    if is_blank(&payload.title) {
        return Json(json!({
            "error": "Ticket title is required."
        }));
    }

    if is_blank(&payload.description) {
        return Json(json!({
            "error": "Ticket description is required."
        }));
    }

    if is_blank(&payload.category) {
        return Json(json!({
            "error": "Ticket category is required."
        }));
    }

    if !is_valid_priority(&payload.priority) {
        return Json(json!({
            "error": "Invalid priority."
        }));
    }

    let result = sqlx::query(
        "INSERT INTO tickets (title, description, category, priority, status, created_by)
         VALUES (?, ?, ?, ?, ?, ?)",
    )
    .bind(payload.title.trim())
    .bind(payload.description.trim())
    .bind(payload.category.trim())
    .bind(&payload.priority)
    .bind("Open")
    .bind(claims.user_id)
    .execute(&pool)
    .await;

    match result {
        Ok(_) => Json(json!({
            "message": "Ticket created successfully"
        })),
        Err(err) => Json(json!({
            "error": err.to_string()
        })),
    }
}

pub async fn get_tickets(
    headers: HeaderMap,
    State(pool): State<DbPool>,
) -> Json<serde_json::Value> {
    let claims = match get_claims_from_headers(&headers) {
        Ok(claims) => claims,
        Err(err) => return Json(json!({ "error": err })),
    };

    if is_staff_or_admin(&claims.role) {
        let tickets = sqlx::query_as::<_, (
            i64,
            String,
            String,
            String,
            String,
            String,
            String,
        )>(
            "
            SELECT
                tickets.id,
                tickets.title,
                tickets.description,
                tickets.category,
                tickets.priority,
                tickets.status,
                users.email
            FROM tickets
            INNER JOIN users ON tickets.created_by = users.id
            ",
        )
        .fetch_all(&pool)
        .await
        .unwrap();

        Json(json!(tickets))
    } else {
        let tickets = sqlx::query_as::<_, (
            i64,
            String,
            String,
            String,
            String,
            String,
            String,
        )>(
            "
            SELECT
                tickets.id,
                tickets.title,
                tickets.description,
                tickets.category,
                tickets.priority,
                tickets.status,
                users.email
            FROM tickets
            INNER JOIN users ON tickets.created_by = users.id
            WHERE tickets.created_by = ?
            ",
        )
        .bind(claims.user_id)
        .fetch_all(&pool)
        .await
        .unwrap();

        Json(json!(tickets))
    }
}

pub async fn update_ticket(
    headers: HeaderMap,
    Path(id): Path<i64>,
    State(pool): State<DbPool>,
    Json(payload): Json<Ticket>,
) -> Json<serde_json::Value> {
    let claims = match get_claims_from_headers(&headers) {
        Ok(claims) => claims,
        Err(err) => return Json(json!({ "error": err })),
    };

    if !is_valid_ticket_status(&payload.status) {
        return Json(json!({
            "error": "Invalid ticket status."
        }));
    }

    if is_staff_or_admin(&claims.role) {
        let result = sqlx::query(
            "UPDATE tickets SET status = ? WHERE id = ?",
        )
        .bind(&payload.status)
        .bind(id)
        .execute(&pool)
        .await;

        return match result {
            Ok(_) => Json(json!({
                "message": "Ticket status updated successfully"
            })),
            Err(err) => Json(json!({
                "error": err.to_string()
            })),
        };
    }

    if claims.role == "student" {
        let ticket = sqlx::query_as::<_, (i64,)>(
            "SELECT created_by FROM tickets WHERE id = ?",
        )
        .bind(id)
        .fetch_optional(&pool)
        .await
        .unwrap();

        let Some((created_by,)) = ticket else {
            return Json(json!({
                "error": "Ticket not found"
            }));
        };

        if created_by != claims.user_id {
            return Json(json!({
                "error": "Access denied. You can only close your own tickets."
            }));
        }

        if payload.status != "Closed" {
            return Json(json!({
                "error": "Students can only close tickets."
            }));
        }

        let result = sqlx::query(
            "UPDATE tickets SET status = ? WHERE id = ?",
        )
        .bind("Closed")
        .bind(id)
        .execute(&pool)
        .await;

        return match result {
            Ok(_) => Json(json!({
                "message": "Ticket closed successfully"
            })),
            Err(err) => Json(json!({
                "error": err.to_string()
            })),
        };
    }

    Json(json!({
        "error": "Access denied."
    }))
}

pub async fn delete_ticket(
    headers: HeaderMap,
    Path(id): Path<i64>,
    State(pool): State<DbPool>,
) -> Json<serde_json::Value> {
    let claims = match get_claims_from_headers(&headers) {
        Ok(claims) => claims,
        Err(err) => return Json(json!({ "error": err })),
    };

    if !is_staff_or_admin(&claims.role) {
        return Json(json!({
            "error": "Access denied. Only admin or support staff can delete tickets."
        }));
    }

    let result = sqlx::query("DELETE FROM tickets WHERE id = ?")
        .bind(id)
        .execute(&pool)
        .await;

    match result {
        Ok(_) => Json(json!({
            "message": "Ticket deleted successfully"
        })),
        Err(err) => Json(json!({
            "error": err.to_string()
        })),
    }
}

/* =========================
   RESPONSES
========================= */

pub async fn create_response(
    headers: HeaderMap,
    State(pool): State<DbPool>,
    Json(payload): Json<Response>,
) -> Json<serde_json::Value> {
    let claims = match get_claims_from_headers(&headers) {
        Ok(claims) => claims,
        Err(err) => return Json(json!({ "error": err })),
    };

    if is_blank(&payload.message) {
        return Json(json!({
            "error": "Response message cannot be empty."
        }));
    }

    let ticket = sqlx::query_as::<_, (i64, i64, String)>(
        "SELECT id, created_by, status FROM tickets WHERE id = ?",
    )
    .bind(payload.ticket_id)
    .fetch_optional(&pool)
    .await
    .unwrap();

    let Some((_ticket_id, created_by, status)) = ticket else {
        return Json(json!({
            "error": "Ticket not found"
        }));
    };

    if status == "Closed" || status == "Resolved" {
        return Json(json!({
            "error": "Cannot reply to a closed or resolved ticket."
        }));
    }

    if claims.role == "student" && created_by != claims.user_id {
        return Json(json!({
            "error": "Access denied. You can only reply to your own tickets."
        }));
    }

    if claims.role != "student" && !is_staff_or_admin(&claims.role) {
        return Json(json!({
            "error": "Access denied."
        }));
    }

    let current_time = Utc::now().to_rfc3339();

    let result = sqlx::query(
        "INSERT INTO responses (ticket_id, message, responded_by, responder_role, created_at)
         VALUES (?, ?, ?, ?, ?)",
    )
    .bind(payload.ticket_id)
    .bind(payload.message.trim())
    .bind(claims.user_id)
    .bind(&claims.role)
    .bind(&current_time)
    .execute(&pool)
    .await;

    match result {
        Ok(_) => Json(json!({
            "message": "Response added successfully"
        })),
        Err(err) => Json(json!({
            "error": err.to_string()
        })),
    }
}

pub async fn get_responses(
    headers: HeaderMap,
    State(pool): State<DbPool>,
) -> Json<serde_json::Value> {
    let claims = match get_claims_from_headers(&headers) {
        Ok(claims) => claims,
        Err(err) => return Json(json!({ "error": err })),
    };

    if is_staff_or_admin(&claims.role) {
        let responses = sqlx::query_as::<_, (
            i64,
            i64,
            String,
            i64,
            String,
            String,
        )>(
            "SELECT id, ticket_id, message, responded_by, responder_role, created_at FROM responses",
        )
        .fetch_all(&pool)
        .await
        .unwrap();

        Json(json!(responses))
    } else {
        let responses = sqlx::query_as::<_, (
            i64,
            i64,
            String,
            i64,
            String,
            String,
        )>(
            "
            SELECT responses.id,
                   responses.ticket_id,
                   responses.message,
                   responses.responded_by,
                   responses.responder_role,
                   responses.created_at
            FROM responses
            INNER JOIN tickets ON responses.ticket_id = tickets.id
            WHERE tickets.created_by = ?
            ",
        )
        .bind(claims.user_id)
        .fetch_all(&pool)
        .await
        .unwrap();

        Json(json!(responses))
    }
}

pub async fn update_response(
    Path(id): Path<i64>,
    State(pool): State<DbPool>,
    Json(payload): Json<Response>,
) -> Json<serde_json::Value> {
    let result = sqlx::query(
        "UPDATE responses SET ticket_id = ?, message = ?, responder_role = ? WHERE id = ?",
    )
    .bind(payload.ticket_id)
    .bind(&payload.message)
    .bind(&payload.responder_role)
    .bind(id)
    .execute(&pool)
    .await;

    match result {
        Ok(_) => Json(json!({
            "message": "Response updated successfully"
        })),
        Err(err) => Json(json!({
            "error": err.to_string()
        })),
    }
}

pub async fn delete_response(
    Path(id): Path<i64>,
    State(pool): State<DbPool>,
) -> Json<serde_json::Value> {
    let result = sqlx::query("DELETE FROM responses WHERE id = ?")
        .bind(id)
        .execute(&pool)
        .await;

    match result {
        Ok(_) => Json(json!({
            "message": "Response deleted successfully"
        })),
        Err(err) => Json(json!({
            "error": err.to_string()
        })),
    }
}

/* =========================
   ANNOUNCEMENTS
========================= */

pub async fn create_announcement(
    headers: HeaderMap,
    State(pool): State<DbPool>,
    Json(payload): Json<Announcement>,
) -> Json<serde_json::Value> {
    let claims = match get_claims_from_headers(&headers) {
        Ok(claims) => claims,
        Err(err) => return Json(json!({ "error": err })),
    };

    if !is_staff_or_admin(&claims.role) {
        return Json(json!({
            "error": "Access denied. Only admin or support staff can create announcements."
        }));
    }

    if is_blank(&payload.title) {
        return Json(json!({
            "error": "Announcement title is required."
        }));
    }

    if is_blank(&payload.content) {
        return Json(json!({
            "error": "Announcement content is required."
        }));
    }

    let current_time = Utc::now().to_rfc3339();

    let result = sqlx::query(
        "
        INSERT INTO announcements
        (title, content, status, posted_by, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, NULL)
        ",
    )
    .bind(payload.title.trim())
    .bind(payload.content.trim())
    .bind("Published")
    .bind(claims.user_id)
    .bind(&current_time)
    .execute(&pool)
    .await;

    match result {
        Ok(_) => Json(json!({
            "message": "Announcement published successfully"
        })),
        Err(err) => Json(json!({
            "error": err.to_string()
        })),
    }
}

pub async fn get_announcements(
    State(pool): State<DbPool>,
) -> Json<serde_json::Value> {
    let announcements = sqlx::query_as::<_, (
        i64,
        String,
        String,
        String,
        i64,
        String,
        Option<String>,
    )>(
        "
        SELECT id, title, content, status, posted_by, created_at, updated_at
        FROM announcements
        ",
    )
    .fetch_all(&pool)
    .await
    .unwrap();

    Json(json!(announcements))
}

pub async fn update_announcement(
    headers: HeaderMap,
    Path(id): Path<i64>,
    State(pool): State<DbPool>,
    Json(payload): Json<Announcement>,
) -> Json<serde_json::Value> {
    let claims = match get_claims_from_headers(&headers) {
        Ok(claims) => claims,
        Err(err) => return Json(json!({ "error": err })),
    };

    if !is_staff_or_admin(&claims.role) {
        return Json(json!({
            "error": "Access denied. Only admin or support staff can update announcements."
        }));
    }

    if is_blank(&payload.title) {
        return Json(json!({
            "error": "Announcement title is required."
        }));
    }

    if is_blank(&payload.content) {
        return Json(json!({
            "error": "Announcement content is required."
        }));
    }

    let updated_time = Utc::now().to_rfc3339();

    let result = sqlx::query(
        "
        UPDATE announcements
        SET title = ?, content = ?, status = ?, updated_at = ?
        WHERE id = ?
        ",
    )
    .bind(payload.title.trim())
    .bind(payload.content.trim())
    .bind("Published")
    .bind(&updated_time)
    .bind(id)
    .execute(&pool)
    .await;

    match result {
        Ok(_) => Json(json!({
            "message": "Announcement updated successfully"
        })),
        Err(err) => Json(json!({
            "error": err.to_string()
        })),
    }
}

pub async fn delete_announcement(
    headers: HeaderMap,
    Path(id): Path<i64>,
    State(pool): State<DbPool>,
) -> Json<serde_json::Value> {
    let claims = match get_claims_from_headers(&headers) {
        Ok(claims) => claims,
        Err(err) => return Json(json!({ "error": err })),
    };

    if !is_staff_or_admin(&claims.role) {
        return Json(json!({
            "error": "Access denied. Only admin or support staff can delete announcements."
        }));
    }

    let result = sqlx::query("DELETE FROM announcements WHERE id = ?")
        .bind(id)
        .execute(&pool)
        .await;

    match result {
        Ok(_) => Json(json!({
            "message": "Announcement deleted successfully"
        })),
        Err(err) => Json(json!({
            "error": err.to_string()
        })),
    }
}