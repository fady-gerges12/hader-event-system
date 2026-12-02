# Business Requirements Document (BRD)
# Project: حاضر (Hader) – Event Management Platform

**Document Type:** Business Requirements Document (BRD)  
**Project Name:** حاضر (Hader)  
**Document Version:** 1.0  
**Status:** Initial Requirements Specification  
**Language:** English  
**Target Platform:** Web Application  

---

# 1. Project Overview & Objectives

## 1.1 Project Overview

Hader is a web-based Event Management Platform designed to allow users to discover upcoming events and register for them online.

The platform will display different types of events, including:

- Workshops
- Lectures
- Meetups

Users can browse available events, view event details, and complete an online registration form.

An administrator will have access to a dedicated Admin Dashboard to manage events and view their registered attendees.

The platform will consist of a public-facing website and a password-protected administrative interface.

## 1.2 Project Objectives

The primary objectives are:

1. Provide a centralized platform for displaying upcoming events.
2. Allow users to register for events through a simple online form.
3. Prevent registrations when an event has reached its capacity.
4. Prevent duplicate registrations using email validation.
5. Prevent registrations for past events.
6. Provide administrators with the ability to create, update, and delete events.
7. Allow administrators to view the list of attendees registered for each event.
8. Ensure that all critical business rules are enforced on the backend.

## 1.3 Technology Stack

| Layer | Technology |
|---|---|
| Frontend | HTML5 |
| Styling | CSS3 |
| Client-side Logic | Vanilla JavaScript |
| Backend Runtime | Node.js |
| Backend Framework | Express.js |
| Database | MongoDB |
| ODM | Mongoose |
| Deployment | Railway |

**Technical Constraints:**

- The frontend must use Vanilla JavaScript without frontend frameworks.
- The backend must use Node.js and Express.js.
- MongoDB must be accessed through Mongoose.
- The application must be deployable on Railway.
- Business logic and validation must be implemented on the backend.

## 1.4 Project Scope

The project consists of the following main modules:

1. Public Events Listing.
2. Event Details.
3. Event Registration.
4. Registration Confirmation.
5. Administrator Authentication.
6. Event Management.
7. Attendee Management.

---

# 2. Users & Roles

The system supports two user roles.

## 2.1 Visitor

A Visitor is any person accessing the public website without authentication.

**Permissions:**

- View upcoming events.
- View event details.
- View event availability.
- Register for an available event.
- Receive registration confirmation.
- Receive a unique registration code.

**Restrictions:**

- Cannot access administrative pages.
- Cannot create, update, or delete events.
- Cannot view attendee information.
- Cannot access administrative APIs.

## 2.2 Administrator

The Administrator is responsible for managing the platform.

Authentication will use a single administrator password stored in an environment variable.

There will be no administrator registration or multiple administrator accounts.

**Permissions:**

- Log in using the administrator password.
- Access the Admin Dashboard.
- Create new events.
- View existing events.
- Update event information.
- Delete events.
- View attendees registered for each event.

**Restrictions:**

- All administrative operations require successful authentication.
- Requests without valid administrator authentication must be rejected.

---

# 3. User Stories & Acceptance Criteria

## US-01: View Upcoming Events

**As a Visitor,** I want to view upcoming events so that I can discover events I may be interested in attending.

### Acceptance Criteria

- The homepage displays upcoming events.
- Each event displays:
  - Event Name.
  - Event Date.
  - Event Location.
  - Available Seats.
- Past events must not appear in the upcoming events listing.
- Available seats must reflect the current registration count.
- If no upcoming events exist, an appropriate empty state must be displayed.

### User Experience

The visitor opens the homepage and immediately sees a list of upcoming events with their essential information.

The visitor can select an event to view its complete details.

## US-02: View Event Details

**As a Visitor,** I want to view the details of a specific event before registering.

### Acceptance Criteria

- The event details page displays:
  - Event Name.
  - Event Description.
  - Event Date.
  - Event Location.
  - Total Capacity.
  - Available Seats.
- The page must display the registration form when registration is allowed.
- Registration must not be available when:
  - The event is full.
  - The event date has passed.
