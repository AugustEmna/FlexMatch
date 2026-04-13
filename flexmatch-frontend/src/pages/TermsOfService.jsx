import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { useTheme } from "../contexts/ThemeContext";

export function TermsOfService() {
  const { colors, isDark } = useTheme();
  const [expandedSections, setExpandedSections] = useState(new Set());

  const sections = [
    {
      id: "acceptance",
      title: "1. Acceptance of Terms",
      content: `By accessing and using FlexMatch ("Service"), you accept and agree to be bound by the terms and provision of this agreement. If you do not agree to abide by the above, please do not use this service.

FlexMatch reserves the right to modify these Terms of Service at any time without notice. Continued use of the Service following any such modification constitutes your acceptance of the new terms.`
    },
    {
      id: "description",
      title: "2. Service Description",
      content: `FlexMatch is an AI-powered gym management platform that allows:
- Clients to discover gyms, book fitness classes, and manage their bookings
- Gym owners to manage their facilities, services, and members
- Administrators to oversee the platform

The Service is provided on an "as-is" basis without warranties or conditions of any kind. We reserve the right to modify, suspend, or discontinue the Service at any time.`
    },
    {
      id: "account",
      title: "3. User Accounts",
      content: `**A. Registration Requirements:**
You must be at least 18 years old to create an account. You are responsible for providing accurate, complete, and current information during registration.

**B. Account Security:**
- You are responsible for maintaining the confidentiality of your login credentials
- You agree to notify FlexMatch immediately of any unauthorized use
- You are fully responsible for all activities that occur under your account
- We reserve the right to refuse or cancel accounts at our discretion

**C. Account Types:**
- **Clients:** Individuals seeking fitness services
- **Gym Owners:** Business entities managing fitness facilities
- **Admins:** FlexMatch staff managing the platform

Each user must select only one role. Using multiple accounts or fraudulent accounts is prohibited.`
    },
    {
      id: "booking",
      title: "4. Booking and Payments",
      content: `**A. Booking Policy:**
- Bookings are confirmed when payment is successfully processed
- Clients are responsible for arriving on time for booked sessions
- Current occupancy limits and availability may change

**B. Cancellation and Refunds:**
- Cancellations made 24 hours before the session are eligible for full refund/credit
- Cancellations within 24 hours forfeit the session fee
- No-shows result in session loss without refund (unless gym owner permits otherwise)
- Gym owners manage individual cancellation policies

**C. Payment Processing:**
- All payments are processed through secure payment gateways (Flouci, etc.)
- Payment information is never stored on FlexMatch servers
- You are responsible for providing valid payment information
- Disputed transactions must be reported within 30 days
- Prices displayed may vary by location, service, and promotions

**D. Membership Terms:**
- Memberships auto-renew on the specified date unless cancelled
- Cancellation must be submitted at least 14 days before renewal
- Prorated refunds are not provided for mid-cycle cancellations`
    },
    {
      id: "conduct",
      title: "5. User Conduct",
      content: `You agree that you will not, in using the Service:

- Violate any applicable local, state, national, or international law
- Harass, threaten, embarrass, or cause distress or discomfort to any person
- Transmit malicious code or malware
- Spam or send unsolicited communications
- Attempt to gain unauthorized access to the Service
- Use the Service for commercial purposes without authorization
- Modify, copy, or create derivative works of the Service
- Resolve disputes through legal action rather than FlexMatch's dispute resolution process (except for equitable relief)
- Impersonate any person or entity
- Post false, misleading, or defamatory content
- Share another person's personal information without consent
- Engage in fraud or deceptive practices

Violations may result in account suspension or termination without refund.`
    },
    {
      id: "gym_owner",
      title: "6. Gym Owner Responsibilities",
      content: `Gym owners using FlexMatch agree to:

- Maintain accurate and current information about their facility
- Honor all valid bookings made through the Service
- Comply with all local health, safety, and business regulations
- Provide the services exactly as described
- Maintain liability insurance for their facility
- Resolve disputes professionally and promptly
- Not engage in discriminatory practices
- Provide a safe, clean, and welcoming environment
- Respect the privacy and dignity of all clients
- Notify clients of schedule changes or closures in advance (minimum 24 hours when possible)

FlexMatch is not responsible for disputes between gym owners and clients beyond mediation services.`
    },
    {
      id: "client",
      title: "7. Client Responsibilities",
      content: `Clients using FlexMatch agree to:

- Comply with all gym rules and policies
- Use equipment properly and safely under instruction
- Not disrupt other members or staff
- Respect health and safety guidelines
- Accept responsibility for personal injuries or property damage resulting from their negligence
- Not record or photograph without permission
- Maintain appropriate conduct in all communications

Clients who violate these terms may be banned from the gym or platform.`
    },
    {
      id: "ai",
      title: "8. AI Analytics and Services",
      content: `FlexMatch uses artificial intelligence to provide:
- Popular class recommendations
- Peak hours analysis
- Capacity estimation
- Revenue forecasting
- Personalized gym recommendations

**Terms for AI Services:**
- Predictions are estimates based on historical data and are not guaranteed
- AI models are trained on aggregated, anonymized data
- Individual data is not used to train AI models without explicit consent
- We reserve the right to improve or modify AI algorithms
- AI recommendations are provided for informational purposes only`
    },
    {
      id: "liability",
      title: "9. Limitation of Liability",
      content: `TO THE FULLEST EXTENT PERMITTED BY LAW:

- FlexMatch is provided "as-is" without warranties of any kind
- We do not warrant that the Service will be error-free or uninterrupted
- We are not liable for indirect, incidental, special, consequential, or punitive damages
- Our total liability shall not exceed the amount you paid in the past 12 months
- We are not liable for injuries, property damage, or health issues resulting from gym use
- You assume all risk in using gyms found through FlexMatch

Some jurisdictions do not allow limitation of liability, so these limitations may not apply to you.`
    },
    {
      id: "indemnity",
      title: "10. Indemnification",
      content: `You agree to indemnify and hold harmless FlexMatch, its owners, operators, and employees from any and all claims, damages, losses, or expenses (including legal fees) arising from:

- Your violation of these Terms of Service
- Your use of the Service in violation of any law
- Your infringement of any third-party rights
- Your content or actions causing harm to others
- Disputes between you and gym owners or other users`
    },
    {
      id: "property",
      title: "11. Intellectual Property",
      content: `All content on FlexMatch (including logos, text, graphics, images) is the property of FlexMatch or its licensors and is protected by copyright and trademark laws.

You may not:
- Reproduce, distribute, or transmit any content
- Modify or create derivative works
- Use content for commercial purposes
- Remove any proprietary notices

User-generated content (reviews, photos, descriptions) you create becomes the property of FlexMatch and may be used in marketing without compensation.`
    },
    {
      id: "links",
      title: "12. Third-Party Links",
      content: `FlexMatch may contain links to third-party websites. We are not responsible for the content, accuracy, or practices of external sites. Your use of third-party services is governed by their terms and privacy policies.

We are not responsible for:
- Any loss or damage caused by third-party sites
- Viruses or malicious content from external links
- Any claims or disputes with third parties`
    },
    {
      id: "dispute",
      title: "13. Dispute Resolution",
      content: `**A. Informal Resolution:**
Before pursuing legal action, you agree to attempt to resolve disputes through good-faith negotiation with FlexMatch. Contact our support team at support@flexmatch.tn.

**B. Mediation:**
If negotiation fails, disputes will be submitted to non-binding mediation in Tunis, Tunisia before any legal action.

**C. Governing Law:**
These Terms are governed by and construed in accordance with the laws of Tunisia, without regard to conflict of law principles.

**D. Jurisdiction:**
You agree to submit to the exclusive jurisdiction of courts in Tunis, Tunisia.

**E. Class Action Waiver:**
You agree not to participate in class actions or class arbitrations against FlexMatch.`
    },
    {
      id: "termination",
      title: "14. Termination",
      content: `**A. Termination by User:**
You may terminate your account at any time by contacting support@flexmatch.tn. Your data will be retained per our Privacy Policy.

**B. Termination by FlexMatch:**
We may terminate your account immediately for:
- Violation of these Terms of Service
- Illegal activity
- Harmful conduct toward others
- Non-payment of fees
- Prolonged inactivity (30+ days)

Upon termination:
- Your access is revoked immediately
- We may retain data per legal requirements
- Refund eligibility depends on the reason for termination`
    },
    {
      id: "changes",
      title: "15. Changes to Terms",
      content: `FlexMatch reserves the right to modify these Terms at any time. Changes are effective immediately upon posting. Your continued use of the Service constitutes acceptance.

Major changes will be communicated via email or a prominent notice on the site. Your acceptance of changes may be required to continue using the Service.`
    },
    {
      id: "contact",
      title: "16. Contact Information",
      content: `For questions about these Terms of Service, please contact:

**FlexMatch Legal Team**
Email: legal@flexmatch.tn
Address: Tunis, Tunisia
Phone: +216 (70) 123-456

**Customer Support**
Email: support@flexmatch.tn

Response Time: We aim to respond to all inquiries within 14 business days.`
    }
  ];

  const toggleSection = (id) => {
    const newExpanded = new Set(expandedSections);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedSections(newExpanded);
  };

  return (
    <div style={{ background: isDark ? "#0F0F0F" : "#FFFFFF", minHeight: "100vh" }}>
      {/* Header */}
      <div
        style={{
          background: isDark ?
            "linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%)" :
            "linear-gradient(135deg, #f5f5f5 0%, #e8e8e8 100%)",
          borderBottom: `1px solid ${isDark ? "#2E2E2E" : "#ddd"}`,
          padding: "60px 20px",
          textAlign: "center"
        }}
      >
        <h1 style={{
          fontSize: "42px",
          fontWeight: "700",
          color: colors.primary || "#E3000F",
          marginBottom: "12px"
        }}>
          Terms of Service
        </h1>
        <p style={{
          fontSize: "16px",
          color: isDark ? "#A0A0A0" : "#666",
          marginBottom: "0"
        }}>
          Last Updated: April 7, 2026
        </p>
      </div>

      {/* Content */}
      <div style={{
        maxWidth: "900px",
        margin: "0 auto",
        padding: "0 20px 60px 20px"
      }}>
        {sections.map(section => (
          <div key={section.id} style={{
            marginBottom: "16px",
            border: `1px solid ${isDark ? "#2E2E2E" : "#ddd"}`,
            borderRadius: "8px",
            overflow: "hidden"
          }}>
            {/* Section Header */}
            <button
              onClick={() => toggleSection(section.id)}
              style={{
                width: "100%",
                padding: "20px",
                background: isDark ? "#1A1A1A" : "#F9F9F9",
                border: "none",
                cursor: "pointer",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                transition: "background 0.2s",
                borderBottom: expandedSections.has(section.id) ?
                  `2px solid ${colors.primary || "#E3000F"}` :
                  "none"
              }}
              onMouseEnter={(e) => !expandedSections.has(section.id) && (e.currentTarget.style.background = isDark ? "#242424" : "#f0f0f0")}
              onMouseLeave={(e) => !expandedSections.has(section.id) && (e.currentTarget.style.background = isDark ? "#1A1A1A" : "#F9F9F9")}
            >
              <h3 style={{
                fontSize: "16px",
                fontWeight: "600",
                color: isDark ? "#FFF" : "#000",
                margin: "0"
              }}>
                {section.title}
              </h3>
              {expandedSections.has(section.id) ?
                <ChevronUp size={20} color={colors.primary || "#E3000F"} /> :
                <ChevronDown size={20} color={isDark ? "#A0A0A0" : "#666"} />
              }
            </button>

            {/* Section Content */}
            {expandedSections.has(section.id) && (
              <div style={{
                padding: "20px",
                background: isDark ? "#0F0F0F" : "#FFFFFF",
                borderTop: `1px solid ${isDark ? "#2E2E2E" : "#ddd"}`
              }}>
                {section.content.split('\n\n').map((paragraph, idx) => (
                  <div key={idx} style={{ marginBottom: "16px", lineHeight: "1.6" }}>
                    {paragraph.split('\n').map((line, lineIdx) => (
                      <div
                        key={lineIdx}
                        style={{
                          color: isDark ? "#D0D0D0" : "#333",
                          fontSize: "14px",
                          fontWeight: line.startsWith('**') && line.endsWith('**') ? "600" : "400",
                          marginBottom: line ? "8px" : "0",
                          marginLeft: line.startsWith('-') ? "20px" : "0"
                        }}
                      >
                        {line.replace(/\*\*/g, '')}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Footer Note */}
      <div style={{
        background: isDark ? "#1A1A1A" : "#F9F9F9",
        borderTop: `1px solid ${isDark ? "#2E2E2E" : "#ddd"}`,
        padding: "40px 20px",
        textAlign: "center"
      }}>
        <p style={{
          maxWidth: "900px",
          margin: "0 auto",
          color: isDark ? "#A0A0A0" : "#666",
          fontSize: "14px",
          lineHeight: "1.6"
        }}>
          By using FlexMatch, you acknowledge that you have read and understood these Terms of Service.
          If you have any questions or concerns, please contact our support team at{" "}
          <span style={{ color: colors.primary || "#E3000F", fontWeight: "600" }}>
            support@flexmatch.tn
          </span>
        </p>
      </div>
    </div>
  );
}
