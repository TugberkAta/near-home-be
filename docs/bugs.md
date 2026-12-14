# Bug notes

## 1. Saving the profile failed without a new password

- **Symptom:** changing only the name or phone number and saving gave a 500 error,
  "API Error". It worked only when a new password was sent too.
- **Boundary:** server to database. The request reached the server correctly, but
  MySQL rejected the query with `ER_PARSE_ERROR`.
- **Cause:** the update always set the password. With no password in the request,
  the value was `undefined`, and our `sql` helper writes nothing for `undefined`.
  The query became `SHA2(CONCAT(, 'salt'), 224)`, which isn't valid SQL.
- **Fix:** `updateUserDetails.js` now keeps the current password when none is sent,
  and the request is validated with Yup first (commit `7e4b73a`).
- **Test:** "should keep the password when none is sent" in
  `test/apps/users/index.test.js`.
