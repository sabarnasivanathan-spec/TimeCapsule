
#ifndef GOALCAPSULE_H
#define GOALCAPSULE_H

#include "Capsule.h"

class GoalCapsule : public Capsule
{
public:

    GoalCapsule(int i, string t, string m,
                string cd, string ud)
        : Capsule(i, t, m, cd, ud)
    {
    }

    void display() override
    {
        cout << "\n--- GOAL CAPSULE ---\n";
        cout << "ID: " << id << endl;
        cout << "Goal: " << title << endl;
        cout << "Description: " << message << endl;
        cout << "Created: " << creationDate << endl;
        cout << "Target Date: " << unlockDate << endl;
    }

    string getType() override
    {
        return "Goal";
    }
};

#endif
