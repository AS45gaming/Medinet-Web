// services/otpService.js
import nodemailer from 'nodemailer';
import { htmlToText } from 'html-to-text';

class OTPService {
    constructor() {
        this.otpStorage = new Map();
        this.otpExpiryTime = 10 * 60 * 1000; // 10 minutes
        this.transporter = null;
        this.isInitialized = false;
    }

    initializeEmailService() {
        if (this.isInitialized) return;

        console.log('\n🔧 ===== EMAIL SERVICE INITIALIZATION =====');

        if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
            try {
                this.transporter = nodemailer.createTransport({
                    service: 'Gmail',
                    auth: {
                        user: process.env.EMAIL_USER,
                        pass: process.env.EMAIL_PASS
                    }
                });

                // Test the connection
                this.transporter.verify((error, success) => {
                    if (error) {
                        console.log('❌ Gmail SMTP Connection FAILED:', error.message);
                        this.transporter = null;
                    } else {
                        console.log('✅ Gmail SMTP: Connected successfully!');
                        console.log('   📧 From:', process.env.EMAIL_USER);
                        console.log('   🌍 Ready for production!');
                    }
                });

            } catch (error) {
                console.error('❌ Gmail SMTP: Failed to initialize -', error.message);
                this.transporter = null;
            }
        } else {
            console.log('❌ Gmail credentials missing in .env file');
            console.log('   EMAIL_USER:', process.env.EMAIL_USER ? '✅ Present' : '❌ Missing');
            console.log('   EMAIL_PASS:', process.env.EMAIL_PASS ? '✅ Present' : '❌ Missing');
            this.transporter = null;
        }

