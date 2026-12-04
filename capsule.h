
#ifndef CAPSULE_H
#define CAPSULE_H

#include <iostream>
#include <string>
using namespace std;

class Capsule
{
protected:
    int id;
    string title;
    string message;
    string creationDate;
    string unlockDate;

public:

    Capsule(int i, string t, string m,
            string cd, string ud)
    {
        id = i;
        title = t;
        message = m;
        creationDate = cd;
        unlockDate = ud;
    }

    virtual void display() = 0;

    virtual string getType() = 0;

    int getID()
    {
        return id;
    }

    string getTitle()
    {
        return title;
    }

    string getMessage()
    {
        return message;
    }

    string getCreationDate()
    {
        return creationDate;
    }

    string getUnlockDate()
    {
        return unlockDate;
    }

    virtual ~Capsule() {}
};

#endif
