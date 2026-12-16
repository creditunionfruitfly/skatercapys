// WebKit probes a video with bytes=0-1 and later seeks into the same resource.
// Give the native scheme the same single-range semantics as the web origin.
use std::borrow::Cow;
use tauri::http::{header::*, Request, Response, StatusCode};

fn range(value: &str, size: usize) -> Option<std::ops::Range<usize>> {
    let (start, end) = value.strip_prefix("bytes=")?.split_once('-')?;
    if start.is_empty() {
        let n = end.parse::<usize>().ok()?;
        return (n > 0 && size > 0).then_some(size.saturating_sub(n)..size);
    }
    let offset = start.parse::<usize>().ok()?;
    let stop = if end.is_empty() {
        size
    } else {
        end.parse::<usize>().ok()?.saturating_add(1).min(size)
    };
    (offset < stop).then_some(offset..stop)
}

pub fn serve(req: Request<Vec<u8>>, res: &mut Response<Cow<'static, [u8]>>) {
    let path = req.uri().path();
    let mime = if path.ends_with(".mp4") {
        "video/mp4"
    } else if path.ends_with(".mp3") {
        "audio/mpeg"
    } else {
        return;
    };
    let size = res.body().len();
    res.headers_mut()
        .insert(CONTENT_TYPE, mime.parse().unwrap());
    res.headers_mut()
        .insert(ACCEPT_RANGES, "bytes".parse().unwrap());
    if let Some(raw) = req.headers().get(RANGE) {
        let description = if let Some(span) = raw.to_str().ok().and_then(|s| range(s, size)) {
            *res.status_mut() = StatusCode::PARTIAL_CONTENT;
            let header = format!("bytes {}-{}/{}", span.start, span.end - 1, size);
            let data = res.body_mut().to_mut();
            data.truncate(span.end);
            data.drain(..span.start);
            header
        } else {
            *res.status_mut() = StatusCode::RANGE_NOT_SATISFIABLE;
            *res.body_mut() = Cow::Borrowed(&[]);
            format!("bytes */{size}")
        };
        res.headers_mut()
            .insert(CONTENT_RANGE, description.parse().unwrap());
    }
    let length = res.body().len();
    res.headers_mut().insert(CONTENT_LENGTH, length.into());
    if req.method() == tauri::http::Method::HEAD {
        *res.body_mut() = Cow::Borrowed(&[]);
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn probes_and_seeks() {
        assert_eq!(range("bytes=2-", 8), Some(2..8));
        assert_eq!(range("bytes=-3", 8), Some(5..8));
        assert_eq!(range("bytes=5-99", 8), Some(5..8));
        for bad in ["bytes=8-", "bytes=5-2", "bytes=-0", "bytes=0-2,4-5"] {
            assert_eq!(range(bad, 8), None);
        }
        let request = Request::builder()
            .uri("/pool/intro.mp4")
            .header(RANGE, "bytes=0-1")
            .body(vec![])
            .unwrap();
        let mut response = Response::new(Cow::Owned(vec![1, 2, 3, 4]));
        serve(request, &mut response);
        assert_eq!(response.status(), 206);
        assert_eq!(response.headers()[CONTENT_RANGE], "bytes 0-1/4");
        assert_eq!(response.body().as_ref(), &[1, 2]);
    }
}