        console.log('🔧 ===== INITIALIZATION COMPLETE =====\n');
        this.isInitialized = true;
    }

    // Utility function to generate text from HTML
    generateText(html) {
        return htmlToText(html, {
            wordwrap: 130,
            selectors: [
                { selector: 'a', options: { hideLinkHrefIfSameAsText: true } }
            ]
        });
    }

    // Send verification email for users
    async sendVerificationEmail(email, token, userType = 'user') {
        console.log(`\n📧 ===== SENDING VERIFICATION EMAIL =====`);
        console.log(`   To: ${email}`);
        console.log(`   Type: ${userType}`);

        let subject, htmlContent;

        if (userType === 'doctor') {
            const verificationUrl = `${process.env.FRONTEND_URL}/doctor/verify-email?token=${token}`;
            subject = 'Verify Your Doctor Account - MediNet';
            htmlContent = this.generateDoctorVerificationTemplate(token, verificationUrl);
        } else {
            subject = 'Verify Your Account - MediNet';
            htmlContent = this.generateUserVerificationTemplate(token);
        }

        return await this.sendEmail(email, subject, htmlContent, 'verification');
    }

    // Send password reset email
    async sendPasswordResetEmail(email, token, userType = 'user') {
        console.log(`\n📧 ===== SENDING PASSWORD RESET EMAIL =====`);
        console.log(`   To: ${email}`);
        console.log(`   Type: ${userType}`);

        const resetUrl = userType === 'doctor'
            ? `${process.env.FRONTEND_URL}/doctor/reset-password?token=${token}`
            : `${process.env.FRONTEND_URL}/reset-password?token=${token}`;

        const subject = userType === 'doctor'
            ? 'Password Reset Request - Doctor Account - MediNet'
            : 'Password Reset Request - MediNet';

        const htmlContent = this.generatePasswordResetTemplate(token, resetUrl, userType);

        return await this.sendEmail(email, subject, htmlContent, 'password-reset');
    }

    // Send OTP email (for user verification)
    async sendOTPEmail(email, otp) {
        console.log(`\n📧 ===== SENDING OTP EMAIL =====`);
        console.log(`   To: ${email}`);
        console.log(`   OTP: ${otp}`);

        const subject = 'Your Verification Code - MediNet';
        const htmlContent = this.generateOTPEmailTemplate(otp);

        return await this.sendEmail(email, subject, htmlContent, 'otp');
    }

    // Generic email sending method
    async sendEmail(email, subject, htmlContent, emailType = 'general') {
        if (!this.isInitialized) {
            this.initializeEmailService();
        }

        if (this.transporter) {
            console.log(`   🔄 Sending ${emailType} via Gmail SMTP...`);
            try {
                const mailOptions = {
                    from: `"MediNet" <${process.env.EMAIL_USER}>`,
                    to: email,
                    subject,
                    html: htmlContent,
                    text: this.generateText(htmlContent),
                };

                const result = await this.transporter.sendMail(mailOptions);

                console.log(`   ✅ SUCCESS: ${emailType} email sent via Gmail SMTP!`);
                console.log('   📨 Message ID:', result.messageId);
                console.log('   ✅ Delivered to:', email);

                return {
                    success: true,
                    message: `Email sent successfully to ${email}`,
                    service: 'gmail',
                    delivered: true,
                    emailType
                };

            } catch (error) {
                console.log(`   ❌ Gmail SMTP Error (${emailType}):`, error.message);
                console.log('   💡 Error Code:', error.code);

                if (error.code === 'EAUTH') {
                    console.log('   🔧 SOLUTION: Use Gmail App Password, not regular password');
                }

                // Fallback to simulation
                return this.fallbackToSimulation(email, subject, htmlContent, emailType);
            }
        }

        // Fallback to simulation
        return this.fallbackToSimulation(email, subject, htmlContent, emailType);
    }

    fallbackToSimulation(email, subject, htmlContent, emailType) {
        console.log(`   🎭 Simulation mode - ${emailType} email not sent`);
        console.log(`   📧 To: ${email}`);
        console.log(`   📝 Subject: ${subject}`);
        console.log('   🔧 To fix: Add valid EMAIL_USER and EMAIL_PASS to .env');

        // Extract OTP from HTML content for simulation
        const otpMatch = htmlContent.match(/<strong[^>]*>(\d{6})<\/strong>/);
        const otp = otpMatch ? otpMatch[1] : 'SIMULATED';

        return {
            success: true,
            message: `Email simulated (check server console) - ${emailType}`,
            simulated: true,
            emailType,
            otp: emailType === 'otp' ? otp : undefined
        };
    }

    // OTP Management Methods
    generateOTP() {
        return Math.floor(100000 + Math.random() * 900000).toString();
    }

    storeOTP(identifier, otp, type = 'email') {
        const key = `${type}:${identifier}`;
        const expiry = Date.now() + this.otpExpiryTime;

        this.otpStorage.set(key, {
            otp,
            expiry,
            type,
            attempts: 0,
            maxAttempts: 5
        });

        this.cleanupExpiredOTPs();
        console.log(`🔐 OTP stored for ${type}: ${identifier}`);
        return { otp, expiry };
    }

    getOTP(identifier, type = 'email') {
        const key = `${type}:${identifier}`;
        const otpData = this.otpStorage.get(key);
        if (!otpData || Date.now() > otpData.expiry) {
            if (otpData) this.otpStorage.delete(key);
            return null;
        }
        return otpData;
    }

    verifyOTP(identifier, otp, type = 'email') {
        const key = `${type}:${identifier}`;
        const otpData = this.otpStorage.get(key);

        if (!otpData) return { success: false, message: 'OTP not found or expired' };
        if (Date.now() > otpData.expiry) {
            this.otpStorage.delete(key);
            return { success: false, message: 'OTP has expired' };
        }
        if (otpData.attempts >= otpData.maxAttempts) {
            this.otpStorage.delete(key);
            return { success: false, message: 'Too many failed attempts' };
        }

        if (otpData.otp === otp) {
            this.otpStorage.delete(key);
            return { success: true, message: 'OTP verified successfully' };
        } else {
            otpData.attempts++;
            this.otpStorage.set(key, otpData);
            return {
                success: false,
                message: `Invalid OTP. ${otpData.maxAttempts - otpData.attempts} attempts remaining.`
            };
        }
    }

    cleanupExpiredOTPs() {
        const now = Date.now();
        for (const [key, otpData] of this.otpStorage.entries()) {
            if (now > otpData.expiry) this.otpStorage.delete(key);
        }
    }

    // Main OTP generation methods
    async generateEmailOTP(email) {
        const otp = this.generateOTP();
        this.storeOTP(email, otp, 'email');
        return await this.sendOTPEmail(email, otp);
    }

    async generatePhoneOTP(phoneNumber) {
        const otp = this.generateOTP();
        this.storeOTP(phoneNumber, otp, 'phone');
        // In a real implementation, integrate with SMS service here
        console.log(`📱 SMS OTP for ${phoneNumber}: ${otp}`);
        return {
            success: true,
            message: 'SMS OTP generated (simulation)',
            simulated: true,
            otp
        };
    }

    verifyEmailOTP(email, otp) {
        return this.verifyOTP(email, otp, 'email');
    }

    verifyPhoneOTP(phoneNumber, otp) {
        return this.verifyOTP(phoneNumber, otp, 'phone');
    }

    async resendOTP(identifier, type = 'email') {
        const key = `${type}:${identifier}`;
        this.otpStorage.delete(key);
        return type === 'email'
            ? await this.generateEmailOTP(identifier)
            : await this.generatePhoneOTP(identifier);
    }

    // Email Templates
    generateOTPEmailTemplate(otp) {
        return `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; background: #f8f9fa; padding: 20px;">
            <div style="background: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
                <div style="text-align: center; margin-bottom: 30px;">
                    <h1 style="color: #2563eb; margin: 0;">MediNet</h1>
                    <h2 style="color: #333; margin: 10px 0;">Email Verification</h2>
                </div>
                
                <p style="color: #333; font-size: 16px; line-height: 1.5;">Hello,</p>
                <p style="color: #333; font-size: 16px; line-height: 1.5;">
                    Thank you for registering with MediNet. Use the following OTP code to complete your verification:
                </p>
                
                <div style="text-align: center; margin: 30px 0;">
                    <div style="font-size: 32px; font-weight: bold; color: #2563eb; padding: 15px; background: #f1f5f9; border-radius: 8px; letter-spacing: 5px; display: inline-block;">
                        ${otp}
                    </div>
                </div>
                
                <div style="background: #fff3cd; color: #856404; padding: 15px; border-radius: 5px; margin: 20px 0;">
                    <strong>Important:</strong> This OTP will expire in 10 minutes. Do not share this code with anyone.
                </div>
                
                <p style="color: #666; font-size: 14px; line-height: 1.5;">
                    If you didn't request this code, please ignore this email.
                </p>
                
                <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e9ecef; text-align: center;">
                    <p style="color: #666; font-size: 12px; margin: 0;">
                        &copy; 2024 MediNet. All rights reserved.
                    </p>
                </div>
            </div>
        </div>`;
    }

    generateUserVerificationTemplate(otp) {
        return this.generateOTPEmailTemplate(otp);
    }

    generateDoctorVerificationTemplate(token, verificationUrl) {
        return `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto;">
            <div style="background: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
                <h2 style="color: #2563eb;">Welcome to MediNet</h2>
                <p>Please verify your email to complete your doctor account registration.</p>
                <a href="${verificationUrl}" 
                   style="display:inline-block;padding:12px 24px;background:#2563eb;color:#fff;text-decoration:none;border-radius:5px;font-weight:bold;">
                    Verify Email
                </a>
                <p style="margin-top: 20px; color: #666; font-size: 14px;">
                    Or copy this token: ${token}
                </p>
            </div>
        </div>`;
    }

    generatePasswordResetTemplate(token, resetUrl, userType) {
        const expiryTime = userType === 'doctor' ? '30 minutes' : '1 hour';

        return `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto;">
            <div style="background: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
                <h2 style="color: #2563eb;">Password Reset Request</h2>
                <p>We received a request to reset your password. Click the button below to reset it:</p>
                <a href="${resetUrl}" 
                   style="display:inline-block;padding:12px 24px;background:#2563eb;color:#fff;text-decoration:none;border-radius:5px;font-weight:bold;margin:20px 0;">
                    Reset Password
                </a>
                <p style="color: #666; font-size: 14px;">
                    This link will expire in ${expiryTime}. If you didn't request this reset, please ignore this email.
                </p>
            </div>
        </div>`;
    }
}

