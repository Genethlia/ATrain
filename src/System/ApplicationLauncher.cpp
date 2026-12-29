#include "ApplicationLauncher.h"

#include <System/SystemLibrary.h>
#include <objbase.h>
#include <shellapi.h>
#include <utility>
#include <algorithm>
#include <unordered_map>

ApplicationLauncher::ApplicationLauncher(std::vector<ApplicationInfo> applications)
    : applications(std::move(applications))
{
    applications.emplace_back(ApplicationInfo{"notepad", "notepad.exe", {}, System::ApplicationType::Executable});
    applications.emplace_back(ApplicationInfo{"calculator", "calc.exe", {}, System::ApplicationType::Executable});
    applications.emplace_back(ApplicationInfo{"paint", "mspaint.exe", {}, System::ApplicationType::Executable});
    applications.emplace_back(ApplicationInfo{"settings", "ms-settings:", {}, System::ApplicationType::Executable});
    applications.emplace_back(ApplicationInfo{"commandprompt", "cmd.exe", {}, System::ApplicationType::Executable});
    RegisterAliases();
    CoInitializeEx(NULL, COINIT_APARTMENTTHREADED | COINIT_DISABLE_OLE1DDE);
}

ApplicationLauncher::~ApplicationLauncher()
{
    CoUninitialize();
}

bool ApplicationLauncher::OpenApplication(const std::string &name)
{
    if (name.empty())
    {
        return false; // Return false if the application name is empty
    }
    auto matches = FindApplications(name);
    if (matches.size() != 1)
        return false;

    const auto &app = *matches.front();

    SimulateTabKeyPress();
    HINSTANCE result = ShellExecuteW(nullptr, L"open", app.path.c_str(), nullptr, nullptr, SW_SHOWNORMAL);
    return reinterpret_cast<INT_PTR>(result) > 32;
}

void ApplicationLauncher::RegisterAliases()
{
    const std::unordered_map<std::string, std::vector<std::string>>
        aliases = {
            {"google chrome", {"chrome", "browser"}},
            {"visual studio code", {"vscode", "vs code"}},
            {"calculator", {"calc"}},
            {"command prompt", {"cmd"}},
            {"epic games launcher", {"epic"}},
            {"file explorer", {"explorer"}}};

    for (auto &app : applications)
    {
        auto it = aliases.find(app.name);

        if (it != aliases.end())
            app.aliases = it->second;
    }
}

std::vector<ApplicationInfo *> ApplicationLauncher::FindApplications(const std::string &query) const
{
    if (query.empty())
    {
        return {};
    }
    std::vector<ApplicationInfo *> results;
    for (auto &app : applications)
    {
        if (app.name == query)
        {
            results.push_back(const_cast<ApplicationInfo *>(&app));
            continue;
        }
        else
        {
            if (app.name.find(query) != std::string::npos)
            {
                results.push_back(const_cast<ApplicationInfo *>(&app));
                continue;
            }
            if (std::find(
                    app.aliases.begin(),
                    app.aliases.end(),
                    query) != app.aliases.end())
            {
                results.push_back(const_cast<ApplicationInfo *>(&app));
            }
            continue;
        }
    }
    return results;
}