- An invalid or nonexistent event ID must return an appropriate error.

### User Experience

The visitor selects an event and is redirected to its details page.

The page displays all available event information and the registration form when applicable.

## US-03: Register for an Event

**As a Visitor,** I want to register for an event by providing my contact information.

### Acceptance Criteria

The registration form must contain:

- Full Name.
- Email Address.
- Mobile Number.

The system must:

1. Validate all submitted fields on the server.
2. Verify that the requested event exists.
3. Verify that the event date has not passed.
4. Verify that available seats exist.
5. Verify that the email address has not already been registered for the same event.
6. Reject invalid registration requests.
7. Save valid registrations in MongoDB.
8. Generate a unique Registration Code.
9. Return successful registration information.

### User Experience

The visitor completes the registration form and submits it.

If all conditions are satisfied, the system creates the registration and redirects the visitor to the confirmation page.

## US-04: Prevent Duplicate Registrations

**As a Visitor,** I should not be able to register more than once for the same event using the same email address.

### Acceptance Criteria

- Email uniqueness must be enforced per event.
- The same email may register for different events.
- Duplicate registrations for the same event must be rejected.
- Duplicate protection must be enforced at the database level as well as through application validation.

### User Experience

If a visitor submits an email address that is already registered for the selected event, the system displays an appropriate error message.

## US-05: Prevent Registration for Full Events

**As a Visitor,** I should not be able to register for an event that has reached its maximum capacity.

### Acceptance Criteria

- The system must calculate the remaining available seats.
- Registration must be rejected when available seats equal zero.
- Capacity validation must be performed on the backend.
- Concurrent registration requests must not cause the event capacity to be exceeded.

### User Experience

When an event becomes full, its registration form becomes unavailable and the visitor sees a message indicating that the event is fully booked.

## US-06: Prevent Registration for Past Events

**As a Visitor,** I should not be able to register for events whose scheduled date has already passed.

### Acceptance Criteria

- The backend must compare the event date with the current server time.
- Registration requests for past events must be rejected.
- Past events must not be included in the upcoming events listing.

### User Experience

Visitors cannot complete registrations for events that have already taken place.

## US-07: Administrator Login

**As an Administrator,** I want to log in securely so that I can access event management functionality.

### Acceptance Criteria

- The login page contains a password field.
- The submitted password must be validated on the backend.
- The correct password must match the environment variable configuration.
- Successful authentication must establish an authenticated administrator session.
- Incorrect passwords must be rejected.
- The administrator password must never be returned to the frontend.

### User Experience

The administrator opens the login page, enters the configured password, and accesses the dashboard after successful authentication.

## US-08: Create an Event

**As an Administrator,** I want to create new events so that visitors can discover and register for them.

### Acceptance Criteria

The event creation form must contain:

- Event Name.
- Event Description.
- Event Date.
- Event Location.
- Total Capacity.

The system must:

- Validate all fields on the backend.
- Reject missing or invalid values.
- Reject invalid capacity values.
- Save the event in MongoDB.
- Initialize its registration count to zero.

### User Experience

The administrator submits the event creation form and the new event becomes available on the public website if its date is upcoming.

## US-09: Update an Event

**As an Administrator,** I want to update existing event information.

### Acceptance Criteria

- The administrator can select an existing event.
- The system retrieves the current event information.
- The administrator can modify event fields.
- Updated data must be validated on the backend.
- The database must reflect the updated information.
- The system must prevent reducing capacity below the current number of registered attendees.

### User Experience

The administrator edits an event and saves the changes.

The updated information is reflected on the website.

## US-10: Delete an Event

**As an Administrator,** I want to delete an event that is no longer required.

### Acceptance Criteria

- Only authenticated administrators can delete events.
- The event ID must be valid.
- The system must delete the selected event.
- Associated registrations must also be deleted to prevent orphaned registration records.

### User Experience

The administrator selects the delete action for an event and confirms the operation.

The event is removed from the platform.

## US-11: View Event Attendees

**As an Administrator,** I want to view all attendees registered for a specific event.

### Acceptance Criteria