// Export as singleton instance
export default new OTPService();

















// import nodemailer from 'nodemailer';
// import { htmlToText } from 'html-to-text';

// class EmailService {
//     constructor() {
//         this.otpStorage = new Map();
//         this.otpExpiryTime = 10 * 60 * 1000; // 10 minutes
//         this.transporter = null;
//         this.initializeEmailService();
//     }

//     initializeEmailService() {
//         console.log('\n🔧 ===== EMAIL SERVICE INITIALIZATION =====');

//         if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
//             try {
//                 this.transporter = nodemailer.createTransport({
//                     service: 'gmail',
//                     auth: {
//                         user: process.env.EMAIL_USER,
//                         pass: process.env.EMAIL_PASS,
//                     },
//                     pool: true,
//                     maxConnections: 5,
//                     rateDelta: 1000,
//                     rateLimit: 5
//                 });

//                 // Verify connection configuration
//                 this.transporter.verify((error, success) => {
//                     if (error) {
//                         console.log('❌ Email Service Connection FAILED:', error.message);
//                         this.transporter = null;
//                     } else {
//                         console.log('✅ Email Service: Connected successfully!');
//                         console.log('   📧 From:', process.env.EMAIL_USER);
//                         console.log('   🌍 Ready to send emails');
//                     }
//                 });

