#include <iostream>
#include <fstream>
#include <vector>
#include <string>
#include <iomanip>
#include <algorithm>

using namespace std;

// Student Structure
struct Student {
    int rollNumber;
    char name[50];
    char email[50];
    int age;
    char grade[10];
};

// Function Prototypes
void addStudent();
void displayStudents();
void updateStudent();
void deleteStudent();
void searchStudent();
void menu();

const string FILE_NAME = "students.dat";

int main() {
    menu();
    return 0;
}

void menu() {
    int choice;
    while (true) {
        cout << "\n==========================================" << endl;
        cout << "    STUDENT MANAGEMENT SYSTEM (C++)" << endl;
        cout << "==========================================" << endl;
        cout << "1. Add Student Record" << endl;
        cout << "2. Display All Students" << endl;
        cout << "3. Update Student Record" << endl;
        cout << "4. Delete Student Record" << endl;
        cout << "5. Search Student Record" << endl;
        cout << "6. Exit" << endl;
        cout << "------------------------------------------" << endl;
        cout << "Enter your choice: ";
        cin >> choice;

        switch (choice) {
            case 1: addStudent(); break;
            case 2: displayStudents(); break;
            case 3: updateStudent(); break;
            case 4: deleteStudent(); break;
            case 5: searchStudent(); break;
            case 6: 
                cout << "Exiting System. Goodbye!" << endl;
                exit(0);
            default: 
                cout << "Invalid choice! Please try again." << endl;
        }
    }
}

void addStudent() {
    ofstream outFile(FILE_NAME, ios::binary | ios::app);
    if (!outFile) {
        cout << "Error opening file!" << endl;
        return;
    }

    Student s;
    cout << "\nEnter Roll Number: ";
    cin >> s.rollNumber;
    cin.ignore();
    cout << "Enter Name: ";
    cin.getline(s.name, 50);
    cout << "Enter Email: ";
    cin.getline(s.email, 50);
    cout << "Enter Age: ";
    cin.get(s.grade, 10); // Simple age input
    cin >> s.age;
    cin.ignore();
    cout << "Enter Grade: ";
    cin.getline(s.grade, 10);

    outFile.write(reinterpret_cast<char*>(&s), sizeof(Student));
    outFile.close();
    cout << "\nStudent record added successfully!" << endl;
}

void displayStudents() {
    ifstream inFile(FILE_NAME, ios::binary);
    if (!inFile) {
        cout << "\nNo records found!" << endl;
        return;
    }

    Student s;
    cout << "\n--------------------------------------------------------------------------------" << endl;
    cout << left << setw(10) << "Roll No" << setw(20) << "Name" << setw(25) << "Email" << setw(10) << "Age" << setw(10) << "Grade" << endl;
    cout << "--------------------------------------------------------------------------------" << endl;

    while (inFile.read(reinterpret_cast<char*>(&s), sizeof(Student))) {
        cout << left << setw(10) << s.rollNumber << setw(20) << s.name << setw(25) << s.email << setw(10) << s.age << setw(10) << s.grade << endl;
    }
    cout << "--------------------------------------------------------------------------------" << endl;
    inFile.close();
}

void searchStudent() {
    ifstream inFile(FILE_NAME, ios::binary);
    if (!inFile) {
        cout << "\nNo records found!" << endl;
        return;
    }

    int roll;
    cout << "\nEnter Roll Number to search: ";
    cin >> roll;

    Student s;
    bool found = false;
    while (inFile.read(reinterpret_cast<char*>(&s), sizeof(Student))) {
        if (s.rollNumber == roll) {
            cout << "\nRecord Found:" << endl;
            cout << "Name: " << s.name << endl;
            cout << "Email: " << s.email << endl;
            cout << "Age: " << s.age << endl;
            cout << "Grade: " << s.grade << endl;
            found = true;
            break;
        }
    }

    if (!found) cout << "\nStudent with Roll Number " << roll << " not found!" << endl;
    inFile.close();
}

void updateStudent() {
    fstream file(FILE_NAME, ios::binary | ios::in | ios::out);
    if (!file) {
        cout << "\nNo records found!" << endl;
        return;
    }

    int roll;
    cout << "\nEnter Roll Number to update: ";
    cin >> roll;

    Student s;
    bool found = false;
    while (file.read(reinterpret_cast<char*>(&s), sizeof(Student))) {
        if (s.rollNumber == roll) {
            cout << "\nCurrent Details:" << endl;
            cout << "Name: " << s.name << ", Grade: " << s.grade << endl;
            
            cout << "\nEnter New Name: ";
            cin.ignore();
            cin.getline(s.name, 50);
            cout << "Enter New Email: ";
            cin.getline(s.email, 50);
            cout << "Enter New Age: ";
            cin >> s.age;
            cin.ignore();
            cout << "Enter New Grade: ";
            cin.getline(s.grade, 10);

            int pos = -1 * static_cast<int>(sizeof(Student));
            file.seekp(pos, ios::cur);
            file.write(reinterpret_cast<char*>(&s), sizeof(Student));
            found = true;
            break;
        }
    }

    if (found) cout << "\nRecord updated successfully!" << endl;
    else cout << "\nRecord not found!" << endl;
    file.close();
}

void deleteStudent() {
    ifstream inFile(FILE_NAME, ios::binary);
    if (!inFile) {
        cout << "\nNo records found!" << endl;
        return;
    }

    int roll;
    cout << "\nEnter Roll Number to delete: ";
    cin >> roll;

    ofstream outFile("temp.dat", ios::binary);
    Student s;
    bool found = false;

    while (inFile.read(reinterpret_cast<char*>(&s), sizeof(Student))) {
        if (s.rollNumber != roll) {
            outFile.write(reinterpret_cast<char*>(&s), sizeof(Student));
        } else {
            found = true;
        }
    }

    inFile.close();
    outFile.close();

    remove(FILE_NAME.c_str());
    rename("temp.dat", FILE_NAME.c_str());

    if (found) cout << "\nRecord deleted successfully!" << endl;
    else cout << "\nRecord not found!" << endl;
}