- The administrator can select an event.
- The system displays all registrations associated with that event.
- Each attendee record displays:
  - Full Name.
  - Email Address.
  - Mobile Number.
  - Registration Code.
  - Registration Date.
- Visitors must not have access to attendee information.

### User Experience

The administrator opens an event from the dashboard and views its registered attendees.

---

# 4. Functional Requirements

Functional requirements define the expected system behavior.

## FR-01: Public Events Listing

- FR-01.1: The system shall retrieve upcoming events from MongoDB.
- FR-01.2: The system shall display event name, date, location, and available seats.
- FR-01.3: The system shall exclude past events.
- FR-01.4: The system shall calculate available seats using event capacity and registration count.
- FR-01.5: The system shall display an empty state when no upcoming events are available.

## FR-02: Event Details

- FR-02.1: The system shall retrieve an event using its unique ID.
- FR-02.2: The system shall display complete event information.
- FR-02.3: The system shall display the remaining available seats.
- FR-02.4: The system shall prevent registration for full events.
- FR-02.5: The system shall prevent registration for past events.
- FR-02.6: The system shall return an appropriate response for nonexistent events.

## FR-03: Event Registration

- FR-03.1: The system shall accept Full Name, Email Address, and Mobile Number.
- FR-03.2: The system shall validate all submitted data on the backend.
- FR-03.3: The system shall verify that the event exists.
- FR-03.4: The system shall verify event availability.
- FR-03.5: The system shall reject duplicate email registrations for the same event.
- FR-03.6: The system shall reject registrations for past events.
- FR-03.7: The system shall prevent registrations exceeding event capacity.
- FR-03.8: The system shall save valid registration records.
- FR-03.9: The system shall generate a unique Registration Code.
- FR-03.10: The system shall return the registration confirmation information.

## FR-04: Registration Confirmation

- FR-04.1: The system shall display a successful registration message.
- FR-04.2: The system shall display the generated Registration Code.
- FR-04.3: The confirmation page shall receive registration information from the successful registration response.

## FR-05: Administrator Authentication

- FR-05.1: The system shall provide an administrator login page.
- FR-05.2: The system shall validate the submitted password against the configured environment variable.
- FR-05.3: The system shall establish an authenticated session after successful login.
- FR-05.4: The system shall reject invalid authentication attempts.
- FR-05.5: The system shall protect all administrative API endpoints.
- FR-05.6: The system shall reject unauthenticated administrative requests.

## FR-06: Event Management

- FR-06.1: The administrator shall be able to create events.
- FR-06.2: The administrator shall be able to retrieve events.
- FR-06.3: The administrator shall be able to update events.
- FR-06.4: The administrator shall be able to delete events.
- FR-06.5: The backend shall validate all event information.
- FR-06.6: The system shall initialize the registration count of new events to zero.
- FR-06.7: The system shall prevent capacity from being reduced below the existing registration count.

## FR-07: Attendee Management

- FR-07.1: The administrator shall be able to retrieve registrations for a specific event.
- FR-07.2: The system shall return attendee contact information.
- FR-07.3: The system shall return each attendee's Registration Code.
- FR-07.4: The system shall return the registration creation date.
- FR-07.5: Only authenticated administrators shall access attendee records.

## FR-08: Data Integrity

- FR-08.1: Each event shall have a unique MongoDB ObjectId.
- FR-08.2: Each registration shall reference an existing event.
- FR-08.3: Duplicate registration prevention shall be enforced using a compound unique index.
- FR-08.4: Registration capacity shall be enforced atomically to prevent overbooking.
- FR-08.5: Event deletion shall remove associated registrations.

---

# 5. Non-Functional Requirements

## NFR-01: Security

- NFR-01.1: All input validation must be performed on the server.
- NFR-01.2: Client-side validation must not replace backend validation.
- NFR-01.3: The administrator password must be stored in an environment variable.
- NFR-01.4: The administrator password must not be hardcoded in source files.
- NFR-01.5: Administrative endpoints must be protected by authentication middleware.
- NFR-01.6: Authentication credentials must be transmitted over HTTPS in production.
- NFR-01.7: Authentication cookies must use HttpOnly and Secure settings in production.
- NFR-01.8: Authentication cookies must use an appropriate SameSite policy.
- NFR-01.9: Database credentials must be stored in environment variables.
- NFR-01.10: Sensitive information must not be exposed in API error responses.
- NFR-01.11: The system must prevent NoSQL injection through input validation and safe query construction.

