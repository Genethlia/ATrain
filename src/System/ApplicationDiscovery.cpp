#include "ApplicationDiscovery.h"
#include <cstdlib>
#include <cctype>
#include <algorithm>
#include <iostream>
#include <windows.h>
#include <shlobj.h>

std::vector<ApplicationInfo> ApplicationDiscovery::DiscoverApplications()
{
    std::vector<ApplicationInfo> applications;

    const char *programData = std::getenv("ProgramData");
    const char *appData = std::getenv("APPDATA");
    PWSTR desktopPath = nullptr;

    if (programData)
    {
        if (!ScanDirectory(
                std::filesystem::path(programData) /
                    "Microsoft/Windows/Start Menu/Programs",
                applications))
        {
            std::cerr << "Failed to scan ProgramData directory." << std::endl;
        }
    }

    if (appData)
    {
        if (!ScanDirectory(
                std::filesystem::path(appData) /
                    "Microsoft/Windows/Start Menu/Programs",
                applications))
        {
            std::cerr << "Failed to scan APPDATA directory." << std::endl;
        }
    }
    if (SUCCEEDED(SHGetKnownFolderPath(FOLDERID_Desktop, 0, nullptr, &desktopPath)))
    {
        if (!ScanDirectory(desktopPath, applications))
        {
            std::cerr << "Failed to scan Desktop directory." << std::endl;
        }
    }
    else
    {
        std::cerr << "Failed to get Desktop directory path." << std::endl;
    }
    CoTaskMemFree(desktopPath);

    return applications;
}

bool ApplicationDiscovery::ScanDirectory(const std::filesystem::path &directory, std::vector<ApplicationInfo> &applications)
{
    if (!std::filesystem::exists(directory) || !std::filesystem::is_directory(directory))
    {
        return false;
    }
    for (const auto &entry : std::filesystem::recursive_directory_iterator(directory, std::filesystem::directory_options::skip_permission_denied))
    {
        if (!entry.is_regular_file())
            continue;

        const auto &extension = entry.path().extension();

        if (extension == ".lnk" || extension == ".exe" || extension == ".url")
        {
            std::string appName = entry.path().stem().string();

            std::transform(appName.begin(), appName.end(), appName.begin(), [](unsigned char c)
                           { return std::tolower(c); });

            bool alreadyExists = std::any_of(
                applications.begin(),
                applications.end(),
                [&appName](const ApplicationInfo &app)
                {
                    return app.name == appName;
                });

            if (alreadyExists)
                continue;

            if (appName.find("uninstall") != std::string::npos)
                continue;

            System::ApplicationType appType;
            if (extension == ".lnk")
                appType = System::ApplicationType::Shortcut;
            else if (extension == ".exe")
                appType = System::ApplicationType::Executable;
            else
                appType = System::ApplicationType::InternetShortcut;

            applications.push_back({appName, entry.path(), {}, appType});
        }
    }
    return true;
}