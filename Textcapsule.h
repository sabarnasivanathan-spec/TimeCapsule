
#ifndef TEXTCAPSULE_H
#define TEXTCAPSULE_H

#include "Capsule.h"

class TextCapsule : public Capsule
{
public:

    TextCapsule(int i, string t, string m,
                string cd, string ud)
        : Capsule(i, t, m, cd, ud)
    {
    }

    void display() override
    {
        cout << "\n--- TEXT CAPSULE ---\n";
        cout << "ID: " << id << endl;
        cout << "Title: " << title << endl;
        cout << "Message: " << message << endl;
        cout << "Created: " << creationDate << endl;
        cout << "Unlock Date: " << unlockDate << endl;
    }

    string getType() override
    {
        return "Text";
    }
};

#endif