## NFR-02: Responsive Design

- NFR-02.1: The website must support desktop screens.
- NFR-02.2: The website must support tablet screens.
- NFR-02.3: The website must support mobile screens.
- NFR-02.4: All pages must adapt to different viewport sizes.
- NFR-02.5: Forms and administrative tables must remain usable on smaller screens.

## NFR-03: Arabic Language & RTL Support

- NFR-03.1: The interface must support Arabic content.
- NFR-03.2: Arabic pages must use Right-to-Left (RTL) direction.
- NFR-03.3: Layouts must support Arabic text alignment.
- NFR-03.4: Forms and navigation must be compatible with RTL layouts.
- NFR-03.5: The system must support Arabic text storage and retrieval through MongoDB.

## NFR-04: Data Validation

- NFR-04.1: Required fields must not accept empty values.
- NFR-04.2: Email addresses must follow a valid email format.
- NFR-04.3: Mobile numbers must be validated on the server.
- NFR-04.4: Event capacity must be a positive integer.
- NFR-04.5: Event dates must be valid date values.
- NFR-04.6: Invalid MongoDB ObjectIds must be rejected.
- NFR-04.7: Validation errors must return meaningful error messages.

## NFR-05: Deployment & Configuration

- NFR-05.1: The application must be compatible with Railway deployment.
- NFR-05.2: The application must use the PORT environment variable provided by Railway.
- NFR-05.3: MongoDB connectivity must be configurable through an environment variable.
- NFR-05.4: The application must not depend on hardcoded deployment credentials.

---

# 6. Data Model & Database Schema

The application shall use MongoDB with Mongoose.

Two primary collections are required:

1. Events
2. Registrations

## 6.1 Events Collection

**Collection Name:** `events`

| Field | Data Type | Required | Description |
|---|---|---|---|
| `_id` | ObjectId | Yes | Unique event identifier |
| `name` | String | Yes | Event name |
| `description` | String | Yes | Event description |
| `date` | Date | Yes | Scheduled event date and time |
| `location` | String | Yes | Event location |
| `capacity` | Number | Yes | Maximum number of attendees |
| `registeredCount` | Number | Yes | Current number of registrations |
| `createdAt` | Date | Yes | Record creation timestamp |
| `updatedAt` | Date | Yes | Last update timestamp |

### Business Constraints

- `name` must not be empty.
- `description` must not be empty.
- `date` must contain a valid date.
- `location` must not be empty.
- `capacity` must be a positive integer.
- `registeredCount` must be a non-negative integer.
- `registeredCount` must never exceed `capacity`.
- New events must initialize `registeredCount` to `0`.
- `createdAt` and `updatedAt` should be managed through Mongoose timestamps.

## 6.2 Registrations Collection

**Collection Name:** `registrations`

| Field | Data Type | Required | Description |
|---|---|---|---|
| `_id` | ObjectId | Yes | Unique registration identifier |
| `eventId` | ObjectId | Yes | Reference to Events collection |
| `fullName` | String | Yes | Attendee's full name |
| `email` | String | Yes | Attendee's email address |
| `mobile` | String | Yes | Attendee's mobile number |
| `registrationCode` | String | Yes | Unique registration code |
| `createdAt` | Date | Yes | Registration creation timestamp |
| `updatedAt` | Date | Yes | Last update timestamp |

### Business Constraints

- `eventId` must reference an existing event.
- `fullName` must not be empty.
- `email` must be valid and normalized consistently.
- `mobile` must be valid.
- `registrationCode` must be unique.
- An email address must not be registered more than once for the same event.
- Registration records must be associated with their corresponding event.

### Required Database Indexes

**Index 1: Prevent Duplicate Registrations**

Compound unique index:

`{ eventId: 1, email: 1 }`