//             } catch (error) {
//                 console.error('❌ Email Service: Failed to initialize -', error.message);
//                 this.transporter = null;
//             }
//         } else {
//             console.log('❌ Email credentials missing in .env file');
//             console.log('EMAIL_USER:', process.env.EMAIL_USER ? '✅ Present' : '❌ Missing');
//             console.log('EMAIL_PASS:', process.env.EMAIL_PASS ? '✅ Present' : '❌ Missing');
//             this.transporter = null;
//         }

//         console.log('🔧 ===== INITIALIZATION COMPLETE =====\n');
//     }

//     // OTP Management Methods
//     generateOTP() {
//         return Math.floor(100000 + Math.random() * 900000).toString();
//     }

//     storeOTP(identifier, otp, type = "email") {
//         const key = `${type}:${identifier}`;

//         this.otpStorage.set(key, {
//             otp,
//             expiry: Date.now() + this.otpExpiryTime,
//             attempts: 0,
//             maxAttempts: 5,
//             createdAt: Date.now()
//         });

//         this.cleanupExpiredOTPs();
//         return { otp, expiry: this.otpExpiryTime };
//     }

//     getOTP(identifier, type = "email") {
//         const key = `${type}:${identifier}`;
//         const data = this.otpStorage.get(key);

//         if (!data || Date.now() > data.expiry) {
//             this.otpStorage.delete(key);
//             return null;
//         }
//         return data;
//     }

//     verifyOTP(identifier, otp, type = "email") {
//         const key = `${type}:${identifier}`;
//         const data = this.otpStorage.get(key);

//         if (!data) {
//             return { 
//                 success: false, 
//                 message: "OTP not found or expired",
//                 code: "OTP_NOT_FOUND"
//             };
//         }

//         if (Date.now() > data.expiry) {
//             this.otpStorage.delete(key);
//             return { 
//                 success: false, 
//                 message: "OTP expired", 
//                 code: "OTP_EXPIRED" 
//             };
//         }

//         if (data.attempts >= data.maxAttempts) {
//             this.otpStorage.delete(key);
//             return { 
//                 success: false, 
//                 message: "Maximum attempts exceeded", 
//                 code: "MAX_ATTEMPTS" 
//             };
//         }

