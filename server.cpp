
#include "httplib.h"
#include "json.hpp"

#include "Capsule.h"
#include "TextCapsule.h"
#include "GoalCapsule.h"
#include "MemoryCapsule.h"
#include "FileManager.h"

#include <iostream>
#include <fstream>
#include <vector>
#include <memory>
#include <string>
#include <ctime>
#include <sstream>
#include <iomanip>
#include <algorithm>
#include <tuple>
#include <cstdio>
#include <mutex>

using namespace std;
using json = nlohmann::json;

vector<shared_ptr<Capsule>> capsules;
mutex capsuleMutex;

// Convert YYYY-MM-DD to DD-MM-YYYY
string convertDate(string date)
{
    if (date.size() == 10 && date[4] == '-')
    {
        return date.substr(8, 2) + "-" +
               date.substr(5, 2) + "-" +
               date.substr(0, 4);
    }

    return date;
}

// Validate DD-MM-YYYY and return year, month, day
bool parseDate(const string& date, tuple<int, int, int>& result)
{
    int day, month, year;

    if (sscanf(date.c_str(), "%d-%d-%d",
               &day, &month, &year) != 3)
        return false;

    if (month < 1 || month > 12 || day < 1)
        return false;

    int days[] = {31, 28, 31, 30, 31, 30,
                  31, 31, 30, 31, 30, 31};

    bool leap = (year % 400 == 0) ||
                (year % 4 == 0 && year % 100 != 0);

    if (leap)
        days[1] = 29;

    if (day > days[month - 1])
        return false;

    result = make_tuple(year, month, day);
    return true;
}

// Today's date
string getTodayDate()
{
    time_t now = time(nullptr);
    tm localTime{};

    localtime_s(&localTime, &now);

    stringstream ss;

    ss << setfill('0')
       << setw(2) << localTime.tm_mday << "-"
       << setw(2) << (localTime.tm_mon + 1) << "-"
       << (localTime.tm_year + 1900);

    return ss.str();
}

// Check capsule unlocking date
bool isUnlocked(string unlockDate)
{
    tuple<int, int, int> unlock, today;

    if (!parseDate(unlockDate, unlock) ||
        !parseDate(getTodayDate(), today))
        return false;

    return unlock <= today;
}

// Convert capsule into JSON
json capsuleToJson(const shared_ptr<Capsule>& c)
{
    json item;

    item["id"] = c->getID();
    item["type"] = c->getType();
    item["title"] = c->getTitle();
    item["message"] = c->getMessage();
    item["creationDate"] = c->getCreationDate();
    item["unlockDate"] = c->getUnlockDate();
    item["unlocked"] = isUnlocked(c->getUnlockDate());

    return item;
}

// Generate next available ID
int getNextID()
{
    int maxID = 0;

    for (const auto& c : capsules)
    {
        maxID = max(maxID, c->getID());
    }

    return maxID + 1;
}

int main()
{
    capsules = FileManager::loadCapsules();

    httplib::Server server;

    // =================================
    // SERVE FRONTEND
    // =================================

    server.set_mount_point("/", "./frontend");

    // Open index.html at localhost:8080
    server.Get("/", [](const httplib::Request& req,
                       httplib::Response& res)
    {
        ifstream file("./frontend/index.html");

        if (!file)
        {
            res.status = 404;
            res.set_content(
                "index.html not found. Check your frontend folder.",
                "text/plain");
            return;
        }

        stringstream content;
        content << file.rdbuf();

        res.set_content(content.str(), "text/html");
    });

    // =================================
    // GET ALL CAPSULES
    // =================================

    server.Get("/api/capsules",
        [](const httplib::Request& req,
           httplib::Response& res)
    {
        lock_guard<mutex> lock(capsuleMutex);

        json result = json::array();

        for (const auto& c : capsules)
        {
            result.push_back(capsuleToJson(c));
        }

        res.set_content(result.dump(), "application/json");
    });

    // =================================
    // CREATE CAPSULE
    // =================================

    server.Post("/api/capsules",
        [](const httplib::Request& req,
           httplib::Response& res)
    {
        try
        {
            json data = json::parse(req.body);

            string type = data.at("type").get<string>();
            string title = data.at("title").get<string>();
            string message = data.at("message").get<string>();

            string unlockDate =
                convertDate(data.at("unlockDate").get<string>());

            tuple<int, int, int> parsedDate;

            if (title.empty() || message.empty())
            {
                res.status = 400;
                res.set_content(
                    R"({"error":"Title and message are required"})",
                    "application/json");
                return;
            }

            if (!parseDate(unlockDate, parsedDate))
            {
                res.status = 400;
                res.set_content(
                    R"({"error":"Invalid unlock date"})",
                    "application/json");
                return;
            }

            lock_guard<mutex> lock(capsuleMutex);

            int id = getNextID();
            string creationDate = getTodayDate();

            shared_ptr<Capsule> newCapsule;

            if (type == "Text")
            {
                newCapsule = make_shared<TextCapsule>(
                    id, title, message,
                    creationDate, unlockDate);
            }
            else if (type == "Goal")
            {
                newCapsule = make_shared<GoalCapsule>(
                    id, title, message,
                    creationDate, unlockDate);
            }
            else if (type == "Memory")
            {
                newCapsule = make_shared<MemoryCapsule>(
                    id, title, message,
                    creationDate, unlockDate);
            }
            else
            {
                res.status = 400;
                res.set_content(
                    R"({"error":"Invalid capsule type"})",
                    "application/json");
                return;
            }

            capsules.push_back(newCapsule);

            FileManager::saveCapsules(capsules);

            res.status = 201;
            res.set_content(
                capsuleToJson(newCapsule).dump(),
                "application/json");
        }
        catch (const exception& e)
        {
            res.status = 400;

            json error;
            error["error"] = e.what();

            res.set_content(error.dump(), "application/json");
        }
    });

    // =================================
    // DELETE CAPSULE
    // =================================

    server.Delete(R"(/api/capsules/(\d+))",
        [](const httplib::Request& req,
           httplib::Response& res)
    {
        try
        {
            int id = stoi(req.matches[1]);

            lock_guard<mutex> lock(capsuleMutex);

            auto it = find_if(
                capsules.begin(),
                capsules.end(),
                [id](const shared_ptr<Capsule>& c)
                {
                    return c->getID() == id;
                });

            if (it == capsules.end())
            {
                res.status = 404;
                res.set_content(
                    R"({"error":"Capsule not found"})",
                    "application/json");
                return;
            }

            FileManager::deleteCapsule(capsules, id);

            FileManager::saveCapsules(capsules);

            json result;
            result["message"] = "Capsule deleted successfully";

            res.set_content(result.dump(), "application/json");
        }
        catch (const exception& e)
        {
            res.status = 400;

            json error;
            error["error"] = e.what();

            res.set_content(error.dump(), "application/json");
        }
    });

    // =================================
    // START SERVER
    // =================================

    cout << "\n====================================\n";
    cout << "       TIME CAPSULE SERVER\n";
    cout << "====================================\n";
    cout << "Website: http://localhost:8080\n";
    cout << "API:     http://localhost:8080/api/capsules\n";
    cout << "Press CTRL + C to stop.\n";

    if (!server.listen("127.0.0.1", 8080))
    {
        cerr << "Could not start server!\n";
        return 1;
    }

    return 0;
}
