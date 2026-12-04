
#ifndef FILEMANAGER_H
#define FILEMANAGER_H

#include <vector>
#include <memory>
#include <string>
#include "Capsule.h"

using namespace std;

class FileManager
{
public:

    static void saveCapsules(
        const vector<shared_ptr<Capsule>>& capsules);

    static vector<shared_ptr<Capsule>> loadCapsules();

    static void deleteCapsule(
        vector<shared_ptr<Capsule>>& capsules, int id);
};

#endif