//         if (data.otp === otp) {
//             this.otpStorage.delete(key);
//             return { 
//                 success: true, 
//                 message: "OTP verified successfully",
//                 code: "SUCCESS" 
//             };
//         }

//         data.attempts++;
//         const remainingAttempts = data.maxAttempts - data.attempts;
        
//         return { 
//             success: false, 
//             message: `Invalid OTP. ${remainingAttempts} attempts remaining`,
//             code: "INVALID_OTP",
//             remainingAttempts 
//         };
//     }

//     cleanupExpiredOTPs() {
//         const now = Date.now();
//         for (const [key, data] of this.otpStorage.entries()) {
//             if (now > data.expiry) {
//                 this.otpStorage.delete(key);
//             }
//         }
//     }

//     // Email Sending Methods
//     async sendEmail(to, subject, htmlContent, options = {}) {
//         const { from = `"HealthCare+" <${process.env.EMAIL_USER}>`, text } = options;

//         console.log(`\n📧 ===== ATTEMPTING TO SEND EMAIL =====`);
//         console.log(`   To: ${to}`);
//         console.log(`   Subject: ${subject}`);

//         if (this.transporter) {
//             console.log('   🔄 Sending via Email Service...');
//             try {
//                 const mailOptions = {
//                     from,
//                     to,
//                     subject,
//                     html: htmlContent,
//                     text: text || this.generateText(htmlContent),
//                     ...options
//                 };

//                 const result = await this.transporter.sendMail(mailOptions);

//                 console.log('   ✅ SUCCESS: Email sent!');
//                 console.log('   📨 Message ID:', result.messageId);

//                 return { 
//                     success: true, 
//                     message: "Email sent successfully",
//                     messageId: result.messageId,
//                     service: "email"
//                 };

//             } catch (error) {
//                 console.log('❌ Email Service Error:', error.message);
//                 return this.fallbackToSimulation(to, subject, htmlContent);
//             }
//         }

//         return this.fallbackToSimulation(to, subject, htmlContent);
//     }

//     fallbackToSimulation(to, subject, htmlContent) {
//         console.log('🎭 Simulation mode - No email service available');
//         console.log(`💡 Email Details:`);
//         console.log(`   To: ${to}`);
//         console.log(`   Subject: ${subject}`);
//         console.log(`   Content: ${this.generateText(htmlContent).substring(0, 100)}...`);

//         return {
//             success: true,
//             simulated: true,
//             message: "Email would be sent (simulation mode)",
//             service: "simulation"
//         };
//     }

//     generateText(html) {
//         return htmlToText(html, {
//             wordwrap: 130,
//             selectors: [
//                 { selector: 'a', options: { hideLinkHrefIfSameAsText: true } },
//                 { selector: 'img', format: 'skip' }
//             ]
//         });
//     }

//     // Specific Email Templates
//     async sendVerificationEmail(email, token, userType = 'patient') {
//         let subject, htmlContent;

//         if (userType === 'doctor') {
//             const verificationUrl = `${process.env.FRONTEND_URL}/doctor/verify-email?token=${token}`;
//             subject = 'Verify Your Doctor Account - HealthCare+';
//             htmlContent = this.generateDoctorVerificationTemplate(verificationUrl);
//         } else {
//             subject = 'Verify Your Account - HealthCare+';
//             htmlContent = this.generatePatientVerificationTemplate(token);
//         }

//         return await this.sendEmail(email, subject, htmlContent);
//     }

//     async sendPasswordResetEmail(email, token, userType = 'patient') {
//         const resetUrl = userType === 'doctor'
//             ? `${process.env.FRONTEND_URL}/doctor/reset-password?token=${token}`
//             : `${process.env.FRONTEND_URL}/reset-password/${token}`;

//         const subject = userType === 'doctor'
//             ? 'Password Reset Request - Doctor Account - HealthCare+'
//             : 'Password Reset Request - HealthCare+';

//         const htmlContent = this.generatePasswordResetTemplate(resetUrl, userType);

