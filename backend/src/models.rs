use serde::{Deserialize, Serialize};

#[derive(Serialize, Deserialize)]
pub struct User {
    pub id: Option<i64>,
    pub name: String,
    pub email: String,
    pub password: String,
    pub role: String,
}

#[derive(Deserialize)]
pub struct LoginRequest {
    pub email: String,
    pub password: String,
}

#[derive(Serialize, Deserialize)]
pub struct Claims {
    pub user_id: i64,
    pub email: String,
    pub role: String,
    pub exp: usize,
}

#[derive(Serialize, Deserialize)]
pub struct Ticket {
    pub id: Option<i64>,
    pub title: String,
    pub description: String,
    pub category: String,
    pub priority: String,
    pub status: String,
    pub created_by: i64,
}

#[derive(Serialize, Deserialize)]
pub struct Response {
    pub id: Option<i64>,
    pub ticket_id: i64,
    pub message: String,
    pub responded_by: i64,
    pub responder_role: String,
}

#[derive(Serialize, Deserialize)]
pub struct Announcement {
    pub id: Option<i64>,
    pub title: String,
    pub content: String,
    pub status: String,
    pub posted_by: i64,
}