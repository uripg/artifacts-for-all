//! api_json / api_text against a local server: error messages, status, code and the fetch-like headers.

use std::io::{BufRead, BufReader, Write};
use std::net::TcpListener;
use std::sync::mpsc;

use pokki::http::{api_json, api_text, client};

fn serve(n: usize) -> (String, mpsc::Receiver<String>) {
    let listener = TcpListener::bind("127.0.0.1:0").unwrap();
    let url = format!("http://{}", listener.local_addr().unwrap());
    let (tx, rx) = mpsc::channel();
    std::thread::spawn(move || {
        for stream in listener.incoming().take(n) {
            let mut stream = stream.unwrap();
            let mut reader = BufReader::new(stream.try_clone().unwrap());
            let mut head = String::new();
            loop {
                let mut line = String::new();
                reader.read_line(&mut line).unwrap();
                if line == "\r\n" || line.is_empty() {
                    break;
                }
                head.push_str(&line.to_lowercase());
            }
            let path = head.split_whitespace().nth(1).unwrap_or("").to_string();
            let (status, body) = match path.as_str() {
                "/ok" => ("200 OK", r#"{"b":1,"a":[1.5]}"#.to_string()),
                "/conflict" => {
                    let diff: Vec<String> = (1..=14).map(|i| format!("line {i}")).collect();
                    ("409 Conflict", serde_json::json!({ "error": "version moved", "code": "VERSION_CONFLICT", "version": 9, "changedSince": diff.join("\n") }).to_string())
                }
                "/missing" => (
                    "404 Not Found",
                    r#"{"error":"Pokki not found","code":"NOT_FOUND"}"#.to_string(),
                ),
                _ => ("500 Internal Server Error", "  boom \n".to_string()),
            };
            tx.send(head).unwrap();
            write!(
                stream,
                "HTTP/1.1 {status}\r\nContent-Length: {}\r\nConnection: close\r\n\r\n{body}",
                body.len()
            )
            .unwrap();
        }
    });
    (url, rx)
}

#[tokio::test(flavor = "current_thread")]
async fn api_errors_read_like_the_ts() {
    let (url, rx) = serve(5);
    let ok = api_json(client().get(format!("{url}/ok"))).await.unwrap();
    assert_eq!(
        (ok.status, ok.data.to_string()),
        (200, r#"{"b":1,"a":[1.5]}"#.to_string())
    );
    let head = rx.recv().unwrap();
    assert!(
        head.contains("user-agent: node\r\n")
            && head.contains("accept: */*\r\n")
            && head.contains("accept-language: *\r\n"),
        "{head}"
    );

    let c = api_json(client().post(format!("{url}/conflict")))
        .await
        .err()
        .unwrap();
    assert_eq!(
        c.message,
        format!(
            "conflict: version moved\n{}\n… 2 more lines",
            (1..=12)
                .map(|i| format!("line {i}"))
                .collect::<Vec<_>>()
                .join("\n")
        )
    );
    assert!(c.keep_lines);
    assert_eq!(
        (
            c.status,
            c.code.as_deref(),
            c.data.as_ref().map(|d| d["version"].clone())
        ),
        (
            Some(409),
            Some("VERSION_CONFLICT"),
            Some(serde_json::json!(9))
        )
    );

    let m = api_json(client().get(format!("{url}/missing")))
        .await
        .err()
        .unwrap();
    assert_eq!(
        (m.message.as_str(), m.status, m.keep_lines),
        ("Pokki not found", Some(404), false)
    );

    let t = api_json(client().get(format!("{url}/boom")))
        .await
        .err()
        .unwrap();
    assert_eq!(
        (t.message.as_str(), t.status),
        ("HTTP 500: boom", Some(500))
    );
    assert_eq!(t.data.unwrap()["raw"], "  boom \n");

    let e = api_text(client().get(format!("{url}/boom")))
        .await
        .err()
        .unwrap();
    assert_eq!((e.message.as_str(), e.status), ("boom", None));

    let dead = api_json(client().get("http://127.0.0.1:9/x"))
        .await
        .err()
        .unwrap();
    assert_eq!(dead.message, "fetch failed");
}
