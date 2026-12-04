
# ⏳ TimeCapsule
### Keep a little piece of today.

TimeCapsule is a C++ Object-Oriented Programming project with a web-based frontend that allows users to create digital time capsules and preserve messages, memories, and future goals to revisit on a chosen date.

## ✨ Features

- **Create Capsules:** Create Text, Goal, and Memory capsules.
- **Unlock Dates:** Set a future date for each capsule.
- **Automatic Unlocking:** Capsules become accessible when their unlock date arrives.
- **View Capsules:** Browse all, locked, and unlocked capsules.
- **Delete Capsules:** Remove capsules when they are no longer needed.
- **Persistent Storage:** Capsule data is stored in a text file and retained even after restarting the application.
- **Web Interface:** A clean, pastel-themed frontend for interacting with the application.

## 🛠️ Technologies Used

### Backend
- C++
- Object-Oriented Programming
- File Handling
- HTTP Server using `cpp-httplib`
- JSON handling using `nlohmann/json`

### Frontend
- HTML
- CSS
- JavaScript

### Tools
- Visual Studio Code
- MinGW-w64 / GCC
- Git and GitHub

## 🧠 OOP Concepts Implemented

- **Encapsulation:** Capsule data and methods are organized within classes.
- **Inheritance:** TextCapsule, GoalCapsule, and MemoryCapsule inherit from the base Capsule class.
- **Abstraction:** The Capsule base class defines common behavior through virtual functions.
- **Polymorphism:** Different capsule types implement their own display and type-identification methods.

## 📁 Project Structure

```text
TimeCapsule/
│
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── app.js
│
├── Capsule.h
├── TextCapsule.h
├── GoalCapsule.h
├── MemoryCapsule.h
├── FileManager.h
├── FileManager.cpp
├── main.cpp
├── server.cpp
├── capsules.txt
├── httplib.h
├── json.hpp
└── README.md
```

## ⚙️ How to Run

### Prerequisites
- C++ compiler supporting C++17
- Visual Studio Code (or another C++ IDE)

### Step 1: Clone the Repository

```bash
git clone https://github.com/YOUR-USERNAME/TimeCapsule.git
```

### Step 2: Open the Project Folder

```bash
cd TimeCapsule
```

### Step 3: Compile the Server

```bash
g++ -std=c++17 server.cpp FileManager.cpp -o server.exe -lws2_32
```

### Step 4: Run the Server

```bash
./server.exe
```

### Step 5: Open the Application

Visit the following URL in your browser:

```text
http://localhost:8080
```

## 💾 Data Storage

Capsule information is stored in `capsules.txt` using file handling.

The application loads existing capsules when the server starts and saves changes when capsules are created or deleted.

## 🎯 Project Objective

The main objective of this project is to apply Object-Oriented Programming concepts in C++ to develop a practical application and integrate it with a user-friendly web interface.

## 👩‍💻 Author
Sabarna Sivanathan

Developed as a C++ Object-Oriented Programming project.

---

**TimeCapsule — Because some moments deserve to be opened later. 💜**
