
#include "FileManager.h"

#include "TextCapsule.h"
#include "GoalCapsule.h"
#include "MemoryCapsule.h"

#include <fstream>
#include <iostream>
#include <sstream>

using namespace std;

void FileManager::saveCapsules(
    const vector<shared_ptr<Capsule>>& capsules)
{
    ofstream file("capsules.txt");

    if (!file)
    {
        cout << "Error saving capsules!\n";
        return;
    }

    for (const auto& c : capsules)
    {
        file << c->getID() << "|"
             << c->getType() << "|"
             << c->getTitle() << "|"
             << c->getMessage() << "|"
             << c->getCreationDate() << "|"
             << c->getUnlockDate() << "\n";
    }

    file.close();

    cout << "Capsules saved successfully!\n";
}

vector<shared_ptr<Capsule>> FileManager::loadCapsules()
{
    vector<shared_ptr<Capsule>> capsules;

    ifstream file("capsules.txt");

    if (!file)
        return capsules;

    string line;

    while (getline(file, line))
    {
        stringstream ss(line);

        string idStr, type, title, message;
        string creationDate, unlockDate;

        getline(ss, idStr, '|');
        getline(ss, type, '|');
        getline(ss, title, '|');
        getline(ss, message, '|');
        getline(ss, creationDate, '|');
        getline(ss, unlockDate, '|');

        try
        {
            int id = stoi(idStr);

            if (type == "Text")
            {
                capsules.push_back(make_shared<TextCapsule>(
                    id, title, message, creationDate, unlockDate));
            }
            else if (type == "Goal")
            {
                capsules.push_back(make_shared<GoalCapsule>(
                    id, title, message, creationDate, unlockDate));
            }
            else if (type == "Memory")
            {
                capsules.push_back(make_shared<MemoryCapsule>(
                    id, title, message, creationDate, unlockDate));
            }
        }
        catch (...)
        {
            continue;
        }
    }

    file.close();

    return capsules;
}

void FileManager::deleteCapsule(
    vector<shared_ptr<Capsule>>& capsules, int id)
{
    for (auto it = capsules.begin(); it != capsules.end(); ++it)
    {
        if ((*it)->getID() == id)
        {
            capsules.erase(it);
            cout << "Capsule deleted successfully!\n";
            return;
        }
    }

    cout << "Capsule ID not found!\n";
}
