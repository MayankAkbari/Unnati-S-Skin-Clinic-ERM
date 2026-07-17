import { NextResponse } from 'next/server';

export async function GET() {
  const spec = {
    openapi: "3.0.3",
    info: {
      title: "Unnati'S Skin Clinic ERM - Enterprise API Specification",
      description: "RESTful OpenAPI 3.0 Documentation for the AI-powered, cloud-native OPD Billing & EHR Platform.",
      version: "1.0.0",
      contact: {
        name: "Unnati'S Skin Clinic Software Architect Team",
        email: "architect@unnatisskinclinic.com"
      }
    },
    servers: [
      { url: "/api/v1", description: "Current Local / Cloud V1 Server" }
    ],
    paths: {
      "/auth": {
        post: {
          summary: "Authenticate User or Verify 2FA OTP",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    action: { type: "string", example: "login" },
                    email: { type: "string", example: "superadmin@unnatisskinclinic.com" },
                    password: { type: "string", example: "hashed_password_super_secure_123" }
                  }
                }
              }
            }
          },
          responses: {
            "200": { description: "Authentication successful, returns JWT & user details" },
            "401": { description: "Unauthorized credentials" }
          }
        }
      },
      "/invoices": {
        get: {
          summary: "Retrieve all OPD invoices with search, status & date filtering",
          parameters: [
            { name: "search", in: "query", schema: { type: "string" }, description: "Invoice no, patient name/mobile" },
            { name: "status", in: "query", schema: { type: "string" }, description: "PAID, PARTIAL, DUE, CANCELLED" },
            { name: "page", in: "query", schema: { type: "integer", default: 1 } }
          ],
          responses: {
            "200": { description: "Returns paginated list of invoices" }
          }
        },
        post: {
          summary: "Generate a new OPD Billing Invoice with auto-calculations",
          responses: {
            "201": { description: "Invoice successfully created" }
          }
        }
      },
      "/invoices/{id}": {
        get: { summary: "Fetch specific invoice details" },
        put: { summary: "Update invoice or record additional payment" },
        delete: { summary: "Soft delete invoice and log audit trail" }
      },
      "/patients": {
        get: { summary: "List or search patient EMR records" },
        post: { summary: "Register a new dermatology patient" }
      },
      "/doctors": {
        get: { summary: "List active dermatologists & fee structures" },
        post: { summary: "Add new specialist doctor" }
      },
      "/services": {
        get: { summary: "Retrieve dermatology procedure & laser catalog" },
        post: { summary: "Create new procedure/consultation service" }
      },
      "/analytics": {
        get: { summary: "Get multi-dimensional practice financial & clinical metrics" }
      },
      "/reports": {
        get: { summary: "Export CSV/JSON datasets for Revenue, GST, Collections, and Doctor commissions" }
      },
      "/ai/consultant": {
        post: { summary: "Query AI Diagnostic Suggestion, Note Formatter, & Revenue Advisor" }
      },
      "/audit-logs": {
        get: { summary: "Retrieve OWASP Top 10 compliant security audit logs" }
      },
      "/backup": {
        get: { summary: "Export complete database snapshot JSON" }
      }
    }
  };

  return NextResponse.json(spec);
}
