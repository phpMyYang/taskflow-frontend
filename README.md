# TaskFlow Frontend (Client) 🎨

The official frontend client for **TaskFlow**, a modern Kanban project management tool. Built with **React + Vite**, it features a responsive dashboard, drag-and-drop task management, and interactive data visualization.

---

## 🛠️ Tech Stack

- **Core:** React 18, Vite
- **Styling:** Bootstrap 5, Custom CSS Variables
- **State Management:** React Context API
- **HTTP Client:** Axios
- **Drag & Drop:** @hello-pangea/dnd
- **Charts:** Recharts
- **Icons:** React Icons (FontAwesome)
- **Notifications:** React Toastify

---

## ✨ Key Features

- **🖱️ Drag & Drop Kanban:** Smooth task movement between "To Do", "In Progress", and "Done".
- **📈 Analytics Dashboard:** Visualizes project activity and task distribution via charts.
- **🌓 Smart Badges:** Dynamic task status (e.g., "Late Task", "Great!", "Past Due").
- **👥 Member Management:** Invite members, remove users, and leave projects.
- **📝 Activity Logs:** Searchable and sortable history of user actions.
- **🔐 Secure Auth UI:** ReCAPTCHA integration, password visibility toggles, and account verification flows.

---

## ⚙️ Installation & Setup

### 1. Prerequisites

Ensure you have **Node.js** and **npm** installed.

### 2. Clone the Repository

```bash
git clone [https://github.com/your-username/taskflow-frontend.git](https://github.com/your-username/taskflow-frontend.git)
cd taskflow-frontend
```

# Install Dependencies

```bash
npm install
```

# Environment Configuration

```bash
#Create a .env file in the root directory:
touch .env

#Add the following configurations:

# Link to your Laravel Backend
VITE_API_BASE_URL=[http://127.0.0.1:8000/api](http://127.0.0.1:8000/api)
# Google ReCAPTCHA (Frontend Key)
VITE_RECAPTCHA_SITE_KEY=your-google-recaptcha-site-key
```

# Run Development Server

```bash
npm run dev
#The application will be available at http://localhost:5173.
```

---

## 📂 Project Structure

- **src/api:** Axios configuration and interceptors.
- **src/components:** Reusable UI components (Modals, Layouts).
- **src/contexts:** Global state management (User, Token).
- **src/views:** Page components (Dashboard, BoardView, Login, Profile).
- **src/assets:** Static images and resources.

---

## 🚀 Deployment

```bash
#To build the project for production:
npm run build
# This will generate a dist folder containing the optimized static files ready for deployment (e.g., Vercel, Netlify, or shared hosting).
```

## 📄 License

This project is open-sourced software licensed under the MIT license.

---

### Paano gamitin:

1.  Kopyahin ang **Backend content** at i-save bilang `README.md` sa folder ng `taskflow`.
2.  Kopyahin ang **Frontend content** at i-save bilang `README.md` sa folder ng `taskflow-frontend`.
3.  Kapag in-upload mo ito sa GitHub, magmumukhang professional documentation ang repository mo.
