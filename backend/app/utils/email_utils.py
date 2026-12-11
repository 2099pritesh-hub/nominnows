import smtplib
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from app.core.settings import settings


def send_email(subject: str, recipients: list[str], body_html: str):
    """
    Send HTML email to one or multiple recipients using SMTP
    """
    try:
        # Create a multipart message
        msg = MIMEMultipart("alternative")
        msg["Subject"] = subject
        msg["From"] = settings.DEFAULT_FROM_EMAIL
        msg["To"] = ", ".join(recipients)

        # Attach HTML content
        html_content = f"""
        <html>
            <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
                <div style="max-width: 600px; margin: auto; padding: 20px; border-radius: 10px; background: #f9f9f9; border: 1px solid #e0e0e0;">
                    <h2 style="color: #4f46e5;">{subject}</h2>
                    <p>{body_html}</p>
                    <p style="margin-top: 30px; font-size: 0.9em; color: #888;">
                        Regards,<br>
                        <strong>NoMinnows Team</strong>
                    </p>
                </div>
            </body>
        </html>
        """
        msg.attach(MIMEText(html_content, "html"))

        # Send email
        with smtplib.SMTP(settings.EMAIL_HOST, settings.EMAIL_PORT) as server:
            if settings.EMAIL_USE_TLS:
                server.starttls()
            server.login(settings.EMAIL_HOST_USER, settings.EMAIL_HOST_PASSWORD)
            server.sendmail(
                settings.EMAIL_HOST_USER,
                recipients,
                msg.as_string()
            )
            print(f"📧 Email sent successfully to {recipients}")

    except Exception as e:
        print(f"❌ Failed to send email to {recipients}: {e}")
        raise