//         return await this.sendEmail(email, subject, htmlContent);
//     }

//     async sendOTPEmail(email, otp) {
//         const subject = 'Your HealthCare+ Verification Code';
//         const htmlContent = this.generateOTPEmailTemplate(otp);

//         // Store OTP before sending
//         this.storeOTP(email, otp, "email");
        
//         return await this.sendEmail(email, subject, htmlContent);
//     }

//     async generateAndSendOTP(email) {
//         const otp = this.generateOTP();
//         return await this.sendOTPEmail(email, otp);
//     }

//     verifyEmailOTP(email, otp) {
//         return this.verifyOTP(email, otp, "email");
//     }

//     // Email Templates
//     generateOTPEmailTemplate(otp) {
//         return `
//         <!DOCTYPE html>
//         <html>
//         <head>
//             <style>
//                 body { font-family: Arial, sans-serif; margin: 0; padding: 20px; background-color: #f5f5f5; }
//                 .container { max-width: 600px; margin: 0 auto; background: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
//                 .header { text-align: center; margin-bottom: 30px; }
//                 .otp-code { font-size: 32px; font-weight: bold; color: #4f46e5; text-align: center; margin: 20px 0; letter-spacing: 5px; }
//                 .footer { margin-top: 30px; text-align: center; color: #666; font-size: 14px; }
//             </style>
//         </head>
//         <body>
//             <div class="container">
//                 <div class="header">
//                     <h2 style="color: #4f46e5; margin: 0;">HealthCare+</h2>
//                     <p style="color: #666; margin: 10px 0 0 0;">Email Verification</p>
//                 </div>
                
//                 <p>Hello,</p>
//                 <p>Please use the following verification code to complete your action:</p>
                
//                 <div class="otp-code">${otp}</div>
                
//                 <p>This code will expire in 10 minutes.</p>
//                 <p>If you didn't request this code, please ignore this email.</p>
                
//                 <div class="footer">
//                     <p>Thank you,<br>The HealthCare+ Team</p>
//                 </div>
//             </div>
//         </body>
//         </html>`;
//     }

//     generateDoctorVerificationTemplate(verificationUrl) {
//         return `
//         <!DOCTYPE html>
//         <html>
//         <head>
//             <style>
//                 body { font-family: Arial, sans-serif; margin: 0; padding: 20px; background-color: #f5f5f5; }
//                 .container { max-width: 600px; margin: 0 auto; background: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
//                 .button { display: inline-block; padding: 12px 30px; background: #4f46e5; color: white; text-decoration: none; border-radius: 5px; font-weight: bold; }
//                 .footer { margin-top: 30px; text-align: center; color: #666; font-size: 14px; }
//             </style>
//         </head>
//         <body>
//             <div class="container">
//                 <h2 style="color: #4f46e5; text-align: center;">Welcome to HealthCare+ Doctor Portal</h2>
                
//                 <p>Dear Doctor,</p>
//                 <p>Thank you for registering with HealthCare+. To complete your account setup and start using our platform, please verify your email address.</p>
                
//                 <div style="text-align: center; margin: 30px 0;">
//                     <a href="${verificationUrl}" class="button">Verify Email Address</a>
//                 </div>
                
//                 <p>If the button doesn't work, copy and paste this link into your browser:</p>
//                 <p style="word-break: break-all; color: #4f46e5;">${verificationUrl}</p>
                
//                 <div class="footer">
//                     <p>Welcome to the HealthCare+ medical community!<br>The HealthCare+ Team</p>
//                 </div>
//             </div>
//         </body>
//         </html>`;
//     }

//     generatePatientVerificationTemplate(token) {
//         return `
//         <!DOCTYPE html>
//         <html>
//         <head>
//             <style>
//                 body { font-family: Arial, sans-serif; margin: 0; padding: 20px; background-color: #f5f5f5; }
//                 .container { max-width: 600px; margin: 0 auto; background: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
//                 .verification-code { font-size: 24px; font-weight: bold; color: #4f46e5; text-align: center; margin: 20px 0; padding: 15px; background: #f8fafc; border-radius: 5px; }
//                 .footer { margin-top: 30px; text-align: center; color: #666; font-size: 14px; }
//             </style>
//         </head>
//         <body>
//             <div class="container">
//                 <h2 style="color: #4f46e5; text-align: center;">Welcome to HealthCare+</h2>
                
