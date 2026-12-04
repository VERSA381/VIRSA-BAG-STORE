# VIRSA Firestore Security Specification

## 1. Data Invariants
1. **Catalog Integrity**: Only verified administrators can create, edit price/details, or delete `products` and `categories`. Checkout transactions may only decrement `totalStock` and `stockByVariant` without touching pricing or product metadata.
2. **Order & PII Isolation**: Full customer orders (`/orders/{orderId}`) contain PII (name, phone, email, address) and may never be read or listed by unauthenticated users or other customers. Public order tracking reads strictly from the PII-free `/order_tracking/{orderNumber}` document via exact document `get` (listing disabled).
3. **Immutable Order Ownership & Initial Status**: New orders must initialize with `status: 'Pending'`, server timestamps (`request.time`), and `userId == request.auth.uid` (or `'guest'` when unauthenticated). Orders must atomically synchronize a matching `/order_tracking/{orderNumber}` document via `existsAfter`.
4. **Privilege Escalation Prevention**: Users cannot self-assign `role: 'admin'` on `/users/{userId}` or create `/admins/{uid}` documents. Admin privileges require either a verified token matching the bootstrapped store owner email (`f26605316@nutech.edu.pk`) or membership in `/admins/{uid}`.
5. **Strict Schema & Bounds**: Every document ID must match `^[a-zA-Z0-9_\-]+$` (<= 128 chars), every string enforces explicit `.size()` limits, and every write passes `hasAll` + `hasOnly` key allowlists.

## 2. Adversarial "Dirty Dozen" Payloads
1. **Shadow Field Injection on Product**: Client attempts `create` on `/products/p1` adding `isOfficialVerified: true` -> **REJECTED** by `hasOnly`.
2. **Price Tampering During Checkout**: Customer sends `update` on `/products/p1` modifying `price: 1` alongside `totalStock` -> **REJECTED** by `affectedKeys().hasOnly(['totalStock', 'stockByVariant', 'updatedAt'])`.
3. **Stock Inflation**: Customer sends `update` on `/products/p1` with `totalStock: 9999` (`> existing().totalStock`) -> **REJECTED** by `incoming().totalStock < existing().totalStock`.
4. **Negative Stock**: Customer sends `update` on `/products/p1` with `totalStock: -3` -> **REJECTED** by `incoming().totalStock >= 0`.
5. **Pre-Confirmed Order Spoofing**: Customer creates `/orders/o1` with `status: 'Delivered'` -> **REJECTED** by `incoming().status == 'Pending'`.
6. **Cross-User Order Scraping**: Authenticated user A calls `list` or `get` on `/orders` owned by user B -> **REJECTED** by `resource.data.userId == request.auth.uid`.
7. **Order Tracking Enumeration**: Unauthenticated client calls `list` on `/order_tracking` -> **REJECTED** by `allow list: if false`.
8. **Self-Assigned Admin Role**: Signed-in customer creates `/users/{uid}` with `role: 'admin'` -> **REJECTED** by `incoming().role == 'customer'`.
9. **Email Spoofing**: Signed-in user with `email_verified: false` attempts admin operation -> **REJECTED** by `request.auth.token.email_verified == true`.
10. **ID Poisoning**: Client writes to `/products/..%2F..%2F1500char_junk` -> **REJECTED** by `isValidId()`.
11. **Timestamp Forgery**: Client creates `/orders/o1` with backdated `createdAt` -> **REJECTED** by `incoming().createdAt == request.time`.
12. **Newsletter PII Harvest**: Non-admin attempts `list` or `get` on `/newsletter_subscribers` -> **REJECTED** by `isAdmin()`.
