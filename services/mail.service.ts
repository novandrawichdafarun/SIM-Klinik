import { handleServiceError } from "@/utils/error";
import { transporter } from "../libs/mailer";
import { SendOtpEmailParams } from "@/types/mail";
import path from "path";
import { existsSync } from "fs";

/** Identitas aplikasi di email; warna mengikuti palet aplikasi */
const NAMA_APLIKASI = "PratamaPulse";
const NAMA_KLINIK = "Klinik Pratama Unusa";

const BRAND_COLORS = {
  primary: "#00c063", // --primary
  dark: "#075b38", // --accent-ink
  darker: "#043d25",
  light: "#d3f5e5", // --accent-soft
  lightest: "#fbf8f3", // --background
  surfaceMuted: "#f8f5fb", // --surface-muted
  text: "#1d1930", // --ink
  textMuted: "#4a4658", // --ink-2
  border: "#ebe5f1", // --line
};

export const sendOtpEmail = async (params: SendOtpEmailParams) => {
  const { to, otpCode, subject = "Kode OTP Lupa Password Akun Anda" } = params;

  const fromAddress =
    process.env.MAIL_FROM_ADDRESS || "noreply@klinikpulse.local";
  const fromName = process.env.MAIL_FROM_NAME || NAMA_APLIKASI;
  const logoPath = path.join(process.cwd(), "public", "ikon-aplikasi.svg");
  // Logo opsional: kalau public/logo.png tidak ada, email tetap terkirim tanpa gambar logo
  const adaLogo = existsSync(logoPath);

  const mailOptions = {
    from: '"' + fromName + '" <' + fromAddress + ">",
    to,
    subject,
    html: `
      <!DOCTYPE html>
      <html lang="id">
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <meta http-equiv="X-UA-Compatible" content="ie=edge">
          <title>${subject}</title>
          <style>
            @media only screen and (max-width: 600px) {
              .container { width: 100% !important; max-width: 100% !important; }
              .header { padding: 32px 16px !important; }
              .content { padding: 32px 20px !important; }
              .otp-box { padding: 32px 16px !important; margin: 32px 0 !important; }
              .otp-code { font-size: 48px !important; letter-spacing: 10px !important; }
              .footer { padding: 20px 16px !important; }
              h2 { font-size: 22px !important; }
            }
          </style>
        </head>
        <body style="margin: 0; padding: 0; background-color: ${BRAND_COLORS.lightest}; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;">
          
          <!-- Outer wrapper -->
          <div style="background-color: ${BRAND_COLORS.lightest}; padding: 20px 0;">
            
            <!-- Email Container -->
            <div class="container" style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.06); overflow: hidden;">
              
              <!-- Header Section -->
              <div class="header" style="background: linear-gradient(135deg, ${BRAND_COLORS.dark} 0%, ${BRAND_COLORS.darker} 100%); padding: 48px 24px; text-align: center;">
                <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%">
                  <tr>
                    <td align="center">
                      <table role="presentation" border="0" cellpadding="0" cellspacing="0">
                        <tr>
                          ${
                            adaLogo
                              ? `<td valign="middle" style="padding-right: 16px;">
                            <img src="cid:logoAplikasi" alt="Logo Aplikasi" width="100" style="width: 100px; height: auto; display: block; border: 0;" />
                          </td>`
                              : ""
                          }
                          <td valign="middle" style="text-align: left;">
                            <h1 style="margin: 0; color: #ffffff; font-size: 28px; font-weight: 700; letter-spacing: -0.3px;">${NAMA_APLIKASI}</h1>
                            <p style="margin: 4px 0 0 0; color: rgba(255,255,255,0.9); font-size: 14px; font-weight: 500;">${NAMA_KLINIK}</p>
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>
                </table>
              </div>

              <!-- Main Content Section -->
              <div class="content" style="padding: 48px 32px;">
                
                <!-- Greeting -->
                <h2 style="margin: 0 0 12px 0; color: ${BRAND_COLORS.text}; font-size: 24px; font-weight: 700;">
                  Atur Ulang Kata Sandi
                </h2>
                
                <!-- Introduction Text -->
                <p style="margin: 0 0 24px 0; color: ${BRAND_COLORS.textMuted}; font-size: 15px; line-height: 1.6;">
                  Halo, kami menerima permintaan untuk mengatur ulang kata sandi akun Anda.
                  Gunakan kode verifikasi berikut untuk melanjutkan:
                </p>

                <!-- OTP Code Box -->
                <div class="otp-box" style="margin: 32px 0; padding: 40px; background: linear-gradient(135deg, ${BRAND_COLORS.light} 0%, ${BRAND_COLORS.lightest} 100%); border-radius: 12px; border: 2px solid ${BRAND_COLORS.primary}; text-align: center;">
                  <p style="margin: 0 0 20px 0; color: ${BRAND_COLORS.dark}; font-size: 12px; text-transform: uppercase; letter-spacing: 2px; font-weight: 700;">
                    Kode verifikasi
                  </p>
                  
                  <div class="otp-code" style="font-size: 56px; font-weight: 900; color: ${BRAND_COLORS.dark}; letter-spacing: 14px; font-family: 'Courier New', 'Monaco', monospace; word-spacing: 8px; margin: 0; padding: 0; line-height: 1.2;">
                    ${otpCode}
                  </div>
                  
                  <p style="margin: 24px 0 0 0; color: ${BRAND_COLORS.dark}; font-size: 13px; font-weight: 600;">
                    Kode berlaku selama <strong>5 menit</strong>.
                  </p>
                </div>

                <!-- Security Instruction -->
                <div style="background-color: ${BRAND_COLORS.surfaceMuted}; border: 1px solid ${BRAND_COLORS.border}; border-left: 3px solid ${BRAND_COLORS.primary}; border-radius: 8px; padding: 16px; margin: 32px 0;">
                  <p style="margin: 0; color: ${BRAND_COLORS.text}; font-size: 14px; line-height: 1.6;">
                    <strong>Jaga keamanan akun Anda.</strong> Jangan bagikan kode ini kepada siapa pun.
                    Tim ${NAMA_KLINIK} tidak akan meminta kode OTP Anda.
                  </p>
                </div>

                <!-- Additional Info -->
                <p style="margin: 24px 0 0 0; color: ${BRAND_COLORS.textMuted}; font-size: 14px; line-height: 1.6;">
                  Jika Anda tidak meminta pengaturan ulang kata sandi, abaikan email ini.
                  Kata sandi Anda tidak akan berubah tanpa kode verifikasi tersebut.
                </p>
              </div>

              <!-- Divider -->
              <div style="margin: 0 32px; height: 1px; background-color: ${BRAND_COLORS.border};"></div>

              <!-- Suport Section -->
              <div style="padding: 32px; text-align: center; background-color: ${BRAND_COLORS.surfaceMuted};">
                <p style="margin: 0 0 12px 0; color: ${BRAND_COLORS.textMuted}; font-size: 14px; font-weight: 600;">Butuh Bantuan?</p>
                <p style="margin: 0; color: ${BRAND_COLORS.textMuted}; font-size: 13px; line-height: 1.6;">
                  Hubungi tim support kami:<br/>
                  <a href="mailto:${fromAddress}" style="color: ${BRAND_COLORS.primary}; text-decoration: none; font-weight: 600;">${fromAddress}</a>
                </p>
              </div>

              <!-- Footer Section -->
              <div class="footer" style="background-color: ${BRAND_COLORS.dark}; padding: 28px 32px; text-align: center; border-top: 1px solid ${BRAND_COLORS.primary};">
                <p style="margin: 0 0 8px 0; color: rgba(255,255,255,0.85); font-size: 12px; font-weight: 500;">
                  © ${new Date().getFullYear()} ${NAMA_KLINIK} · ${NAMA_APLIKASI}. Semua hak dilindungi.
                </p>
                <p style="margin: 8px 0 0 0; color: rgba(255,255,255,0.75); font-size: 12px;">
                  Email dikirim ke: <strong>${to}</strong>
                </p>
              </div>

            </div>
            <!-- End Email Container -->

          </div>
          <!-- End Outer Wrapper -->

        </body>
      </html>
    `,
    attachments: adaLogo
      ? [
          {
            filename: "ikon-aplikasi.svg",
            path: logoPath,
            cid: "logoAplikasi",
          },
        ]
      : [],
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    return handleServiceError(error);
  }
};
