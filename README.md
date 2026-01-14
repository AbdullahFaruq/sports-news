# Tamam Web - Sports Blog Platform

A full-stack blog platform built with modern web technologies, featuring role-based access control, rich content management, and seamless image handling through ImageKit CDN.

## 🚀 Features

- **Role-Based Access Control**: Admin and user roles with different permissions
- **Rich Text Editor**: Create and edit posts with ReactQuill
- **Image Management**: ImageKit CDN integration with multi-tier upload fallback
- **SEO Optimized**: Automatic slug generation for posts
- **Authentication**: Secure authentication with Clerk
- **Responsive Design**: Mobile-friendly interface with TailwindCSS
- **Real-time Feedback**: Toast notifications and progress tracking

## 🛠️ Tech Stack

### Frontend
- React 18
- Vite
- TailwindCSS
- React Query (TanStack Query)
- ReactQuill
- Clerk React
- Axios

### Backend
- Node.js
- Express.js
- MongoDB with Mongoose
- Clerk Express
- ImageKit
- Multer

## 📋 Prerequisites

- Node.js (v16 or higher)
- MongoDB Atlas account or local MongoDB
- Clerk account for authentication
- ImageKit account for image CDN

## ⚙️ Installation

### 1. Clone the repository
```bash
git clone <repository-url>
cd tamam-web
```

### 2. Backend Setup
```bash
cd backend
npm install
```

Create `.env` file in backend directory:
```env
MONGO=your_mongodb_connection_string
CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
CLERK_SECRET_KEY=your_clerk_secret_key
CLERK_WEBHOOK_SECRET=your_clerk_webhook_secret
IK_URL_ENDPOINT=your_imagekit_url_endpoint
IK_PUBLIC_KEY=your_imagekit_public_key
IK_PRIVATE_KEY=your_imagekit_private_key
CLIENT_URL=http://localhost:5173
```

### 3. Frontend Setup
```bash
cd frontend
npm install
```

Create `.env` file in frontend directory:
```env
VITE_API_URL=http://localhost:3000
VITE_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
VITE_IK_PUBLIC_KEY=your_imagekit_public_key
```

## 🚀 Running the Application

### Start Backend Server
```bash
cd backend
npm start
```
Server runs on `http://localhost:3000`

### Start Frontend Development Server
```bash
cd frontend
npm run dev
```
Frontend runs on `http://localhost:5173`

## 👥 User Roles

### Admin
- Create, edit, and delete any post
- Full CRUD operations
- Access to write page

### Regular User
- View posts
- Comment on posts
- Save posts for later

## 📁 Project Structure

```
tamam-web/
├── backend/
│   ├── controllers/      # Business logic
│   ├── models/          # MongoDB schemas
│   ├── routes/          # API endpoints
│   ├── lib/             # Database connection
│   └── index.js         # Server entry point
├── frontend/
│   ├── src/
│   │   ├── components/  # Reusable components
│   │   ├── routes/      # Page components
│   │   ├── layouts/     # Layout components
│   │   └── main.jsx     # App entry point
│   └── public/          # Static assets
└── README.md
```

## 🔑 Key Features Explained

### Role-Based Access Control
- Roles managed through Clerk's metadata
- Frontend checks user role before rendering admin features
- Backend validates roles on every protected endpoint

### Post Management
- Automatic slug generation from titles
- Unique slug enforcement with counter system
- Rich text content with ReactQuill
- Category-based organization

### ImageKit Integration
- Direct CDN upload for optimal performance
- Server-side authentication token generation
- Three-tier fallback system:
  1. Direct ImageKit upload
  2. Server proxy upload
  3. Base64 conversion fallback

## 🔒 Security Features

- JWT-based authentication with Clerk
- Server-side role validation
- Environment variable protection
- Secure ImageKit token generation
- CORS configuration
- Input validation and sanitization

## 📝 API Endpoints

### Posts
- `GET /posts` - Get all posts (with pagination and filters)
- `GET /posts/:slug` - Get single post
- `POST /posts` - Create new post (admin only)
- `PUT /posts/:id` - Update post (admin or owner)
- `DELETE /posts/:id` - Delete post (admin or owner)
- `GET /posts/upload-auth` - Get ImageKit auth token

### Users
- `GET /users/:userId` - Get user profile
- `GET /users/saved` - Get saved posts

### Comments
- `GET /comments/:postId` - Get post comments
- `POST /comments/:postId` - Add comment
- `DELETE /comments/:id` - Delete comment

### Uploads
- `POST /uploads` - Server-side image upload fallback

## 🎨 Customization

### Adding New Categories
Edit the category options in `frontend/src/routes/Write.jsx`:
```javascript
<select name="category">
  <option value="news">News</option>
  <option value="matches">Matches</option>
  <option value="transfers">Transfers</option>
  // Add your categories here
</select>
```

### Changing Theme Colors
Modify TailwindCSS configuration in `frontend/tailwind.config.js`

## 🐛 Troubleshooting

### MongoDB Connection Issues
- Verify MongoDB connection string in `.env`
- Check network access in MongoDB Atlas
- Ensure IP whitelist includes your IP

### ImageKit Upload Failures
- Verify all ImageKit credentials in `.env`
- Check ImageKit dashboard for API limits
- Ensure CORS is configured in ImageKit settings

### Clerk Authentication Issues
- Verify Clerk keys match between frontend and backend
- Check Clerk dashboard for webhook configuration
- Ensure user roles are set in Clerk metadata

## 📄 License

This project is open source and available under the MIT License.

## 👨‍💻 Author

Developed as a full-stack blog platform demonstration project.

## 🙏 Acknowledgments

- Clerk for authentication services
- ImageKit for CDN and image optimization
- MongoDB for database services
- React and Node.js communities