//                 <p>Hello,</p>
//                 <p>Thank you for choosing HealthCare+. Use the verification code below to complete your registration:</p>
                
//                 <div class="verification-code">${token}</div>
                
//                 <p>Enter this code in the verification page to activate your account.</p>
//                 <p>This code will expire in 10 minutes.</p>
                
//                 <div class="footer">
//                     <p>Thank you for joining HealthCare+!<br>The HealthCare+ Team</p>
//                 </div>
//             </div>
//         </body>
//         </html>`;
//     }

//     generatePasswordResetTemplate(resetUrl, userType) {
//         const userRole = userType === 'doctor' ? 'Doctor' : 'User';
        
//         return `
//         <!DOCTYPE html>
//         <html>
//         <head>
//             <style>
//                 body { font-family: Arial, sans-serif; margin: 0; padding: 20px; background-color: #f5f5f5; }
//                 .container { max-width: 600px; margin: 0 auto; background: white; padding: 30px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
//                 .button { display: inline-block; padding: 12px 30px; background: #dc2626; color: white; text-decoration: none; border-radius: 5px; font-weight: bold; }
//                 .footer { margin-top: 30px; text-align: center; color: #666; font-size: 14px; }
//             </style>
//         </head>
//         <body>
//             <div class="container">
//                 <h2 style="color: #dc2626; text-align: center;">Password Reset Request</h2>
                
//                 <p>Hello ${userRole},</p>
//                 <p>We received a request to reset your password for your HealthCare+ account.</p>
                
//                 <div style="text-align: center; margin: 30px 0;">
//                     <a href="${resetUrl}" class="button">Reset Your Password</a>
//                 </div>
                
//                 <p>If the button doesn't work, copy and paste this link into your browser:</p>
//                 <p style="word-break: break-all; color: #4f46e5;">${resetUrl}</p>
                
//                 <p><strong>Important:</strong> This link will expire in ${userType === 'doctor' ? '30 minutes' : '1 hour'}.</p>
//                 <p>If you didn't request this reset, please ignore this email and your password will remain unchanged.</p>
                
//                 <div class="footer">
//                     <p>Stay secure,<br>The HealthCare+ Team</p>
//                 </div>
//             </div>
//         </body>
//         </html>`;
//     }

//     // Utility Methods
//     getOTPStats() {
//         this.cleanupExpiredOTPs();
//         return {
//             totalActiveOTPs: this.otpStorage.size,
//             storageSize: this.otpStorage.size
//         };
//     }

//     clearExpiredOTPs() {
//         const beforeSize = this.otpStorage.size;
//         this.cleanupExpiredOTPs();
//         const cleared = beforeSize - this.otpStorage.size;
//         return { cleared, remaining: this.otpStorage.size };
//     }
// }

// // Create singleton instance
// const emailService = new EmailService();

// // Export individual functions for backward compatibility
// export const sendVerificationEmail = (email, token, userType = 'patient') => 
//     emailService.sendVerificationEmail(email, token, userType);

// export const sendPasswordResetEmail = (email, token, userType = 'patient') => 
//     emailService.sendPasswordResetEmail(email, token, userType);

// export const sendOTPEmail = (email, otp) => 
//     emailService.sendOTPEmail(email, otp);

// export const generateAndSendOTP = (email) => 
//     emailService.generateAndSendOTP(email);

// export const verifyEmailOTP = (email, otp) => 
//     emailService.verifyEmailOTP(email, otp);

// export const getOTPStats = () => 
//     emailService.getOTPStats();

// export const clearExpiredOTPs = () => 
//     emailService.clearExpiredOTPs();

// // Export the main service as default
// export default emailService;