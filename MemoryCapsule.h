
#ifndef MEMORYCAPSULE_H
#define MEMORYCAPSULE_H

#include "Capsule.h"

class MemoryCapsule : public Capsule
{
public:

    MemoryCapsule(int i, string t, string m,
                  string cd, string ud)
        : Capsule(i, t, m, cd, ud)
    {
    }

    void display() override
    {
        cout << "\n--- MEMORY CAPSULE ---\n";
        cout << "ID: " << id << endl;
        cout << "Memory: " << title << endl;
        cout << "Description: " << message << endl;
        cout << "Created: " << creationDate << endl;
        cout << "Unlock Date: " << unlockDate << endl;
    }

    string getType() override
    {
        return "Memory";
    }
};

#endif