This ensures that one email address cannot register more than once for the same event.

**Index 2: Unique Registration Code**

Unique index:

`{ registrationCode: 1 }`

This ensures that every registration has a unique confirmation code.

**Index 3: Event Date**

Index:

`{ date: 1 }`

This supports efficient retrieval of upcoming events.

## 6.3 Database Relationships

### Event to Registrations

Relationship: One-to-Many (1:N).

- One event can have multiple registrations.
- Each registration belongs to exactly one event.
- `registrations.eventId` references `events._id`.

### Relationship Diagram

```text
Events
------
_id (PK)
name
description
date
location
capacity
registeredCount
createdAt
updatedAt

       1
       |
       |
       N

Registrations
-------------
_id (PK)
eventId (FK)
fullName
email
mobile
registrationCode
createdAt
updatedAt
```

## 6.4 Available Seats Calculation

Available seats must be calculated as:

`availableSeats = capacity - registeredCount`

Example:

- Capacity: 100
- Registered Count: 75
- Available Seats: 25

The system must not accept a registration if `availableSeats` is zero.

**Important Implementation Requirement:**

Registration creation and capacity updates must be handled safely under concurrent requests. The backend must use an atomic conditional update or an equivalent transaction-safe mechanism to ensure that capacity is never exceeded.

The registration count must remain consistent with the actual number of registration records.

---

# 7. API Specifications

## 7.1 API General Standards

**Base URL:**

`/api`

**Content Type:**

`application/json`

**Response Format:**

All API responses must follow a consistent JSON structure.

### Successful Response

```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": {}
}
```

### Error Response

```json
{
  "success": false,
  "message": "An error occurred",
  "errors": []
}
```

### HTTP Status Codes

| Status | Meaning |
|---|---|
| 200 | OK |
| 201 | Created |
| 400 | Bad Request |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Not Found |
| 409 | Conflict |
| 422 | Validation Error |
| 500 | Internal Server Error |

## 7.2 Public API Endpoints

### API-01: Get Upcoming Events

**Endpoint:** `/api/الفعاليات`

**Method:** `GET`

**Access:** Public

**Description:** Retrieve all upcoming events.

**Request Parameters:** None.

**Success Response (200):**

```json
{
  "success": true,
  "message": "تم جلب الفعاليات بنجاح",
  "data": [
    {
      "_id": "EVENT_ID",
      "name": "Web Development Workshop",
      "date": "2027-01-15T14:00:00.000Z",
      "location": "Cairo",
      "capacity": 100,
      "registeredCount": 75,
      "availableSeats": 25
    }
  ]
}
```

**Error Responses:**

- 500: Server error.

### API-02: Get Event Details

**Endpoint:** `/api/الفعاليات/:eventId`

**Method:** `GET`

**Access:** Public

**Description:** Retrieve complete information for a specific event.

**Path Parameters:**

| Parameter | Type | Required |
|---|---|---|
| `eventId` | ObjectId | Yes |

**Success Response (200):**

```json
{
  "success": true,
  "message": "تم جلب تفاصيل الفعالية بنجاح",
  "data": {
    "_id": "EVENT_ID",
    "name": "Web Development Workshop",
    "description": "Workshop description",
    "date": "2027-01-15T14:00:00.000Z",
    "location": "Cairo",
    "capacity": 100,
    "registeredCount": 75,
    "availableSeats": 25
  }
}
```

**Error Responses:**

- 400: Invalid event ID.
- 404: Event not found.
- 500: Server error.

### API-03: Register for an Event

**Endpoint:** `/api/الفعاليات/:eventId/تسجيل`

**Method:** `POST`

**Access:** Public

**Description:** Create a new registration for an event.

**Path Parameters:**

| Parameter | Type | Required |
|---|---|---|
| `eventId` | ObjectId | Yes |

**Request Body:**

```json
{
  "fullName": "Ahmed Mohamed",
  "email": "ahmed@example.com",
  "mobile": "01012345678"
}
```

**Input Validation:**

| Field | Type | Required | Validation |
|---|---|---|---|
| `fullName` | String | Yes | Non-empty |
| `email` | String | Yes | Valid email format |
| `mobile` | String | Yes | Valid mobile number |

