# AWS SES Email Configuration Guide

## Overview
This application now sends order confirmation emails via AWS SES (Simple Email Service) when orders are successfully paid through Cashfree.

## Required Setup

### 1. AWS SES Configuration

#### Create AWS Account & SES Access
1. Go to [AWS Console](https://console.aws.amazon.com/)
2. Navigate to **Simple Email Service (SES)**
3. Ensure you're in the correct region (default: us-east-1)

#### Verify Email Address
1. In SES dashboard, go to **Verified identities**
2. Click **Create identity**
3. Choose **Email address** as the identity type
4. Enter your email: `noreply@lagorithreads.co.in` (or your desired sender email)
5. Click **Create identity**
6. Check the verification email and click the confirmation link
7. Your email will now show as "Verified"

#### Create IAM User for SES (Recommended for Security)
1. Go to **IAM Dashboard**
2. Click **Users** → **Create user**
3. Enter username: `lagorithreads-ses-user`
4. Attach policy: **AmazonSESFullAccess** (or create custom policy)
5. Generate access key and secret key
6. Copy the credentials

### 2. Environment Variables

Add the following variables to your project settings:

\`\`\`
AWS_ACCESS_KEY_ID=your_aws_access_key_id
AWS_SECRET_ACCESS_KEY=your_aws_secret_access_key
AWS_REGION=us-east-1 (or your preferred region)
AWS_SES_FROM_EMAIL=noreply@lagorithreads.co.in
\`\`\`

### 3. Production Mode (Sandbox Exit)
By default, AWS SES operates in **Sandbox Mode** which has restrictions:
- Can only send to verified email addresses
- Limited email rate (1 email/second)
- Limited daily sending quota

To remove these limitations:
1. Go to SES Dashboard
2. Navigate to **Account dashboard**
3. Request production access (send email quota increase)
4. Provide use case details
5. AWS will review and approve (usually within 24 hours)

## How It Works

When an order is confirmed through the payment verification endpoint:

1. **Order Payment Verified**: The `/api/payment/verify-payment` endpoint receives the order ID from Cashfree
2. **Order Status Updated**: Order status in Sanity is updated to `payment_confirmed`
3. **Email Generated**: 
   - HTML email with formatted order details
   - Plain text version for email clients that don't support HTML
4. **Email Sent**: AWS SES sends the confirmation email to the customer
5. **Error Handling**: If email fails, the order is still confirmed (user can still see order on success page)

## Email Template

The order confirmation email includes:
- Order number and ID
- Order date
- Itemized list of products with quantities and prices
- Shipping address
- Order total
- Link to track order status
- Support contact information

## Testing

### Test in Sandbox Mode
1. Verify your personal email in AWS SES
2. Update `AWS_SES_FROM_EMAIL` to the verified email
3. Update your app's customer email to your verified email
4. Complete a test order
5. Check your email inbox for confirmation

### Monitor Email Delivery
1. Go to SES Dashboard
2. Check **Send statistics** for delivery metrics
3. Review **Bounce and Complaint rates**

## Troubleshooting

### Email Not Sending
- **Check credentials**: Verify AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY are correct
- **Check region**: Ensure AWS_REGION matches where SES is configured
- **Check verification**: Email must be verified in AWS SES
- **Check IAM permissions**: User must have SES permissions
- **Check logs**: Review application logs for specific error messages

### Email Going to Spam
- Add SPF and DKIM records for your domain
- Use domain-based email (not generic email providers)
- Maintain good bounce rates
- Include unsubscribe option for bulk emails

### Sandbox Limitations
If you're in sandbox mode and can't send emails:
1. Verify all recipient email addresses in AWS SES
2. Request production access to remove restrictions
3. Follow AWS guidelines to get approved

## Cost

AWS SES pricing:
- **$0.10 per 1,000 emails** for on-premises mailbox connections
- **Free tier**: 62,000 emails/month for first 12 months (if using EC2)
- No charge for rejected emails

## Security Best Practices

1. **Use IAM user**: Don't use root AWS credentials
2. **Rotate keys**: Regularly rotate access keys
3. **Use environment variables**: Never hardcode credentials
4. **Limit permissions**: Only grant SES permissions, not full AWS access
5. **Monitor usage**: Set up CloudWatch alerts for unusual activity

## Next Steps

1. Set up AWS SES as described above
2. Add environment variables to your Vercel project
3. Deploy the application
4. Test with a sample order
5. Monitor email delivery metrics
