mod db;
mod handlers;
mod models;
mod auth;

use axum::{
    error_handling::HandleErrorLayer,
    http::StatusCode,
    routing::{delete, get, post, put},
    Router,
};

use std::time::Duration;

use tower::{
    buffer::BufferLayer,
    limit::RateLimitLayer,
    BoxError,
    ServiceBuilder,
};

use tower_http::cors::CorsLayer;

use db::{init_db, DbPool};

use handlers::{
    create_announcement, create_response, create_ticket, create_user,
    delete_announcement, delete_response, delete_ticket, delete_user,
    get_announcements, get_responses, get_tickets, get_users,
    login_user,
    update_announcement, update_response, update_ticket, update_user,
};

#[tokio::main]
async fn main() {
    let pool: DbPool = init_db().await;

    let security_layer = ServiceBuilder::new()
        .layer(HandleErrorLayer::new(|_err: BoxError| async move {
            (
                StatusCode::TOO_MANY_REQUESTS,
                "Too many requests. Please try again later.",
            )
        }))
        .layer(BufferLayer::new(1024))
        .layer(RateLimitLayer::new(
            100,
            Duration::from_secs(60),
        ));

    let app = Router::new()
        .route("/", get(home))

        .route("/users", post(create_user))
        .route("/users", get(get_users))
        .route("/users/:id", put(update_user))
        .route("/users/:id", delete(delete_user))

        .route("/login", post(login_user))

        .route("/tickets", post(create_ticket))
        .route("/tickets", get(get_tickets))
        .route("/tickets/:id", put(update_ticket))
        .route("/tickets/:id", delete(delete_ticket))

        .route("/responses", post(create_response))
        .route("/responses", get(get_responses))
        .route("/responses/:id", put(update_response))
        .route("/responses/:id", delete(delete_response))

        .route("/announcements", post(create_announcement))
        .route("/announcements", get(get_announcements))
        .route("/announcements/:id", put(update_announcement))
        .route("/announcements/:id", delete(delete_announcement))

        .layer(security_layer)
        .layer(CorsLayer::permissive())
        .with_state(pool);

    println!("Server running on http://localhost:3000");
    println!("Rate limiting enabled: 100 requests per 60 seconds");

    let listener = tokio::net::TcpListener::bind("0.0.0.0:3000")
        .await
        .unwrap();

    axum::serve(listener, app).await.unwrap();
}

async fn home() -> &'static str {
    "UniAssist Secure Helpdesk API Running with SQLite Database!"
}