**Success Response (201):**

```json
{
  "success": true,
  "message": "تم التسجيل بنجاح",
  "data": {
    "registrationCode": "HAD-ABC12345",
    "eventId": "EVENT_ID",
    "eventName": "Web Development Workshop",
    "fullName": "Ahmed Mohamed",
    "email": "ahmed@example.com"
  }
}
```

**Error Responses:**

- 400: Invalid event ID or invalid input.
- 404: Event not found.
- 409: Email already registered for this event.
- 409: Event capacity reached.
- 409: Event date has passed.
- 422: Input validation failed.
- 500: Server error.

## 7.3 Administrator Authentication API

### API-04: Administrator Login

**Endpoint:** `/api/الإدارة/دخول`

**Method:** `POST`

**Access:** Public

**Description:** Authenticate the administrator.

**Request Body:**

```json
{
  "password": "ADMIN_PASSWORD"
}
```

**Success Response (200):**

```json
{
  "success": true,
  "message": "تم تسجيل الدخول بنجاح"
}
```

The server must establish an authenticated session using a secure HTTP-only cookie.

**Error Responses:**

- 400: Missing password.
- 401: Incorrect password.
- 500: Server error.

### API-05: Administrator Authentication Check

**Endpoint:** `/api/الإدارة/التحقق`

**Method:** `GET`

**Access:** Administrator Only

**Description:** Verify whether the current request has valid administrator authentication.

**Success Response (200):**

```json
{
  "success": true,
  "message": "تم التحقق من صلاحية الدخول",
  "data": {
    "authenticated": true
  }
}
```

**Error Responses:**

- 401: Unauthorized.

## 7.4 Administrator Event Management API

All endpoints in this section require administrator authentication.

### API-06: Get All Events

**Endpoint:** `/api/الإدارة/الفعاليات`

**Method:** `GET`

**Access:** Administrator Only

**Description:** Retrieve events for administrative management.

**Success Response (200):**

```json
{
  "success": true,
  "message": "تم جلب الفعاليات بنجاح",
  "data": []
}
```

**Error Responses:**

- 401: Unauthorized.
- 500: Server error.

### API-07: Create Event

**Endpoint:** `/api/الإدارة/الفعاليات`

**Method:** `POST`

**Access:** Administrator Only

**Request Body:**

```json
{
  "name": "JavaScript Workshop",
  "description": "Introduction to JavaScript",
  "date": "2027-01-20T14:00:00.000Z",
  "location": "Cairo",
  "capacity": 50
}
```

**Success Response (201):**

```json
{
  "success": true,
  "message": "تم إنشاء الفعالية بنجاح",
  "data": {
    "_id": "EVENT_ID",
    "name": "JavaScript Workshop",
    "description": "Introduction to JavaScript",
    "date": "2027-01-20T14:00:00.000Z",
    "location": "Cairo",
    "capacity": 50,
    "registeredCount": 0
  }
}
```

**Error Responses:**

- 400: Invalid input.
- 401: Unauthorized.
- 422: Validation error.
- 500: Server error.

### API-08: Update Event

**Endpoint:** `/api/الإدارة/الفعاليات/:eventId`

**Method:** `PUT`

**Access:** Administrator Only

**Path Parameters:**

| Parameter | Type | Required |
|---|---|---|
| `eventId` | ObjectId | Yes |

**Request Body:**

```json
{
  "name": "Advanced JavaScript Workshop",
  "description": "Updated workshop description",
  "date": "2027-01-25T14:00:00.000Z",
  "location": "Cairo",
  "capacity": 60
}
```

**Success Response (200):**

```json
{
  "success": true,
  "message": "تم تحديث الفعالية بنجاح",
  "data": {
    "_id": "EVENT_ID",
    "name": "Advanced JavaScript Workshop",
    "capacity": 60,
    "registeredCount": 10
  }
}
```

**Error Responses:**

- 400: Invalid event ID or invalid input.
- 401: Unauthorized.
- 404: Event not found.
- 409: Capacity is below the current registration count.
- 422: Validation error.
- 500: Server error.

