const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

// Common styling for consistency
const getEmailHeader = (title) => `
<div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; color: #111827; background-color: #ffffff; border: 1px solid #f3f4f6;">
    <div style="text-align: center; padding-bottom: 20px; border-bottom: 1px solid #e5e7eb; margin-bottom: 30px;">
        <h1 style="font-family: 'Playfair Display', serif; margin: 0; font-size: 28px; font-weight: 700; letter-spacing: 2px;">FASHION FLAIR</h1>
        <p style="margin: 5px 0 0; font-size: 14px; color: #6b7280; letter-spacing: 1px; text-transform: uppercase;">Premium Men's Clothing</p>
    </div>
    <h2 style="font-size: 20px; font-weight: 600; text-align: center; margin-bottom: 30px; letter-spacing: 0.5px;">${title}</h2>
`;

const getEmailFooter = () => `
    <div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #e5e7eb; text-align: center;">
        <p style="font-size: 12px; color: #9ca3af; line-height: 1.6;">
            If you have any questions, reply to this email or contact us at <a href="mailto:support@fashionflair.com" style="color: #000000; text-decoration: none; border-bottom: 1px solid #d4af37;">support@fashionflair.com</a>
            <br/><br/>
            © ${new Date().getFullYear()} Fashion Flair. All rights reserved.
        </p>
    </div>
</div>
`;

const sendOrderConfirmationEmail = async (order) => {
    try {
        const productRows = order.products.map(item => `
            <tr>
                <td style="padding: 15px 0; border-bottom: 1px solid #f3f4f6;">
                    <div style="display: flex; align-items: center;">
                        <img src="${item.image}" alt="${item.name}" style="width: 60px; height: 80px; object-fit: cover; border: 1px solid #e5e7eb;" />
                        <div style="margin-left: 15px;">
                            <p style="margin: 0; font-weight: 600; font-size: 14px;">${item.name}</p>
                            <p style="margin: 5px 0 0; font-size: 12px; color: #6b7280;">Size: ${item.size} | Color: ${item.color || 'N/A'}</p>
                            <p style="margin: 5px 0 0; font-size: 12px; color: #6b7280;">Qty: ${item.qty}</p>
                        </div>
                    </div>
                </td>
                <td style="padding: 15px 0; border-bottom: 1px solid #f3f4f6; text-align: right; font-weight: 500;">
                    ₹${(item.price * item.qty).toLocaleString('en-IN')}
                </td>
            </tr>
        `).join('');

        const html = `
            ${getEmailHeader('Order Confirmation')}
            <div style="padding: 0 20px;">
                <p style="font-size: 16px; margin: 0 0 20px;">Hi ${order.customerName},</p>
                <p style="font-size: 15px; line-height: 1.6; color: #4b5563; margin: 0 0 30px;">
                    Thank you for choosing Fashion Flair. We've received your order and are getting it ready for you. We will notify you once it ships.
                </p>
                
                <div style="background-color: #f9fafb; padding: 20px; margin-bottom: 30px;">
                    <p style="margin: 0 0 10px; font-size: 13px; color: #6b7280; text-transform: uppercase;">Order Number</p>
                    <p style="margin: 0; font-size: 16px; font-weight: 600; letter-spacing: 1px;">${order.orderId}</p>
                </div>

                <h3 style="font-size: 14px; text-transform: uppercase; color: #9ca3af; letter-spacing: 1px; border-bottom: 1px solid #e5e7eb; padding-bottom: 10px; margin-bottom: 0;">Order Summary</h3>
                <table style="width: 100%; border-collapse: collapse; margin-bottom: 30px;">
                    <tbody>
                        ${productRows}
                    </tbody>
                    <tfoot>
                        <tr>
                            <td style="padding: 15px 0; text-align: right; font-weight: 600; font-size: 16px;">Total Amount:</td>
                            <td style="padding: 15px 0; text-align: right; font-weight: 600; font-size: 16px;">₹${order.totalAmount.toLocaleString('en-IN')}</td>
                        </tr>
                    </tfoot>
                </table>

                <div style="margin-bottom: 30px;">
                    <h3 style="font-size: 14px; text-transform: uppercase; color: #9ca3af; letter-spacing: 1px; margin-bottom: 10px;">Delivery Details</h3>
                    <p style="margin: 0; font-size: 14px; line-height: 1.6; color: #4b5563;">
                        ${order.customerName}<br/>
                        ${order.address}<br/>
                        ${order.city}, ${order.state} - ${order.pincode}
                    </p>
                </div>
            </div>
            ${getEmailFooter()}
        `;

        await transporter.sendMail({
            from: '"Fashion Flair" <teamfashionflair@gmail.com>',
            to: order.email,
            subject: "Your Order with Fashion Flair is Confirmed",
            html: html
        });
        console.log(`Order confirmation email sent to ${order.email}`);
    } catch (error) {
        console.error("Error sending order confirmation email:", error);
    }
};

const sendOrderStatusEmail = async (order, status) => {
    try {
        let title = '';
        let message = '';
        let subject = '';

        if (status === 'Shipped') {
            subject = "Your Fashion Flair Order Has Been Shipped";
            title = "Order Shipped";
            message = `Good news! Your order <strong>${order.orderId}</strong> has been carefully packed and shipped. It will reach you within 3-5 business days.`;
        } else if (status === 'Delivered') {
            subject = "Your Order Has Been Delivered";
            title = "Order Delivered";
            message = `Your order <strong>${order.orderId}</strong> was delivered successfully! We hope you love your new premium garments. Thank you for shopping with Fashion Flair.`;
        } else {
            return; // Don't send emails for other statuses
        }

        const html = `
            ${getEmailHeader(title)}
            <div style="padding: 0 20px;">
                <p style="font-size: 16px; margin: 0 0 20px;">Hi ${order.customerName},</p>
                <p style="font-size: 15px; line-height: 1.6; color: #4b5563; margin: 0 0 30px;">
                    ${message}
                </p>
                ${status === 'Shipped' ? `
                    <div style="text-align: center; margin: 40px 0;">
                        <a href="http://localhost:3000" style="background-color: #000000; color: #ffffff; padding: 14px 28px; text-decoration: none; font-size: 14px; font-weight: 600; letter-spacing: 2px; text-transform: uppercase; border-radius: 2px; display: inline-block;">Continue Shopping</a>
                    </div>
                ` : ''}
            </div>
            ${getEmailFooter()}
        `;

        await transporter.sendMail({
            from: '"Fashion Flair" <teamfashionflair@gmail.com>',
            to: order.email,
            subject: subject,
            html: html
        });
        console.log(`Order status (${status}) email sent to ${order.email}`);
    } catch (error) {
        console.error(`Error sending status email for ${order.orderId}:`, error);
    }
};

module.exports = {
    sendOrderConfirmationEmail,
    sendOrderStatusEmail
};
