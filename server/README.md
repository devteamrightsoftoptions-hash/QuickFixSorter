# Quick Fix Sorter - Smart Public Complaint & Emergency Response System

A comprehensive backend system for managing public complaints and emergency responses using Node.js, Express.js, and MongoDB.

## Features

- **Multi-Role Authentication**: Admin, Citizen, Officer, and Rescue Team roles
- **Complaint Management**: Submit, track, and resolve public complaints
- **Emergency Response**: SOS requests with live location tracking
- **Image Uploads**: Cloudinary integration for complaint and SOS images
- **Real-time Updates**: Status tracking for complaints and emergencies
- **Department Management**: Organize officers by departments

## Tech Stack

- **Backend**: Node.js, Express.js
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT (JSON Web Tokens)
- **File Upload**: Multer + Cloudinary
- **Password Hashing**: bcryptjs

## Project Structure

```
server/
├── controllers/
│   ├── authController.js      # Authentication logic
│   ├── adminController.js     # Admin operations
│   ├── complaintController.js # Complaint management
│   └── sosController.js       # SOS emergency management
├── middleware/
│   ├── authMiddleware.js      # JWT authentication
│   └── uploadMiddleware.js    # Image upload handling
├── models/
│   ├── User.js               # User model with roles
│   ├── Department.js         # Department model
│   ├── Complaint.js          # Complaint model
│   └── SOS.js               # Emergency request model
├── routes/
│   ├── authRoutes.js         # Authentication routes
│   ├── adminRoutes.js        # Admin management routes
│   ├── complaintRoutes.js    # Complaint routes
│   └── sosRoutes.js          # SOS emergency routes
├── .env                      # Environment variables
├── package.json              # Dependencies
└── server.js                # Main server file
```

## Installation

1. Clone the repository
2. Navigate to the server directory
3. Install dependencies:
   ```bash
   npm install
   ```

## Environment Setup

Create a `.env` file with the following variables:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
NODE_ENV=development

# Cloudinary Configuration (for image uploads)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

## API Endpoints

### Authentication

- `POST /api/auth/setup-admin` - Create first admin (one-time setup)
- `POST /api/auth/register` - Register new citizen
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user profile
- `POST /api/auth/create-user` - Create internal user (Admin only)

### Admin Routes (`/api/admin`)

- `GET /users` - Get all users
- `POST /users` - Create new user
- `PUT /users/:id` - Update user
- `DELETE /users/:id` - Delete user
- `GET /complaints` - Get all complaints
- `GET /sos` - Get all SOS requests
- `POST /departments` - Create department
- `GET /departments` - Get all departments

### Complaint Routes (`/api/complaints`)

- `POST /` - Submit complaint (Citizen)
- `GET /my` - Get my complaints (Citizen)
- `GET /` - Get all complaints (Officer/Admin)
- `GET /assigned` - Get assigned complaints (Officer)
- `PUT /:id/status` - Update complaint status (Officer)
- `PUT /:id/assign` - Assign complaint (Admin)
- `GET /:id` - Get single complaint

### SOS Routes (`/api/sos`)

- `POST /` - Create SOS request (Citizen)
- `GET /active` - Get active SOS requests (Rescue Team)
- `GET /assigned` - Get assigned SOS requests (Rescue Team)
- `PUT /:id/accept` - Accept SOS request (Rescue Team)
- `PUT /:id/reject` - Reject SOS request (Rescue Team)
- `PUT /:id/resolve` - Resolve SOS request (Rescue Team)
- `PUT /rescue/update-status` - Update rescue team status/location (Rescue Team)
- `GET /rescue/nearby` - Get nearby rescue teams (Admin)

## User Roles

### Admin
- Full system access
- User management (create, update, delete)
- Department management
- View all complaints and SOS requests
- Assign officers to departments

### Citizen
- Register and login
- Submit complaints with images and location
- Track complaint status
- Create SOS emergency requests

### Officer
- View assigned complaints
- Update complaint status
- Add resolution notes
- View SOS alerts

### Rescue Team
- View active SOS requests
- Accept/reject emergency requests
- Update availability and location
- Resolve emergencies

## Example API Usage

### 1. Setup First Admin

```bash
curl -X POST http://localhost:5000/api/auth/setup-admin \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Admin User",
    "email": "admin@example.com",
    "password": "admin123",
    "phone": "1234567890"
  }'
```

### 2. Admin Login

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "admin123"
  }'
```

### 3. Create Officer (Admin)

```bash
curl -X POST http://localhost:5000/api/admin/users \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "name": "John Officer",
    "email": "officer@example.com",
    "password": "officer123",
    "phone": "0987654321",
    "role": "Officer",
    "department": "DEPARTMENT_ID"
  }'
```

### 4. Submit Complaint (Citizen)

```bash
curl -X POST http://localhost:5000/api/complaints \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer CITIZEN_JWT_TOKEN" \
  -d '{
    "category": "Road",
    "description": "Pothole on main street",
    "location": {
      "coordinates": [77.2090, 28.6139]
    },
    "address": "Main Street, Delhi",
    "priority": "High"
  }'
```

### 5. Create SOS Request (Citizen)

```bash
curl -X POST http://localhost:5000/api/sos \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer CITIZEN_JWT_TOKEN" \
  -d '{
    "emergencyType": "Medical",
    "description": "Person needs immediate medical attention",
    "location": {
      "coordinates": [77.2090, 28.6139]
    },
    "address": "Near Main Street, Delhi"
  }'
```

## Running the Server

```bash
npm start
# or for development
npm run dev
```

The server will start on `http://localhost:5000`

## Database Schema

### User Model
- name, email, password (hashed)
- role: Admin, Citizen, Officer, RescueTeam
- phone, department, isAvailable
- location (GeoJSON), profileImage

### Complaint Model
- citizen (ref), category, description
- location (GeoJSON), images
- status, assignedOfficer, department
- priority, resolutionNotes, resolvedAt

### SOS Model
- citizen (ref), emergencyType, description
- location (GeoJSON), images
- status, assignedRescueTeam, priority
- isResolved, resolvedAt, responseTime, notes

### Department Model
- name, description, head (ref), isActive

## Security Features

- JWT-based authentication
- Role-based access control
- Password hashing with bcrypt
- Protected routes with middleware
- Input validation and sanitization

## Image Upload

Images are uploaded to Cloudinary for:
- Complaint evidence photos
- SOS emergency photos
- Profile pictures

Maximum file size: 5MB per image
Supported formats: jpg, jpeg, png, gif