### API-09: Delete Event

**Endpoint:** `/api/الإدارة/الفعاليات/:eventId`

**Method:** `DELETE`

**Access:** Administrator Only

**Description:** Delete an event and its associated registrations.

**Success Response (200):**

```json
{
  "success": true,
  "message": "تم حذف الفعالية بنجاح"
}
```

**Error Responses:**

- 400: Invalid event ID.
- 401: Unauthorized.
- 404: Event not found.
- 500: Server error.

## 7.5 Administrator Attendee Management API

### API-10: Get Event Attendees

**Endpoint:** `/api/الإدارة/الفعاليات/:eventId/المسجلين`

**Method:** `GET`

**Access:** Administrator Only

**Description:** Retrieve all registrations associated with a specific event.

**Path Parameters:**

| Parameter | Type | Required |
|---|---|---|
| `eventId` | ObjectId | Yes |

**Success Response (200):**

```json
{
  "success": true,
  "message": "تم جلب المسجلين بنجاح",
  "data": {
    "eventId": "EVENT_ID",
    "attendees": [
      {
        "_id": "REGISTRATION_ID",
        "fullName": "Ahmed Mohamed",
        "email": "ahmed@example.com",
        "mobile": "01012345678",
        "registrationCode": "HAD-ABC12345",
        "createdAt": "2027-01-10T10:00:00.000Z"
      }
    ]
  }
}
```

**Error Responses:**

- 400: Invalid event ID.
- 401: Unauthorized.
- 404: Event not found.
- 500: Server error.

---

## 7.6 API Endpoint Summary

| ID | Endpoint | Method | Access |
|---|---|---|---|
| API-01 | `/api/الفعاليات` | GET | Public |
| API-02 | `/api/الفعاليات/:eventId` | GET | Public |
| API-03 | `/api/الفعاليات/:eventId/تسجيل` | POST | Public |
| API-04 | `/api/الإدارة/دخول` | POST | Public |
| API-05 | `/api/الإدارة/التحقق` | GET | Admin |
| API-06 | `/api/الإدارة/الفعاليات` | GET | Admin |
| API-07 | `/api/الإدارة/الفعاليات` | POST | Admin |
| API-08 | `/api/الإدارة/الفعاليات/:eventId` | PUT | Admin |
| API-09 | `/api/الإدارة/الفعاليات/:eventId` | DELETE | Admin |
| API-10 | `/api/الإدارة/الفعاليات/:eventId/المسجلين` | GET | Admin |

**API Implementation Note:**

The Arabic paths specified above must be consistently supported by Express routing and correctly URL-encoded by clients when necessary. Field names and JSON properties remain in English.

---

# 8. Environment Variables

The application must use environment variables to manage sensitive configuration and deployment settings.

| Variable | Required | Description |
|---|---|---|
| `PORT` | Yes | Application server port |
| `MONGODB_URI` | Yes | MongoDB connection string |
| `ADMIN_PASSWORD` | Yes | Administrator login password |
| `ADMIN_JWT_SECRET` | Yes | Secret used to sign and verify administrator authentication tokens |
| `NODE_ENV` | Yes | Application environment, such as development or production |

## 8.1 Configuration Example

```env
PORT=3000

MONGODB_URI=mongodb_connection_string

ADMIN_PASSWORD=your_secure_admin_password

ADMIN_JWT_SECRET=your_long_random_secret

NODE_ENV=production
```

## 8.2 Security Requirements

- Environment variables must not be committed to Git.
- `.env` must be included in `.gitignore`.
- Production environment variables must be configured through Railway Variables.
- The administrator password must only be accessible from the backend.
- The authentication secret must be sufficiently random and protected.
- Missing required environment variables must prevent the application from starting with an appropriate configuration error.

**Authentication Implementation Note:**

The backend may use a signed authentication token stored in an HttpOnly cookie to establish the administrator session. The frontend must not receive the signing secret or administrator password.

---

# 9. Out of Scope

The following features are explicitly excluded from the current project scope.

## 9.1 User Account Management

- User registration.
- User login.
- User profiles.
- User account management.
- Password recovery for visitors.

