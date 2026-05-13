# Blog Platform

A full-stack blog platform built with Next.js, TypeScript, MongoDB, and Tailwind CSS.  
The project allows users to register as either readers or authors. Authors can create, edit, publish, save drafts, and delete blog posts. Readers can view published posts, search blogs, like posts, and add comments.

---

## Features

### Authentication

- User registration
- User login
- Logout functionality
- Role-based access system
- Two roles:
  - Reader
  - Author

### Author Features

- Protected author dashboard
- Create new blog posts
- Save posts as drafts
- Publish posts
- Edit existing posts
- Delete posts
- View total, published, and draft post counts

### Reader Features

- View published blog posts
- Search posts by title, content, or tags
- Open single blog post page
- Like and unlike posts
- Add comments on posts

### Blog Features

- Rich text editor for blog content
- Cover image upload
- Tags support
- Search functionality
- Published/draft post status
- Single post detail page
- Like count
- Comment section

---

## Tech Stack

- Next.js
- TypeScript
- MongoDB
- Mongoose
- Tailwind CSS
- Tiptap Rich Text Editor
- JWT Authentication
- bcryptjs
- Cloudinary/Image Upload support

---

## Roles Explanation

### Reader

A reader can:

- View homepage posts
- Read full blog posts
- Like posts
- Comment on posts

A reader cannot:

- Access dashboard
- Create posts
- Edit posts
- Delete posts

### Author

An author can:

- Access dashboard
- Create posts
- Save drafts
- Publish posts
- Edit posts
- Delete posts
- View all their own posts

---

## Important Pages

| Page | Description |
|---|---|
| `/` | Homepage showing published posts |
| `/login` | User login page |
| `/register` | User registration page |
| `/dashboard` | Protected author dashboard |
| `/editor/new` | Create new blog post |
| `/editor/[id]` | Edit existing blog post |
| `/post/[slug]` | Single blog post page |

---

## API Routes

| Route | Method | Description |
|---|---|---|
| `/api/auth/register` | POST | Register new user |
| `/api/auth/login` | POST | Login user |
| `/api/auth/logout` | POST | Logout user |
| `/api/auth/me` | GET | Get current logged-in user |
| `/api/posts` | GET | Get published posts |
| `/api/posts?mine=true` | GET | Get logged-in author's posts |
| `/api/posts` | POST | Create new post |
| `/api/posts/[id]` | GET | Get single post by ID |
| `/api/posts/[id]` | PUT | Update post |
| `/api/posts/[id]` | DELETE | Delete post |
| `/api/posts/slug/[slug]` | GET | Get post by slug |
| `/api/likes` | GET/POST | Get likes and toggle like |
| `/api/comments` | GET/POST | Get and add comments |

---

## How to Run the Project

### 1. Clone or open the project

```bash
cd blog-platform