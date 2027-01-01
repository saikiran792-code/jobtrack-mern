const escapeHtml = (value) => value.replace(/[&<>"']/g, (character) => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;"
})[character]);

const sendVerificationCode = async ({ email, name, code }) => {
  const apiKey = process.env.BREVO_API_KEY;
  const senderEmail = process.env.EMAIL_FROM;
  if (!apiKey || !senderEmail) {
    throw new Error("BREVO_API_KEY and EMAIL_FROM are required to send verification email");
  }

  const safeName = escapeHtml(name);
  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { "api-key": apiKey, "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify({
      sender: { email: senderEmail, name: "JobTrack" },
      to: [{ email, name }],
      subject: "Your JobTrack verification code",
      textContent: `Hi ${name}, your JobTrack verification code is ${code}. It expires in 10 minutes.`,
      htmlContent: `<p>Hi ${safeName},</p><p>Your JobTrack verification code is:</p><p style="font-size:24px;font-weight:bold;letter-spacing:5px">${code}</p><p>This code expires in 10 minutes. If you did not create a JobTrack account, you can ignore this email.</p>`
    })
  });

  if (!response.ok) {
    throw new Error(`Brevo email request failed with status ${response.status}`);
  }
};

module.exports = { sendVerificationCode };
