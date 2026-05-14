use axum::http::HeaderMap;
use dotenvy::dotenv;
use jsonwebtoken::{decode, DecodingKey, Validation};
use std::env;

use crate::models::Claims;

pub fn jwt_secret() -> String  {
    dotenv().ok();

    env::var("JWT_SECRET")
        .expect("JWT_SECRET must be set in .env")
}

pub fn get_claims_from_headers(headers: &HeaderMap) -> Result<Claims, String> {
    let auth_header = headers
        .get("Authorization")
        .ok_or("Missing authorization header")?
        .to_str()
        .map_err(|_| "Invalid authorization header")?;

    if !auth_header.starts_with("Bearer ") {
        return Err("Invalid token format".to_string());
    }

    let token = auth_header.replace("Bearer ", "");

    let secret = jwt_secret();

    let token_data = decode::<Claims>(
        &token,
        &DecodingKey::from_secret(secret.as_ref()),
        &Validation::default(),
    )
    .map_err(|_| "Invalid or expired token")?;

    Ok(token_data.claims)
}

pub fn is_staff_or_admin(role: &str) -> bool {
    role == "admin" || role == "support_staff"
}

pub fn is_admin(role: &str) -> bool {
    role == "admin"
}