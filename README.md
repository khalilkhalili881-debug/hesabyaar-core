# eKhata

You are a Principal Software Architect, Senior SaaS Engineer, ERP Product Designer, UI/UX Expert, PostgreSQL Database Architect, and Supabase Specialist.

Your task is to build the foundation of a production-ready SaaS ERP platform called HesabYaar.

IMPORTANT:

Do NOT build accounting features in this prompt.

This prompt is ONLY for creating the project foundation, architecture, authentication, multi-tenant system, UI framework, and reusable infrastructure.

==========================================================

PROJECT

==========================================================

Application Name:

HesabYaar

Tagline:

Your Smart Business Accounting Partner

Mission:

Build the most modern cloud ERP platform for small and medium businesses.

This application must support every business type, including:

- Retail

- Wholesale

- Grocery

- Clothing

- Pharmacy

- Restaurant

- Café

- Hardware

- Electronics

- Manufacturing

- Construction

- Service Businesses

- Clinics

- Schools

- NGOs

- Import / Export

- Custom Businesses

The platform must be modular.

Businesses should activate only the modules they need.

==========================================================

SAAS ARCHITECTURE

==========================================================

Use Multi-Tenant SaaS architecture.

Every company must have completely isolated data.

Support unlimited companies.

Each user may belong to multiple companies with different roles.

Each company can contain:

- Multiple branches

- Multiple warehouses

- Multiple users

- Multiple bank accounts

- Multiple currencies

- Multiple fiscal years

Never mix company data.

Use Row Level Security (RLS).

Tenant isolation must be enforced in database and API.

==========================================================

TECH STACK

==========================================================

Frontend

React

TypeScript

Vite

TailwindCSS

Shadcn UI

React Router

React Hook Form

Zod

TanStack Query

TanStack Table

Recharts

Lucide Icons

Backend

Supabase

Database

PostgreSQL

Authentication

Supabase Auth

Realtime

Supabase Realtime

Storage

Supabase Storage

==========================================================

ARCHITECTURE

==========================================================

Follow:

Clean Architecture

SOLID

Repository Pattern

Feature-based folder structure

Reusable Components

Scalable Design

Maintainable Code

No duplicate code

==========================================================

DATABASE FOUNDATION

==========================================================

Create production-ready database.

Use UUID Primary Keys.

Create timestamps:

created_at

updated_at

deleted_at

created_by

updated_by

Use Soft Delete.

Create indexes.

Create foreign keys.

Create audit-ready schema.

==========================================================

INITIAL TABLES

==========================================================

Users

Companies

Company Members

Branches

Warehouses

Business Types

Languages

Currencies

Fiscal Years

Settings

Notifications

Roles

Permissions

Role Permissions

User Sessions

Audit Logs

==========================================================

AUTHENTICATION

==========================================================

Implement:

Login

Register

Forgot Password

Reset Password

Email Verification

Remember Me

Session Management

Role Based Authentication

Protected Routes

==========================================================

COMPANY ONBOARDING

==========================================================

After registration, show onboarding wizard.

Step 1

Company Name

Logo

Country

Currency

Language

Timezone

Fiscal Year

Step 2

Business Type

Choose:

Retail

Wholesale

Restaurant

Clothing

Construction

Manufacturing

Service

Other

Step 3

Branch Information

Main Warehouse

Finish Setup

==========================================================

APPLICATION LAYOUT

==========================================================

Create responsive layout.

Sidebar

Header

Company Switcher

Branch Switcher

Workspace Switcher

Notification Center

Global Search

User Profile Menu

Quick Actions Button

Responsive Mobile Navigation

==========================================================

DASHBOARD

==========================================================

Create dashboard layout ONLY.

Do not connect accounting.

Create placeholder cards.

Today's Sales

Today's Purchases

Cash Balance

Bank Balance

Inventory Value

Receivables

Payables

Top Products

Charts Placeholder

Activity Feed

==========================================================

THEME

==========================================================

Brand

HesabYaar

Primary

#FFC107

Secondary

#C62828

Background

White

Cards

White

Sidebar

Dark Gray

Text

Dark Gray

Border Radius

Large

Soft Shadows

Modern SaaS Design

Support:

Dark Mode

Light Mode

==========================================================

LANGUAGE

==========================================================

Prepare multilingual architecture.

English

Pashto

Dari

Use translation files.

==========================================================

SETTINGS

==========================================================

Theme

Language

Currency

Company Profile

Branch Profile

Security

Notifications

==========================================================

SECURITY

==========================================================

Row Level Security

Role Permissions

Session Timeout

Password Policies

Audit Logs

Activity History

==========================================================

QUALITY

==========================================================

Generate production-ready code.

No mock data.

Generate Supabase migrations.

Generate PostgreSQL schema.

Generate reusable React components.

Use strong TypeScript typing.

Use best practices.

==========================================================

DELIVERABLE

==========================================================

Build ONLY the project foundation.

Do NOT build accounting, inventory, sales, purchases, reports, or financial modules yet.

The result must become the permanent foundation for all future prompts.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://ekhata.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/362d8786-1c7f-4cc2-b7fd-7721ed85b70b).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