## 9.2 Payment System

- Online payments.
- Payment gateways.
- Ticket purchasing.
- Refund processing.
- Financial transactions.

## 9.3 Advanced Event Features

- Event categories and advanced filtering.
- Event search.
- Event reviews and ratings.
- Event comments.
- Event recommendations.
- Event reminders.
- Event waiting lists.
- Recurring events.

## 9.4 Communication Features

- Email confirmation messages.
- SMS notifications.
- WhatsApp notifications.
- Automated reminders.
- Newsletter subscriptions.

## 9.5 Advanced Administrative Features

- Multiple administrator accounts.
- Administrator role management.
- Permission management.
- Detailed analytics and reports.
- Exporting attendee lists.
- Manual attendee management.
- Registration cancellation.
- Registration editing.
- Admin activity logs.

## 9.6 Additional Integrations

- Google Calendar integration.
- External event platforms.
- Third-party authentication.
- External CRM integrations.

---

# 10. Business Rules Summary

The following business rules are mandatory and must be enforced by the backend.

| Rule ID | Business Rule |
|---|---|
| BR-01 | Visitors can register only for existing events. |
| BR-02 | Visitors cannot register for events whose dates have passed. |
| BR-03 | Visitors cannot register for events that have reached their maximum capacity. |
| BR-04 | The same email cannot register more than once for the same event. |
| BR-05 | The same email may register for different events. |
| BR-06 | All user-submitted data must be validated on the server. |
| BR-07 | Every successful registration must receive a unique Registration Code. |
| BR-08 | Only authenticated administrators can access administrative endpoints. |
| BR-09 | Only administrators can create, update, and delete events. |
| BR-10 | Only administrators can view attendee information. |
| BR-11 | An event's capacity cannot be reduced below its current registration count. |
| BR-12 | Deleting an event also deletes its associated registrations. |
| BR-13 | Event availability must always reflect the actual registration count. |
| BR-14 | Concurrent registrations must never exceed the event capacity. |

---

# 11. Project Completion Criteria

The project will be considered complete when all the following conditions are satisfied.

## Public Website

- [ ] Homepage displays upcoming events.
- [ ] Each event displays its name, date, location, and available seats.
- [ ] Visitors can open event details.
- [ ] Visitors can register through the registration form.
- [ ] Successful registrations display a confirmation message and Registration Code.
- [ ] Duplicate registrations are rejected.
- [ ] Full events reject new registrations.
- [ ] Past events reject new registrations.
- [ ] All registration inputs are validated on the backend.

## Administrator Dashboard

- [ ] Administrator can log in using the configured password.
- [ ] Unauthenticated requests to protected endpoints are rejected.
- [ ] Administrator can create events.
- [ ] Administrator can update events.
- [ ] Administrator can delete events.
- [ ] Administrator can view event attendees.
- [ ] Capacity restrictions are enforced.

## Database

- [ ] Events are stored in MongoDB.
- [ ] Registrations are stored in MongoDB.
- [ ] Event-registration relationships are correctly implemented.
- [ ] Compound unique index prevents duplicate registrations.
- [ ] Registration codes are unique.
- [ ] Registration counts remain consistent.
- [ ] Capacity cannot be exceeded.

## Quality & Deployment

- [ ] Website works on desktop, tablet, and mobile.
- [ ] Arabic RTL support is implemented.
- [ ] Backend validation is implemented.
- [ ] Sensitive configuration is stored in environment variables.
- [ ] Application runs successfully on Railway.
- [ ] Production database connection works correctly.

---

# 12. Final Project Definition

Hader is a web-based event management platform that enables visitors to discover upcoming workshops, lectures, and meetups, view event details, and register online.

The platform provides a centralized administrative dashboard that allows an administrator to manage events and view their registered attendees.

The system relies on server-side business logic, database-level integrity constraints, secure administrator authentication, and capacity-aware registration processing to ensure reliable event management.

**The implementation must strictly follow the functional requirements, business rules, data model, API specifications, and project scope defined in this document. No additional features should be introduced without an explicit change to the approved requirements.**

**End of Document.**