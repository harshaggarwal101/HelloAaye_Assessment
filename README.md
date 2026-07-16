# HelloAaye Assessment – SaaS Landing Page with Product Inquiry System

A full-stack SaaS CRM landing page built as part of the HelloAaye internship assessment. The application includes a responsive marketing website, a product inquiry form, and an admin dashboard to manage customer inquiries.

## Live Demo

**Frontend:** https://hello-aaye-assessment.vercel.app

**Admin Dashboard:** https://hello-aaye-assessment.vercel.app/admin

**Backend API:** https://helloaaye-assessment.onrender.com

---

## Screenshots

### Landing Page

![Landing Page](screenshots/landing-page.png)

### Pricing Section

![Pricing Section](screenshots/pricing-section.png)

### Contact Form

![Contact Form](screenshots/contact-form.png)

### Admin Dashboard

![Admin Dashboard](screenshots/Admin-dashboard.png)

---

## Features

### Website

- Fully responsive design (Desktop, Tablet & Mobile)
- Modern SaaS landing page
- Hero section
- Features section
- Pricing section
- Testimonials section
- FAQ section
- Contact Sales / Product Inquiry form
- Footer
- Smooth scrolling navigation
- Clean and reusable React component structure

### Product Inquiry Form

- Client-side form validation
- Full Name
- Company Name
- Email Address
- Phone Number
- Country
- Industry
- Company Size
- Message
- Stores inquiries in MongoDB
- Loading and error handling for better user experience

### Admin Dashboard

- View all submitted inquiries
- Search by:
  - Name
  - Company
  - Email
- Filter by:
  - Country
  - Industry
  - Company Size
- Sort inquiries by:
  - Newest
  - Oldest
  - A–Z
  - Z–A
- Reset all search, filter and sort options
- Delete inquiries
- Dashboard statistics
  - Total inquiries
  - Total countries
  - Total industries
- Responsive admin dashboard
- Independent Dark / Light mode
- Empty state when no inquiries match filters
- Delete confirmation dialog

---

## Admin Dashboard Access

The admin dashboard can be accessed directly using the following route:

```
https://hello-aaye-assessment.vercel.app/admin
```

No authentication has been implemented as it was outside the scope of the assessment.

---

## Tech Stack

### Frontend

- React.js (Vite)
- JavaScript
- React Router
- Axios
- Tailwind CSS
- Lucide React

### Backend

- Node.js
- Express.js
- MongoDB Atlas
- Mongoose

### Deployment

- Frontend: Vercel
- Backend: Render
- Database: MongoDB Atlas

---

## Folder Structure

```
HelloAaye_Assessment
│
├── client/
│   ├── src/
│   ├── public/
│   └── ...
│
├── server/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── config/
│   ├── middleware/
│   └── server.js
│
├── screenshots/
│   ├── landing-page.png
│   ├── pricing-section.png
│   ├── contact-form.png
│   └── Admin-dashboard.png
│
└── README.md
```

---

## API Endpoints

### Create Inquiry

```
POST /api/inquiry
```

Creates a new inquiry.

---

### Get All Inquiries

```
GET /api/inquiry
```

Returns all submitted inquiries.

---

### Delete Inquiry

```
DELETE /api/inquiry/:id
```

Deletes an inquiry by ID.

---

## Local Setup

### Clone the repository

```bash
git clone https://github.com/harshaggarwal101/HelloAaye_Assessment.git
```

---

### Backend

```bash
cd server
npm install
```

Create a `.env` file:

```env
PORT=8000
MONGO_URI=your_mongodb_connection_string
```

Run the backend:

```bash
npm run dev
```

---

### Frontend

```bash
cd client
npm install
```

Create a `.env` file:

```env
VITE_API_URL=http://localhost:8000/api
```

Run the frontend:

```bash
npm run dev
```

---

## Bonus Features Implemented

- Admin Dashboard
- Search Functionality
- Multiple Filters
- Sorting
- Reset Filters
- Dashboard Statistics
- Independent Dark Mode
- Responsive Design
- Loading States
- Empty States
- Delete Confirmation
- Deployment (Vercel + Render)
- MongoDB Atlas Integration
- Meaningful Git Commits

---

## Future Improvements

- Admin Authentication
- Protected Routes
- Pagination
- CSV Export
- Email Notifications
- Unit Testing
- Docker Support

---

## Author

**Harsh Aggarwal**

GitHub: https://github.com/harshaggarwal101