# Mobile (Flutter) Integration Guide

Base URL: `http://<host>:3000/api/v1` (Android emulator: `http://10.0.2.2:3000/api/v1`).
All bodies are JSON. Send `Content-Type: application/json`.

## Response format

Success:
```json
{ "success": true, "data": { ... } }
```
List (paginated):
```json
{ "success": true, "data": [ ... ], "meta": { "page": 1, "limit": 10, "total": 25, "totalPages": 3 } }
```
Error (always this shape, no stack traces):
```json
{ "success": false, "error": { "code": "VALIDATION_ERROR", "message": "...", "details": [{ "field": "email", "message": "..." }] } }
```

## Token behaviour

- Login returns `accessToken`, `tokenType: "Bearer"` and `expiresIn` (seconds, default 3600).
- Store the token in secure storage (`flutter_secure_storage`), not SharedPreferences.
- Send it as `Authorization: Bearer <accessToken>`.
- When expired the API returns `401` with code `TOKEN_EXPIRED`. The app should clear the token and send the user to the login screen. (Refresh tokens are not implemented — see README limitations.)

## Pagination

`GET /tickets?page=1&limit=10&status=OPEN`. `limit` max is 50. Use `meta.totalPages` to know when to stop loading more pages (infinite scroll).

## Error codes

| HTTP | code | What the app should do |
|------|------|------------------------|
| 400 | INVALID_JSON | Developer bug - fix request body |
| 401 | UNAUTHORIZED / INVALID_TOKEN / TOKEN_EXPIRED | Clear token, go to login |
| 401 | INVALID_CREDENTIALS | Show "wrong email or password" |
| 403 | FORBIDDEN | Show "not allowed" message |
| 404 | TICKET_NOT_FOUND / ROUTE_NOT_FOUND | Show "not found" |
| 409 | EMAIL_ALREADY_EXISTS | Tell the user to log in instead |
| 422 | VALIDATION_ERROR | Show `details[].message` under the matching field |
| 422 | INVALID_STATUS_TRANSITION | Show the message |
| 429 | TOO_MANY_REQUESTS | Wait and try again later |
| 500 | INTERNAL_ERROR | Show a generic error, allow retry |

## Retry guidance

- Retry **GET** requests and network timeouts / `500` / `503` with exponential backoff (1s, 2s, 4s, max 3 tries).
- Do **not** retry `4xx` errors - the request itself is wrong.
- Be careful retrying `POST /tickets` after a timeout: the first request may have succeeded and a duplicate ticket could be created (idempotency keys are listed as a future improvement).

## Dart example (dio)

```dart
final dio = Dio(BaseOptions(baseUrl: 'http://10.0.2.2:3000/api/v1'));

Future<String> login(String email, String password) async {
  final res = await dio.post('/auth/login', data: {'email': email, 'password': password});
  return res.data['data']['accessToken'];
}

Future<List> myTickets(String token) async {
  final res = await dio.get('/tickets',
      queryParameters: {'page': 1, 'limit': 10},
      options: Options(headers: {'Authorization': 'Bearer $token'}));
  return res.data['data'];
}
```
