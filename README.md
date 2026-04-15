# Student Management System (C++ Core)

This project is a **strictly C++ based Student Management System** designed to efficiently manage student records using persistent file handling and a menu-driven interface.

## 🚀 Core C++ Implementation

The heart of this application is written in **C++** (located in `main.cpp`). It demonstrates professional-grade software engineering principles including:

### 1. Persistent File Handling (`fstream`)
Unlike simple applications that lose data when closed, this system uses the C++ `fstream` library to perform **Binary File I/O**. 
- Data is stored in a dedicated binary file (`students.dat`).
- **Persistence:** Records remain safe even after the program terminates.
- **Efficiency:** Uses `ios::binary` for compact storage and `seekp`/`seekg` for fast record navigation.

### 2. Efficient Data Structures
The system utilizes a `struct Student` to manage fixed-size records, ensuring predictable memory usage and simplified file pointer arithmetic for updates and deletions.

### 3. Menu-Driven Architecture
The application follows a classic **CLI (Command Line Interface)** pattern:
- **Add Record:** Appends new student data to the end of the file.
- **Display All:** Iterates through the binary stream to output a formatted table.
- **Update Record:** Performs an in-place modification of existing data using file offsets.
- **Delete Record:** Implements a robust "Temporary File" pattern to remove records while maintaining data integrity.
- **Search:** Provides instant lookup by Roll Number.

## 💻 Virtual C++ Environment

To make this C++ logic accessible in a modern web browser, the project includes a **C++ Console Emulator**. 

- **Logic Mirroring:** The emulator's internal state machine exactly mirrors the logic flow of the `main.cpp` source code.
- **Simulated Persistence:** The `students.dat` binary file is simulated using browser-based local storage, allowing you to test the "file handling" behavior directly in the preview.
- **UI/UX:** A clean, professional white-themed dashboard provides a bridge between classic console operations and modern usability.

## 🛠️ How to Run the Source Code
If you wish to run the project in a native C++ environment:
1. Copy the contents of `main.cpp`.
2. Compile using any standard C++ compiler (e.g., `g++ main.cpp -o sms`).
3. Run the executable (`./sms`).
4. The program will automatically create and manage `students.dat` in your local directory.

