# Accounts, Authentication & Security

## Creating & Verifying an Account
1. Go to `/sign-up` and enter your first name, last name, email address, and a strong password (at least 8 characters with uppercase, lowercase, number, and symbol).
2. Mentora sends an email verification code/link to your email address (valid for 24 hours).
3. Verify your email at `/verify-email` to activate your account. Email verification is required before accessing protected student or instructor features.

## Signing In & Session Security
- Sign in at `/login` using your verified email and password.
- Passwords are securely hashed using bcrypt and are never stored in plain text.
- Mentora enforces login rate limiting and temporary account lockout protection after repeated failed login attempts.
- Changing or resetting your password automatically increments your account's `token_version`, revoking all previously issued sessions across devices.

## Password Recovery
1. Click **Forgot Password** on `/login` or visit `/forgot-password`.
2. Enter your email address to receive a single-use, time-limited password reset code (valid for 30 minutes).
3. Complete the reset at `/reset-password` with a new strong password.

## Profile & Privacy
- Update your name, bio, headline, avatar image, and social links anytime from `/profile`.
- Student learning progress, payment records, and private messages are isolated to the account owner.
