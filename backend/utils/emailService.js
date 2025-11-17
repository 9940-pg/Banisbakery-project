const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: Number(process.env.EMAIL_PORT),
  secure: Number(process.env.EMAIL_PORT) === 465,
  auth: {
    user: process.env.EMAIL_USERNAME,
    pass: process.env.EMAIL_PASSWORD
  }
});

// Welcome Email HTML Template
const getWelcomeEmailTemplate = (firstName) => {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Welcome to Banis Bakeries</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        body {
            font-family: 'Arial', sans-serif;
            line-height: 1.6;
            color: #333;
            background-color: #f8f9fa;
        }
        .container {
            max-width: 600px;
            margin: 0 auto;
            background-color: #ffffff;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        }
        .header {
            background: linear-gradient(135deg, #8B4513, #D2691E);
            color: white;
            text-align: center;
            padding: 40px 20px;
        }
        .logo {
            font-size: 28px;
            font-weight: bold;
            margin-bottom: 10px;
            text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
        }
        .tagline {
            font-size: 14px;
            opacity: 0.9;
        }
        .content {
            padding: 40px 30px;
        }
        .welcome-message {
            font-size: 24px;
            color: #8B4513;
            margin-bottom: 20px;
            text-align: center;
        }
        .message-body {
            font-size: 16px;
            color: #555;
            margin-bottom: 30px;
            text-align: center;
            line-height: 1.8;
        }
        .features {
            display: table;
            width: 100%;
            margin: 30px 0;
        }
        .feature {
            display: table-cell;
            width: 33.33%;
            text-align: center;
            padding: 20px 10px;
            vertical-align: top;
        }
        .feature-icon {
            width: auto;
            height: auto;
            margin: 0 auto 15px auto;
            display: block;
            font-size: 24px;
            text-align: center;
        }
        .feature-title {
            font-weight: bold;
            color: #8B4513;
            margin-bottom: 8px;
            font-size: 14px;
        }
        .feature-desc {
            font-size: 12px;
            color: #666;
            line-height: 1.4;
        }
        .cta-section {
            background-color: #FFF8DC;
            padding: 30px;
            text-align: center;
            margin: 30px 0;
            border-radius: 8px;
        }
        .cta-button {
            display: inline-block;
            background: linear-gradient(135deg, #8B4513, #D2691E);
            color: white;
            text-decoration: none;
            padding: 15px 30px;
            border-radius: 25px;
            font-weight: bold;
            font-size: 16px;
            margin-top: 15px;
            transition: transform 0.3s ease;
        }
        .cta-button:hover {
            transform: translateY(-2px);
        }
        .footer {
            background-color: #8B4513;
            color: white;
            text-align: center;
            padding: 30px 20px;
            font-size: 14px;
        }
        .social-links {
            margin: 20px 0;
        }
        .social-links a {
            color: white;
            text-decoration: none;
            margin: 0 10px;
            font-weight: bold;
        }
        .discount-banner {
            background: linear-gradient(45deg, #FFD700, #FFA500);
            color: #8B4513;
            text-align: center;
            padding: 15px;
            font-weight: bold;
            font-size: 18px;
        }
        @media only screen and (max-width: 600px) {
            .container {
                width: 100% !important;
            }
            .content {
                padding: 30px 20px !important;
            }
            .features {
                display: block !important;
            }
            .feature {
                display: block !important;
                width: 100% !important;
                margin-bottom: 20px;
            }
        }
    </style>
</head>
<body>
    <div class="container">        
        <div class="header">
            <div class="logo">🥖 Banis Bakeries</div>
            <div class="tagline">Freshly Baked for your taste</div>
        </div>
        
        <div class="content">
            <h1 class="welcome-message">Welcome, ${firstName}! 👋</h1>
            
            <p class="message-body">
                We're thrilled to have you join the Banis Bakeries family! Get ready to experience the finest 
                artisanal breads, pastries, and desserts, all baked fresh daily with premium ingredients and 
                traditional recipes passed down through generations.
            </p>
            
            <div class="features">
                <div class="feature">
                    <div class="feature-icon">🍞</div>
                    <div class="feature-title">Fresh Daily</div>
                    <div class="feature-desc">All items baked fresh every morning using traditional methods</div>
                </div>
                <div class="feature">
                    <div class="feature-icon">🚚</div>
                    <div class="feature-title">Fast Delivery</div>
                    <div class="feature-desc">Same-day delivery available for orders placed before 2 PM</div>
                </div>
                <div class="feature">
                    <div class="feature-icon">⭐</div>
                    <div class="feature-title">Premium Quality</div>
                    <div class="feature-desc">Only the finest ingredients and time-honored recipes</div>
                </div>
            </div>
            
            <div class="cta-section">
                <h3 style="color: #8B4513; margin-bottom: 10px;">Ready to taste perfection?</h3>
                <p style="color: #666; margin-bottom: 15px;">Browse our delicious selection and place your first order today!</p>
                <a href="https://banisbakeries.ae" target="_blank" class="cta-button" style="color: #fff;">Start Shopping Now</a>
            </div>
        </div>
        
        <div class="footer">
            <div class="social-links">
                <a href="#">Facebook</a> | <a href="#">Instagram</a> | <a href="#">Twitter</a>
            </div>
            <p>Banis Bakeries - 123 Baker Street, Dubai, UAE</p>
        </div>
    </div>
</body>
</html>`;
};

// Order Confirmation Email HTML Template
const getOrderConfirmationTemplate = (orderDetails, firstName = null) => {
  const formatCurrency = (amount) => `${parseFloat(amount).toFixed(2)}`;
  
  const orderItemsHtml = orderDetails.orderItems?.map(item => `
    <tr>
        <td style="padding: 15px; border-bottom: 1px solid #eee;">
            <div style="display: flex; align-items: center; justify-content: center; width: 100%;">
                <div style="flex: 1; width: 100%;">
                    <div style="font-weight: bold; color: #333; margin-bottom: 5px;">${item.productName}</div>
                </div>
                <div style="text-align: right; min-width: 100px;">
                    <div style="color: #333;">${item.quantity} × ${formatCurrency(item.productPrice)}</div>
                    <div style="font-weight: bold; color: #8B4513;">${formatCurrency(item.totalPrice)}</div>
                </div>
            </div>
        </td>
    </tr>
  `).join('') || '';

  return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Order Confirmation - Banis Bakeries</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        body {
            font-family: 'Arial', sans-serif;
            background-color: #f8f9fa;
            color: #333;
            line-height: 1.6;
        }
        .container {
            max-width: 600px;
            margin: 0 auto;
            background-color: #ffffff;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        }
        .header {
            background: linear-gradient(135deg, #28a745, #20c997);
            color: white;
            padding: 30px 20px;
            text-align: center;
        }
        .success-icon {
            font-size: 48px;
            margin-bottom: 15px;
        }
        .header h1 {
            font-size: 24px;
            margin-bottom: 10px;
        }
        .order-number {
            font-size: 18px;
            background-color: rgba(255,255,255,0.2);
            padding: 10px 20px;
            border-radius: 20px;
            display: inline-block;
            margin-top: 10px;
        }
        .content {
            padding: 30px;
        }
        .order-info {
            background-color: #f8f9fa;
            padding: 20px;
            border-radius: 8px;
            margin-bottom: 30px;
        }
        .info-row {
            display: flex;
            justify-content: space-between;
            margin-bottom: 10px;
            padding: 5px 0;
        }
        .info-label {
            font-weight: bold;
            color: #666;
        }
        .info-value {
            color: #333;
        }
        .items-section {
            margin: 30px 0;
        }
        .items-title {
            font-size: 20px;
            color: #8B4513;
            margin-bottom: 20px;
            text-align: center;
        }
        .items-table {
            width: 100%;
            border-collapse: collapse;
            background-color: #fff;
            border-radius: 8px;
            overflow: hidden;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        .total-section {
            background-color: #FFF8DC;
            padding: 20px;
            border-radius: 8px;
            margin: 20px 0;
        }
        .total-row {
            display: flex;
            justify-content: space-between;
            margin-bottom: 8px;
        }
        .total-final {
            font-size: 18px;
            font-weight: bold;
            color: #8B4513;
            border-top: 2px solid #8B4513;
            padding-top: 10px;
            margin-top: 10px;
        }
        .delivery-info {
            background: linear-gradient(135deg, #e3f2fd, #bbdefb);
            padding: 20px;
            border-radius: 8px;
            margin: 20px 0;
            text-align: center;
        }
        .delivery-icon {
            font-size: 32px;
            margin-bottom: 10px;
        }
        .tracking-section {
            background-color: #f0f8f0;
            padding: 20px;
            border-radius: 8px;
            text-align: center;
            margin: 20px 0;
        }
        .track-button {
            display: inline-block;
            background: linear-gradient(135deg, #8B4513, #D2691E);
            color: white;
            text-decoration: none;
            padding: 12px 25px;
            border-radius: 20px;
            font-weight: bold;
            margin-top: 15px;
        }
        .footer {
            background-color: #8B4513;
            color: white;
            text-align: center;
            padding: 30px 20px;
        }
        .contact-info {
            margin: 15px 0;
        }
        @media only screen and (max-width: 600px) {
            .container { width: 100% !important; }
            .content { padding: 20px !important; }
            .info-row { flex-direction: column; }
            .info-row .info-value { margin-top: 5px; }
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <div class="success-icon">✅</div>
            <h1>Order Confirmed!</h1>
            <p>Thank you for choosing Banis Bakeries</p>
            <div class="order-number">Order #${orderDetails.orderNumber}</div>
        </div>
        
        <div class="content">
            <div class="order-info">
                <div class="info-row">
                    <span class="info-label">Order Date:&nbsp;</span>
                    <span class="info-value"> ${new Date().toLocaleDateString('en-US', { 
                        weekday: 'long', 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric' 
                    })}</span>
                </div>
                <div class="info-row">
                    <span class="info-label">Customer:&nbsp;</span>
                    <span class="info-value"> ${firstName || 'Valued Customer'}</span>
                </div>
                <div class="info-row">
                    <span class="info-label">Delivery Date:&nbsp;</span>
                    <span class="info-value"> ${orderDetails.deliveryDate ? new Date(orderDetails.deliveryDate).toLocaleDateString('en-US', { 
                        weekday: 'long', 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric' 
                    }) : 'To be confirmed'}</span>
                </div>
                <div class="info-row">
                    <span class="info-label">Total Items:&nbsp;</span>
                    <span class="info-value">${orderDetails.orderItems?.length || 0} items</span>
                </div>
            </div>
            
            <div class="items-section">
                <h2 class="items-title">🧺 Your Delicious Order</h2>
                <table class="items-table">
                    ${orderItemsHtml}
                </table>
            </div>
            
            <div class="total-section">
                <div class="total-row total-final" style="width: 100%; justify-content: center;">
                    <span>Total Amount:&nbsp;</span>
                    <span>${formatCurrency(orderDetails.totalAmount || 0)}</span>
                </div>
            </div>
            
            <div class="delivery-info">
                <div class="delivery-icon">🚚</div>
                <h3 style="color: #1976d2; margin-bottom: 10px;">Delivery Information</h3>
                <p style="color: #666;">
                    Your fresh bakery items will be prepared with care and delivered on your scheduled date.
                    We'll contact you closer to the delivery date with more details.
                </p>
                ${orderDetails.deliveryDate ? 
                    `<p style="margin-top: 10px; font-weight: bold; color: #8B4513;">
                        📅 Scheduled for: ${new Date(orderDetails.deliveryDate).toLocaleDateString('en-US', { 
                            weekday: 'long', 
                            year: 'numeric', 
                            month: 'long', 
                            day: 'numeric' 
                        })}
                    </p>` : ''
                }
            </div>
            
            <div class="tracking-section">
                <h3 style="color: #28a745; margin-bottom: 10px;">📱 Track Your Order</h3>
                <p style="color: #666; margin-bottom: 15px;">Stay updated on your order status in real-time</p>
                <a href="https://banisbakeries.ae" target="_blank" class="track-button" style="color: #fff;">Track Order Status</a>
            </div>
            
            <div style="text-align: center; background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin-top: 30px;">
                <h3 style="color: #8B4513; margin-bottom: 15px;">Need Help?</h3>
                <p style="color: #666; margin-bottom: 10px;">Our customer service team is here to assist you</p>
                <div class="contact-info">
                    📞 <strong>(555) 123-BAKE</strong><br>
                    📧 <strong>orders@banisbakeries.ae</strong><br>
                    🕒 <strong>Mon-Sat: 6AM-8PM, Sun: 7AM-6PM</strong>
                </div>
            </div>
        </div>
        
        <div class="footer">
            <h3 style="margin-bottom: 15px;">🥖 Banis Bakeries</h3>
            <p>Thank you for choosing us for your bakery needs!</p>
            <div style="margin: 20px 0;">
                <a href="#" style="color: #FFE4B5; margin: 0 10px;">Facebook</a> |
                <a href="#" style="color: #FFE4B5; margin: 0 10px;">Instagram</a> |
                <a href="#" style="color: #FFE4B5; margin: 0 10px;">Website</a>
            </div>
            <p style="font-size: 12px; opacity: 0.8; margin-top: 15px;">
                Banis Bakeries - 123 Baker Street, Dubai, UAE<br>
                This is an automated confirmation email for order #${orderDetails.orderNumber}
            </p>
        </div>
    </div>
</body>
</html>`;
};

const sendWelcomeEmail = async (email, firstName) => {
  const mailOptions = {
    from: process.env.FROM_EMAIL,
    to: email,
    subject: '🎉 Welcome to Banis Bakeries!',
    html: getWelcomeEmailTemplate(firstName)
  };
  
  try {
    await transporter.sendMail(mailOptions);
    console.log('Welcome email sent successfully to:', email);
  } catch (error) {
    console.error('Error sending welcome email:', error);
    throw error;
  }
};

const sendOrderConfirmation = async (email, orderDetails, firstName = null) => {
  const mailOptions = {
    from: process.env.FROM_EMAIL,
    to: email,
    subject: `✅ Order Confirmed #${orderDetails.orderNumber} - Banis Bakeries`,
    html: getOrderConfirmationTemplate(orderDetails, firstName)
  };
  
  try {
    await transporter.sendMail(mailOptions);
    console.log('Order confirmation email sent successfully to:', email);
  } catch (error) {
    console.error('Error sending order confirmation email:', error);
    throw error;
  }
};

module.exports = {
  sendWelcomeEmail,
  sendOrderConfirmation
};