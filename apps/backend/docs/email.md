# E-mail

How the backend sends e-mail. Every message goes through `sendEmail` (`src/lib/email`).

## Settings

`NODEMAILER_FROM`, `NODEMAILER_HOST`, `NODEMAILER_PORT`, `NODEMAILER_USER` and `NODEMAILER_PASS`. Port 465 uses TLS from the start; the others upgrade the connection.

## Modes

| Settings                    | Mode          | What happens                                                          |
| --------------------------- | ------------- | --------------------------------------------------------------------- |
| All five set                | `smtp`        | Sent with [Nodemailer](https://nodemailer.com/).                      |
| Missing, outside production | `console`     | The message and its code are printed in the terminal. For local work. |
| Missing, in production      | `unavailable` | `sendEmail` throws and nothing is printed: a code in a log is a leak. |
| `NODE_ENV=test`             | any           | Nothing is sent and nothing is printed.                               |

At startup the server says which one it is: it connects to the SMTP server (`verify`) and logs success or the error, or warns that it runs in console mode. A failure never stops the server.

## Not here

Templates (the messages are plain text) and a queue (a message is sent while the request waits).
