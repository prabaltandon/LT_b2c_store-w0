import { SESClient, SendEmailCommand } from '@aws-sdk/client-ses'

interface EmailOptions {
  to: string
  subject: string
  htmlBody: string
  textBody: string
}

/**
 * Initialize AWS SES client
 */
function getSESClient(): SESClient {
  const region = process.env.AWS_REGION || 'us-east-1'
  const accessKeyId = process.env.AWS_ACCESS_KEY_ID
  const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY

  if (!accessKeyId || !secretAccessKey) {
    throw new Error('AWS credentials not configured. Set AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY.')
  }

  return new SESClient({
    region,
    credentials: {
      accessKeyId,
      secretAccessKey,
    },
  })
}

/**
 * Send email via AWS SES
 */
export async function sendEmailViaSES(options: EmailOptions): Promise<string> {
  try {
    const fromEmail = process.env.AWS_SES_FROM_EMAIL || 'noreply@lagorithreads.co.in'

    if (!options.to) {
      throw new Error('Recipient email is required')
    }

    console.log('[v0] Sending email via AWS SES to:', options.to)

    const client = getSESClient()

    const command = new SendEmailCommand({
      Source: fromEmail,
      Destination: {
        ToAddresses: [options.to],
      },
      Message: {
        Subject: {
          Data: options.subject,
          Charset: 'UTF-8',
        },
        Body: {
          Html: {
            Data: options.htmlBody,
            Charset: 'UTF-8',
          },
          Text: {
            Data: options.textBody,
            Charset: 'UTF-8',
          },
        },
      },
    })

    const response = await client.send(command)

    console.log('[v0] Email sent successfully via AWS SES:', response.MessageId)
    return response.MessageId || ''
  } catch (error) {
    console.error('[v0] Error sending email via AWS SES:', error)
    throw error
  }
}

/**
 * Send order confirmation email with invoice
 */
export async function sendOrderConfirmationEmail(
  customerEmail: string,
  orderNumber: string,
  subject: string,
  htmlBody: string,
  textBody: string
): Promise<void> {
  try {
    await sendEmailViaSES({
      to: customerEmail,
      subject: subject || `Order Confirmation - ${orderNumber}`,
      htmlBody,
      textBody,
    })

    console.log('[v0] Order confirmation email sent successfully to:', customerEmail)
  } catch (error) {
    console.error('[v0] Error sending order confirmation email:', error)
    throw error
  }
}
