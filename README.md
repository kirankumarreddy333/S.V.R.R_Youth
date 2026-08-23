<div align="center">
  
# S.V.R.R Youth

**« Build. Automate. Analyze. Ship. »**

![GitHub issues](https://img.shields.io/github/issues/kirankumarreddy333/S.V.R.R_Youth?style=for-the-badge&color=orange)
![GitHub forks](https://img.shields.io/github/forks/kirankumarreddy333/S.V.R.R_Youth?style=for-the-badge&color=blue)
![GitHub stars](https://img.shields.io/github/stars/kirankumarreddy333/S.V.R.R_Youth?style=for-the-badge&color=gold)
![GitHub license](https://img.shields.io/github/license/kirankumarreddy333/S.V.R.R_Youth?style=for-the-badge)

</div>

---

## ✨ Overview

S.V.R.R Youth is a comprehensive multi-platform application ecosystem designed to manage youth programs efficiently. It consists of a robust React-based web administration portal and a cross-platform Flutter mobile application. The project centralizes data, streamlines communication, and automates tracking for administrators and participants alike.

## 🎯 Problem Statement

Managing youth organization events, sponsorships, and user data often involves fragmented tools—spreadsheets, disparate messaging apps, and manual data entry. This fragmentation leads to data loss, miscommunication, and massive administrative overhead.

## 💡 Solution

S.V.R.R Youth provides a unified platform:
1. **Web Dashboard**: Empowering administrators with an intuitive portal to manage sponsorships, users, and generate reports.
2. **Mobile App**: Giving users instant access to the platform from anywhere.
Both platforms sync in real-time through a secure backend architecture.

---

## 🚀 Key Features

- ⚡ **Real-Time Data Sync** - Instant updates across web and mobile via Firebase.
- 📱 **Cross-Platform Mobile App** - Beautifully crafted Flutter app for iOS and Android.
- 📊 **Web Dashboard** - React/Vite powered administration portal.
- 🔐 **Secure Authentication** - Seamless login experiences with Firebase Auth.
- 📄 **PDF & Excel Exports** - Built-in services to generate reports effortlessly.

---

## 🧠 How It Works

```mermaid
flowchart LR
    A[Administrators] -->|Web Portal| B[React Web App]
    C[Users] -->|Mobile| D[Flutter App]
    B --> E[(Firebase Services)]
    D --> E
    E --> F[Firestore Database]
    E --> G[Firebase Auth]
    E --> H[Firebase Storage]
```

---

## 🛠️ Tech Stack

| Category | Technology |
|---|---|
| **Frontend Web** | React, Vite, Tailwind CSS |
| **Mobile App** | Flutter, Dart |
| **Backend & DB** | Firebase, Cloud Firestore |
| **Authentication** | Firebase Auth |
| **Hosting** | Firebase Hosting |

---

## 📂 Project Structure

```text
S.V.R.R_Youth/
│
├── web/                   # Web Dashboard (React + Vite)
│   ├── src/               # React components, pages, and services
│   └── .env.example       # Example environment variables
│
├── svrry/                 # Mobile Application (Flutter)
│   ├── lib/               # Dart source code (UI, core, services)
│   └── pubspec.yaml       # Flutter dependencies
│
├── firestore.rules        # Database security rules
├── storage.rules          # Cloud storage security rules
└── README.md              # You are here!
```

---

## ⚙️ Installation

### 1. Clone the Repository
```bash
git clone https://github.com/kirankumarreddy333/S.V.R.R_Youth.git
cd S.V.R.R_Youth
```

### 2. Setup Web Portal
```bash
cd web
npm install
# Rename .env.example to .env and add your Firebase credentials
npm run dev
```

### 3. Setup Mobile App
```bash
cd svrry
flutter pub get
# Update firebase_options.dart with your credentials
flutter run
```

---

## 🔑 Environment Variables

> **⚠️ WARNING:** Never commit your `.env` file or real API credentials to Git.

For the **Web** project, create a `.env` file in the `web/` directory using the `.env.example`:

```env
VITE_FIREBASE_API_KEY=your_api_key_here
VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain_here
VITE_FIREBASE_PROJECT_ID=your_project_id_here
VITE_FIREBASE_STORAGE_BUCKET=your_storage_bucket_here
VITE_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id_here
VITE_FIREBASE_APP_ID=your_app_id_here
VITE_FIREBASE_MEASUREMENT_ID=your_measurement_id_here
```

For the **Flutter** project, update `svrry/lib/core/constants/firebase_options.dart` with your actual project keys before building.

---

## 🔒 Security

- Sensitive credentials have been extracted to environment variables.
- Git ignores `.env` files automatically.
- Database access is protected by `firestore.rules`.
- Ensure you configure your own Firebase project for deployment.

---

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📜 License

Distributed under the MIT License. See `LICENSE` for more information.

---

## 👨‍💻 Author

**Kiran Kumar Reddy**
- GitHub: [@kirankumarreddy333](https://github.com/kirankumarreddy333)
