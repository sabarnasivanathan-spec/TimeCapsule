
#include <iostream>
#include <vector>
#include <memory>
#include <ctime>
#include <iomanip>
#include <sstream>

#include "Capsule.h"
#include "TextCapsule.h"
#include "GoalCapsule.h"
#include "MemoryCapsule.h"
#include "FileManager.h"

using namespace std;

vector<shared_ptr<Capsule>> capsules;

// Get current date
string getCurrentDate()
{
    time_t now = time(0);
    tm *localTime = localtime(&now);

    char buffer[11];
    strftime(buffer, sizeof(buffer), "%d-%m-%Y", localTime);

    return string(buffer);
}

// Convert date into comparable number
int convertDate(string date)
{
    int day, month, year;
    char separator1, separator2;

    stringstream ss(date);

    if (!(ss >> day >> separator1 >> month
             >> separator2 >> year))
        return -1;

    if (separator1 != '-' || separator2 != '-')
        return -1;

    tm dateInfo = {};
    dateInfo.tm_mday = day;
    dateInfo.tm_mon = month - 1;
    dateInfo.tm_year = year - 1900;
    dateInfo.tm_isdst = -1;

    time_t result = mktime(&dateInfo);

    if (result == -1)
        return -1;

    // Reject invalid calendar dates
    if (dateInfo.tm_mday != day ||
        dateInfo.tm_mon != month - 1 ||
        dateInfo.tm_year != year - 1900)
        return -1;

    return year * 10000 + month * 100 + day;
}

// Check whether capsule is unlocked
bool isUnlocked(string unlockDate)
{
    int unlock = convertDate(unlockDate);
    int today = convertDate(getCurrentDate());

    if (unlock == -1 || today == -1)
        return false;

    return today >= unlock;
}

// Create capsule
void createCapsule()
{
    int choice;
    string title, message, unlockDate;

    cout << "\n--- CREATE CAPSULE ---\n";
    cout << "1. Text Capsule\n";
    cout << "2. Goal Capsule\n";
    cout << "3. Memory Capsule\n";
    cout << "Enter choice: ";

    if (!(cin >> choice))
    {
        cin.clear();
        cin.ignore(10000, '\n');
        cout << "Invalid input!\n";
        return;
    }

    cin.ignore(10000, '\n');

    if (choice < 1 || choice > 3)
    {
        cout << "Invalid choice!\n";
        return;
    }

    cout << "Enter Title: ";
    getline(cin, title);

    cout << "Enter Message: ";
    getline(cin, message);

    cout << "Enter Unlock Date (DD-MM-YYYY): ";
    getline(cin, unlockDate);

    if (convertDate(unlockDate) == -1 ||
        convertDate(unlockDate) <
        convertDate(getCurrentDate()))
    {
        cout << "Invalid date or past date!\n";
        return;
    }

    int id = 1;

    for (const auto& c : capsules)
    {
        if (c->getID() >= id)
            id = c->getID() + 1;
    }

    string creationDate = getCurrentDate();

    if (choice == 1)
    {
        capsules.push_back(make_shared<TextCapsule>(
            id, title, message, creationDate, unlockDate));
    }
    else if (choice == 2)
    {
        capsules.push_back(make_shared<GoalCapsule>(
            id, title, message, creationDate, unlockDate));
    }
    else
    {
        capsules.push_back(make_shared<MemoryCapsule>(
            id, title, message, creationDate, unlockDate));
    }

    FileManager::saveCapsules(capsules);

    cout << "\nCapsule created successfully!\n";
    cout << "Your capsule ID is: " << id << endl;
}

// View all capsules
void viewCapsules()
{
    if (capsules.empty())
    {
        cout << "\nNo capsules available!\n";
        return;
    }

    cout << "\n--- ALL CAPSULES ---\n";

    for (const auto& c : capsules)
    {
        cout << "\nID: " << c->getID();
        cout << "\nType: " << c->getType();
        cout << "\nTitle: " << c->getTitle();

        if (isUnlocked(c->getUnlockDate()))
            cout << "\nStatus: UNLOCKED\n";
        else
            cout << "\nStatus: LOCKED\n";
    }
}

// View only locked capsules
void viewLockedCapsules()
{
    bool found = false;

    cout << "\n--- LOCKED CAPSULES ---\n";

    for (const auto& c : capsules)
    {
        if (!isUnlocked(c->getUnlockDate()))
        {
            cout << "\nID: " << c->getID();
            cout << "\nTitle: " << c->getTitle();
            cout << "\nUnlock Date: "
                 << c->getUnlockDate() << endl;

            found = true;
        }
    }

    if (!found)
        cout << "No locked capsules found!\n";
}

// Open unlocked capsule
void openCapsule()
{
    int id;

    cout << "\nEnter Capsule ID to open: ";

    if (!(cin >> id))
    {
        cin.clear();
        cin.ignore(10000, '\n');
        cout << "Invalid input!\n";
        return;
    }

    for (const auto& c : capsules)
    {
        if (c->getID() == id)
        {
            if (isUnlocked(c->getUnlockDate()))
            {
                c->display();
            }
            else
            {
                cout << "\nSorry! This capsule is still locked.\n";
                cout << "Unlock Date: "
                     << c->getUnlockDate() << endl;
            }

            return;
        }
    }

    cout << "Capsule ID not found!\n";
}

// Delete capsule
void deleteCapsule()
{
    int id;

    cout << "\nEnter Capsule ID to delete: ";

    if (!(cin >> id))
    {
        cin.clear();
        cin.ignore(10000, '\n');
        cout << "Invalid input!\n";
        return;
    }

    FileManager::deleteCapsule(capsules, id);
    FileManager::saveCapsules(capsules);
}

// Main function
int main()
{
    capsules = FileManager::loadCapsules();

    int choice;

    cout << "\n====================================\n";
    cout << "          TIMECAPSULE\n";
    cout << "       DIGITAL MEMORY VAULT\n";
    cout << "====================================\n";

    do
    {
        cout << "\n========== MAIN MENU ==========\n";
        cout << "1. Create New Capsule\n";
        cout << "2. View All Capsules\n";
        cout << "3. View Locked Capsules\n";
        cout << "4. Open a Capsule\n";
        cout << "5. Delete a Capsule\n";
        cout << "6. Exit\n";

        cout << "\nEnter your choice: ";

        if (!(cin >> choice))
        {
            cin.clear();
            cin.ignore(10000, '\n');
            cout << "Invalid input! Try again.\n";
            continue;
        }

        switch (choice)
        {
            case 1:
                createCapsule();
                break;

            case 2:
                viewCapsules();
                break;

            case 3:
                viewLockedCapsules();
                break;

            case 4:
                openCapsule();
                break;

            case 5:
                deleteCapsule();
                break;

            case 6:
                cout << "\nThank you for using TimeCapsule!\n";
                cout << "Your memories are safely stored.\n";
                break;

            default:
                cout << "\nInvalid choice! Try again.\n";
        }

    } while (choice != 6);

    return 0;
}
