# Full Stack User Management Application

A complete full-stack web application for user management with authentication, authorization, and admin dashboard capabilities. Built with Express.js backend and React frontend.

## Project Overview

This is a modern full-stack application featuring user registration, login, profile management, and an admin dashboard. The application demonstrates key concepts including JWT authentication, role-based access control, file uploads, and responsive UI design.

## Tech Stack

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: bcrypt
- **File Upload**: Multer with Cloudinary integration
- **Utilities**: cookie-parser, CORS, dotenv

### Frontend
- **Framework**: React 19
- **Build Tool**: Vite
- **Routing**: React Router v7
- **HTTP Client**: Axios
- **Styling**: Tailwind CSS
- **Linting**: ESLint

## Project Structure

```
Internship_Day_1/
├── Backend/
│   ├── src/
│   │   ├── app.js                 # Express app setup
│   │   ├── index.js               # Server entry point
│   │   ├── constant.js            # Application constants
│   │   ├── controllers/           # Route handlers
│   │   ├── models/                # Mongoose schemas
│   │   ├── routes/                # API endpoints
│   │   ├── middlewares/           # Custom middleware
│   │   ├── db/                    # Database connection
│   │   └── utils/                 # Helper utilities
│   ├── public/                    # Static files
│   └── package.json
├── Frontend/
│   ├── src/
│   │   ├── pages/                 # React page components
│   │   ├── api/                   # API integration
│   │   ├── App.jsx                # Main App component
│   │   └── main.jsx               # Entry point
│   ├── public/                    # Static assets
│   └── package.json
└── README.md
```

## Features

- **User Authentication**: Secure login/registration with JWT tokens
- **Password Security**: Bcrypt hashing for password storage
- **Role-Based Access**: Admin and user role differentiation
- **User Profile**: View and manage user profile information
- **Admin Dashboard**: Administrative interface for user management
- **File Upload**: Upload user avatars/images via Cloudinary
- **Responsive Design**: Mobile-friendly UI with Tailwind CSS
- **Pagination Support**: Efficient data handling with pagination

## Installation

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn
- MongoDB Atlas account
- Cloudinary account

### Backend Setup

1. Navigate to the Backend directory:
```bash
cd Backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the Backend folder:
```
MONGODB_URI=your_mongodb_uri
JWT_SECRET=your_jwt_secret
CLOUDINARY_NAME=your_cloudinary_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
CORS_ORIGIN=http://localhost:5173
```

4. Start the development server:
```bash
npm run dev
```

The backend server will run on `http://localhost:8000` (or your configured port).

### Frontend Setup

1. Navigate to the Frontend directory:
```bash
cd Frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the Frontend folder:
```
VITE_API_URL=http://localhost:8000
```

4. Start the development server:
```bash
npm run dev
```

The frontend will be available at `http://localhost:5173`.

## Available Scripts

### Backend
- `npm run dev` - Start development server with auto-reload (nodemon)

### Frontend
- `npm run dev` - Start Vite development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## API Endpoints

### User Routes
- `POST /api/users/register` - Register a new user
- `POST /api/users/login` - Login user
- `GET /api/users/profile` - Get user profile (protected)
- `PUT /api/users/profile` - Update user profile (protected)
- `POST /api/users/logout` - Logout user (protected)

## Authentication Flow

1. User registers/logs in with credentials
2. Backend validates credentials and generates JWT token
3. Token is stored in HTTP-only cookie
4. Subsequent requests include token for authentication
5. Middleware validates token and grants access to protected routes
6. Admin routes require additional role verification

## Key Middleware

- **auth.middleware.js**: Validates JWT token and authenticates users
- **isAdmin.middleware.js**: Checks if user has admin role
- **multer.middleware.js**: Handles file uploads

## Database Schema

### User Model
- Email (unique, required)
- Password (hashed with bcrypt)
- Username
- Avatar (Cloudinary URL)
- Role (user/admin)
- Timestamps (createdAt, updatedAt)

## Error Handling

The application uses custom error handling with `ApiError` utility that provides:
- Standardized error responses
- HTTP status codes
- Error messages
- Stack traces in development

## Security Features

- Password hashing with bcrypt
- JWT-based authentication
- CORS protection
- HTTP-only cookies
- Role-based authorization
- Input validation

## Environment Variables

### Backend
- `MONGODB_URI` - MongoDB connection string
- `JWT_SECRET` - Secret key for JWT signing
- `JWT_EXPIRE` - JWT expiration time
- `CLOUDINARY_NAME` - Cloudinary cloud name
- `CLOUDINARY_API_KEY` - Cloudinary API key
- `CLOUDINARY_API_SECRET` - Cloudinary API secret
- `CORS_ORIGIN` - Frontend origin for CORS

### Frontend
- `VITE_API_URL` - Backend API base URL

## Development Notes

- Use Nodemon for auto-reload during backend development
- Prettier is configured for code formatting
- ESLint is set up for code quality
- Hot Module Reload (HMR) enabled for frontend

## Contributing

1. Create a feature branch
2. Commit your changes
3. Push to the branch
4. Open a pull request

## License

ISC

## Notes

- MongoDB Atlas credentials: Use environment variables, never commit credentials
- Cloudinary integration is configured for image uploads
- See [architecture model](https://app.eraser.io/workspace/YtPqZ1VogxGy1jzIDkzj) for system design

## Support

For issues or questions, please refer to the project documentation or create an issue in the repository.
