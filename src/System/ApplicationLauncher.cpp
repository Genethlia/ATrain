#include "ApplicationLauncher.h"

#include <System/SystemLibrary.h>
#include <objbase.h>
#include <shellapi.h>

ApplicationLauncher::ApplicationLauncher(ApplicationDiscovery &discovery)
    : applications(discovery.DiscoverApplications())
{
    applications.try_emplace("notepad", "notepad.exe");
    applications.try_emplace("calculator", "calc.exe");
    applications.try_emplace("paint", "mspaint.exe");
    applications.try_emplace("settings", "ms-settings:");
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
    auto it = applications.find(name);
    if (it != applications.end())
    {
        SimulateTabKeyPress();
        HINSTANCE hInstance = ShellExecute(nullptr, "open", it->second.c_str(), nullptr, nullptr, SW_SHOWNORMAL);
        return reinterpret_cast<INT_PTR>(hInstance) > 32;
    }
    return false;
}