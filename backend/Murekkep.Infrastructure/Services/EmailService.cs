using MailKit.Net.Smtp;
using MailKit.Security;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using MimeKit;
using Murekkep.Application.Interfaces;

namespace Murekkep.Infrastructure.Services;

public class EmailService : IEmailService
{
    private readonly IConfiguration _configuration;
    private readonly ILogger<EmailService> _logger;

    public EmailService(IConfiguration configuration, ILogger<EmailService> logger)
    {
        _configuration = configuration;
        _logger = logger;
    }

    public async Task SendEmailAsync(string to, string subject, string body)
    {
        try
        {
            var emailConfig = _configuration.GetSection("SmtpSettings");

            var emailMessage = new MimeMessage();
            emailMessage.From.Add(new MailboxAddress(emailConfig["SenderName"], emailConfig["SenderEmail"]));
            emailMessage.To.Add(new MailboxAddress("", to));
            emailMessage.Subject = subject;

            var bodyBuilder = new BodyBuilder { HtmlBody = body };
            emailMessage.Body = bodyBuilder.ToMessageBody();

            using var client = new SmtpClient();
            
            // For dev/test, use StartTls or Auto
            await client.ConnectAsync(emailConfig["Server"], int.Parse(emailConfig["Port"]!), SecureSocketOptions.Auto);
            await client.AuthenticateAsync(emailConfig["Username"], emailConfig["Password"]);
            
            await client.SendAsync(emailMessage);
            await client.DisconnectAsync(true);

            _logger.LogInformation("Email successfully sent to {to}", to);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "An error occurred while sending email to {to}", to);
            // Non-critical operation, we can just log and let it go, or throw if required
        }
    }
}
